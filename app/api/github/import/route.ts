import { auth } from "@/auth";
import { db } from "@/lib/db";
import type {
  TemplateFile,
  TemplateFolder,
} from "@/modules/playground/lib/path-to-json";
import { Templates } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

interface GitHubTreeEntry {
  path: string;
  type: "blob" | "tree";
  size?: number;
}

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "coverage",
  ".turbo",
]);

const BINARY_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "ico",
  "woff",
  "woff2",
  "ttf",
  "eot",
  "mp4",
  "mp3",
  "pdf",
  "zip",
]);

const MAX_FILES = 60;
const MAX_FILE_BYTES = 200 * 1024;

function parseGitHubRepo(input: string): { owner: string; repo: string } | null {
  const trimmed = input.trim().replace(/\.git$/, "");
  const urlMatch = trimmed.match(
    /github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i
  );
  if (urlMatch) {
    return { owner: urlMatch[1], repo: urlMatch[2] };
  }
  const shortMatch = trimmed.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (shortMatch) {
    return { owner: shortMatch[1], repo: shortMatch[2] };
  }
  return null;
}

function splitFileName(fileName: string): {
  filename: string;
  fileExtension: string;
} {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) {
    return { filename: fileName, fileExtension: "" };
  }
  return {
    filename: fileName.slice(0, lastDot),
    fileExtension: fileName.slice(lastDot + 1),
  };
}

function insertIntoTree(
  root: TemplateFolder,
  filePath: string,
  content: string
) {
  const parts = filePath.split("/").filter(Boolean);
  if (parts.length === 0) return;

  let current = root;
  for (let i = 0; i < parts.length - 1; i++) {
    const folderName = parts[i];
    let existing = current.items.find(
      (item): item is TemplateFolder =>
        "folderName" in item && item.folderName === folderName
    );
    if (!existing) {
      existing = { folderName, items: [] };
      current.items.push(existing);
    }
    current = existing;
  }

  const { filename, fileExtension } = splitFileName(parts[parts.length - 1]);
  const newFile: TemplateFile = { filename, fileExtension, content };
  current.items.push(newFile);
}

function detectTemplateFromPackageJson(pkgContent?: string): Templates {
  if (!pkgContent) return Templates.REACT;
  try {
    const pkg = JSON.parse(pkgContent);
    const deps = {
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {}),
    };
    if (deps.next) return Templates.NEXTJS;
    if (deps["@angular/core"]) return Templates.ANGULAR;
    if (deps.vue) return Templates.VUE;
    if (deps.hono) return Templates.HONO;
    if (deps.express) return Templates.EXPRESS;
  } catch {
    // Fallback to REACT when package.json is invalid JSON
  }
  return Templates.REACT;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { repoUrl } = await req.json();
    if (!repoUrl || typeof repoUrl !== "string") {
      return NextResponse.json(
        { error: "Repository URL or owner/repo is required" },
        { status: 400 }
      );
    }

    const parsed = parseGitHubRepo(repoUrl);
    if (!parsed) {
      return NextResponse.json(
        { error: "Invalid GitHub repository format. Use owner/repo or https://github.com/owner/repo" },
        { status: 400 }
      );
    }

    const headers: HeadersInit = {
      Accept: "application/vnd.github+json",
      "User-Agent": "VibeCode-Studio",
    };

    const repoRes = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}`,
      { headers }
    );
    if (!repoRes.ok) {
      return NextResponse.json(
        { error: "GitHub repository not found or is private" },
        { status: repoRes.status === 404 ? 404 : 502 }
      );
    }

    const repoMeta = await repoRes.json();
    const defaultBranch = repoMeta.default_branch || "main";

    const treeRes = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/git/trees/${defaultBranch}?recursive=1`,
      { headers }
    );
    if (!treeRes.ok) {
      return NextResponse.json(
        { error: "Failed to read repository file tree" },
        { status: 502 }
      );
    }

    const treeData = await treeRes.json();
    const entries: GitHubTreeEntry[] = Array.isArray(treeData.tree)
      ? treeData.tree
      : [];

    const candidateFiles = entries
      .filter((entry) => {
        if (entry.type !== "blob") return false;
        if (entry.size && entry.size > MAX_FILE_BYTES) return false;
        const segments = entry.path.split("/");
        if (segments.some((seg) => IGNORED_DIRS.has(seg))) return false;
        const ext = entry.path.split(".").pop()?.toLowerCase() || "";
        if (BINARY_EXTENSIONS.has(ext)) return false;
        if (entry.path === "package-lock.json" || entry.path === "yarn.lock") {
          return false;
        }
        return true;
      })
      .slice(0, MAX_FILES);

    const rootFolder: TemplateFolder = {
      folderName: parsed.repo,
      items: [],
    };

    let packageJsonContent: string | undefined;

    await Promise.all(
      candidateFiles.map(async (entry) => {
        const rawUrl = `https://raw.githubusercontent.com/${parsed.owner}/${parsed.repo}/${defaultBranch}/${entry.path}`;
        try {
          const fileRes = await fetch(rawUrl, { headers });
          if (!fileRes.ok) return;
          const content = await fileRes.text();
          if (entry.path === "package.json") {
            packageJsonContent = content;
          }
          insertIntoTree(rootFolder, entry.path, content);
        } catch {
          // Skip individual file fetch failures
        }
      })
    );

    const template = detectTemplateFromPackageJson(packageJsonContent);

    const playground = await db.playground.create({
      data: {
        title: parsed.repo,
        description:
          repoMeta.description ||
          `Imported from github.com/${parsed.owner}/${parsed.repo}`,
        template,
        userId: session.user.id,
        templateFiles: {
          create: {
            content: JSON.stringify(rootFolder),
          },
        },
      },
    });

    return NextResponse.json({ id: playground.id }, { status: 201 });
  } catch (error) {
    console.error("GitHub import error:", error);
    return NextResponse.json(
      { error: "Failed to import GitHub repository" },
      { status: 500 }
    );
  }
}
