import type {
  TemplateFile,
  TemplateFolder,
  TemplateItem,
} from "@/modules/playground/lib/path-to-json";

interface WebContainerFile {
  file: {
    contents: string;
  };
}

interface WebContainerDirectory {
  directory: {
    [key: string]: WebContainerFile | WebContainerDirectory;
  };
}

type WebContainerFileSystem = Record<
  string,
  WebContainerFile | WebContainerDirectory
>;

function getItemKey(item: TemplateItem): string {
  if ("folderName" in item) {
    return item.folderName;
  }
  const file = item as TemplateFile;
  return file.fileExtension
    ? `${file.filename}.${file.fileExtension}`
    : file.filename;
}

export function transformToWebContainerFormat(
  template: TemplateFolder
): WebContainerFileSystem {
  function processItem(
    item: TemplateItem
  ): WebContainerFile | WebContainerDirectory {
    if ("folderName" in item && Array.isArray(item.items)) {
      const directoryContents: WebContainerFileSystem = {};

      item.items.forEach((subItem) => {
        const key = getItemKey(subItem);
        directoryContents[key] = processItem(subItem);
      });

      return {
        directory: directoryContents,
      };
    }

    const file = item as TemplateFile;
    return {
      file: {
        contents: file.content ?? "",
      },
    };
  }

  const result: WebContainerFileSystem = {};

  template.items.forEach((item) => {
    const key = getItemKey(item);
    result[key] = processItem(item);
  });

  return result;
}
