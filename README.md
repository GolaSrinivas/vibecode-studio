# VibeCode Studio – AI-Powered Browser IDE

![VibeCode Studio Preview](public/vibe-code-editor-thumbnail.svg)

**VibeCode Studio** is a full-stack, AI-integrated browser IDE built with **Next.js 15 (App Router)**, **WebContainers**, **Monaco Editor**, **xterm.js**, **Prisma + MongoDB**, and **local LLMs via Ollama**. It enables developers to create, import, edit, execute, and preview full-stack applications directly inside the browser without local environment setup.

---

## Features

- **OAuth Authentication (NextAuth v5)** – Secure sign-in with GitHub and Google OAuth, backed by Prisma Adapter and JWT sessions.
- **Multi-Stack Starter Templates** – Instant workspaces for **React (TypeScript)**, **Next.js**, **Express**, **Vue 3**, **Hono**, and **Angular**.
- **Public GitHub Repository Import** – Import any public GitHub repository (`owner/repo` or URL) directly into an editable cloud playground.
- **Monaco Code Editor** – Multi-tab editing, custom dark syntax theme, IntelliSense, and unsaved-change tracking with `Ctrl/Cmd + S` and `Ctrl/Cmd + Shift + S`.
- **Inline AI Code Completions** – Context-aware ghost-text suggestions powered by local Ollama models (`Ctrl/Cmd + Space` or trigger characters, accept with `Tab`, dismiss with `Esc`).
- **AI Assistant Side Panel** – Interactive chat with specialized **Chat**, **Review**, **Fix**, and **Optimize** modes, Markdown/KaTeX rendering, message search/filtering, and JSON export.
- **In-Browser WebContainers Runtime** – Mounts workspace files, runs `npm install`, boots the dev server, and renders a live preview iframe entirely client-side.
- **Embedded Terminal (`xterm.js`)** – Interactive terminal with command history, search, log export, and WebContainer shell execution.
- **Project Management Dashboard** – Create, rename, duplicate (including file trees), favorite/star, and delete playgrounds with per-user ownership isolation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling & UI | Tailwind CSS v4, shadcn/ui, Radix UI, Lucide Icons |
| State Management | Zustand |
| Auth | NextAuth v5 (GitHub & Google OAuth) |
| Database & ORM | MongoDB, Prisma ORM |
| Code Editor | Monaco Editor (`@monaco-editor/react`) |
| Browser Runtime | StackBlitz WebContainers (`@webcontainer/api`) |
| Terminal | xterm.js + Fit, Search, and WebLinks addons |
| Local AI | Ollama REST API (configurable model & host) |

---

## Architecture Overview

```text
app/
├── (auth)/auth/sign-in/     # OAuth sign-in page
├── (root)/                  # Landing page
├── dashboard/               # Project dashboard, template picker & GitHub importer
├── playground/[id]/         # IDE workspace (file tree, Monaco, WebContainer, AI)
└── api/
    ├── auth/[...nextauth]/  # NextAuth route handlers
    ├── chat/                # AI assistant endpoint (Ollama)
    ├── code-completion/     # Context-aware inline suggestion endpoint
    ├── github/import/       # Public GitHub repository importer
    └── template/[id]/       # Dynamic in-memory template scanner
modules/
├── ai-chat/                 # AI side panel UI
├── auth/                    # Auth actions, hooks, and components
├── dashboard/               # Dashboard server actions & project management UI
├── home/                    # Header and footer components
├── playground/              # File explorer store, dialogs, editor, and AI hooks
└── webcontainers/           # WebContainer lifecycle, FS transformer, preview & terminal
starters/                    # 6 pre-configured starter templates
```

---

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/GolaSrinivas/vibecode-studio.git
cd vibecode-studio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

```env
DATABASE_URL="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/vibecode-studio"
AUTH_SECRET="your_generated_auth_secret"
NEXTAUTH_URL="http://localhost:3000"

AUTH_GITHUB_ID="your_github_client_id"
AUTH_GITHUB_SECRET="your_github_client_secret"

AUTH_GOOGLE_ID="your_google_client_id"
AUTH_GOOGLE_SECRET="your_google_client_secret"

OLLAMA_BASE_URL="http://localhost:11434"
OLLAMA_MODEL="codellama:latest"
```

### 4. Initialize Prisma Client & Database Schema

```bash
npx prisma generate
npx prisma db push
```

### 5. Start Local Ollama Model (Optional for AI Features)

Install [Ollama](https://ollama.com/) and pull a code-capable model:

```bash
ollama pull codellama:latest
ollama serve
```

### 6. Run the Development Server

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Keyboard Shortcuts

- `Ctrl/Cmd + Space`: Trigger inline AI code suggestion
- `Tab`: Accept active AI inline suggestion
- `Esc`: Dismiss active AI inline suggestion
- `Ctrl/Cmd + S`: Save current file and sync with WebContainer
- `Ctrl/Cmd + Shift + S`: Save all modified files

---

## License

This project is licensed under the [MIT License](LICENSE).
