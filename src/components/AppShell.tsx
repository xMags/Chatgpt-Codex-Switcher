import type { MouseEvent, ReactNode } from "react";
import type { CodexProcessInfo } from "../types";
import {
  WindowCloseIcon,
  WindowMaximizeIcon,
  WindowMinimizeIcon,
  WindowRestoreIcon,
} from "./icons";

interface AppShellProps {
  isMacOs: boolean;
  isWindowMaximized: boolean;
  processInfo: CodexProcessInfo | null;
  sidebar: ReactNode;
  topBar: ReactNode;
  children: ReactNode;
  onTitlebarDrag: (event: MouseEvent<HTMLDivElement>) => void;
  onTitlebarDoubleClick: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

export function AppShell({
  isMacOs,
  isWindowMaximized,
  processInfo,
  sidebar,
  topBar,
  children,
  onTitlebarDrag,
  onTitlebarDoubleClick,
  onMinimize,
  onToggleMaximize,
  onClose,
}: AppShellProps) {
  return (
    <div
      className={`h-dvh overflow-hidden text-[color:var(--text-strong)] ${
        isWindowMaximized ? "app-shell-maximized" : ""
      }`}
    >
      <div className="app-backdrop flex h-full min-h-0 flex-col overflow-hidden">
        <div className="app-titlebar flex h-[42px] shrink-0 items-center px-3">
          <div
            onMouseDown={onTitlebarDrag}
            onDoubleClick={onTitlebarDoubleClick}
            data-testid="window-drag-region"
            className={`titlebar-drag-region h-full flex-1 select-none cursor-default ${isMacOs ? "ml-18" : ""}`}
          >
            <div className="titlebar-brand">
              <img src="/app-logo.svg" alt="" aria-hidden="true" draggable={false} />
              <h1 className="titlebar-brand-name" aria-label="ChatGPT Codex Switcher">
                <span className="brand-chatgpt">ChatGPT</span>{" "}
                <span className="brand-codex">Codex</span>
                <span className="titlebar-brand-type">Switcher</span>
              </h1>
            </div>
            <span className="titlebar-separator" aria-hidden="true" />
            <CodexActivity processInfo={processInfo} />
          </div>
          {!isMacOs && (
            <div className="window-controls ml-3 flex h-full items-stretch">
              <button
                type="button"
                onClick={onMinimize}
                className="titlebar-button"
                aria-label="Minimize"
              >
                <WindowMinimizeIcon className="h-8 w-[46px]" />
              </button>
              <button
                type="button"
                onClick={onToggleMaximize}
                className="titlebar-button"
                aria-label={isWindowMaximized ? "Restore" : "Maximize"}
              >
                {isWindowMaximized ? (
                  <WindowRestoreIcon className="h-8 w-[46px]" />
                ) : (
                  <WindowMaximizeIcon className="h-8 w-[46px]" />
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="titlebar-button titlebar-button-close"
                aria-label="Close"
              >
                <WindowCloseIcon className="h-8 w-[46px]" />
              </button>
            </div>
          )}
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
          {sidebar}
          <div className="app-content-pane flex min-h-0 min-w-0 flex-1 flex-col">
            {topBar}
            <main className="app-scrollbar app-main-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-5 md:py-5 xl:px-8 xl:py-8">
              <div className="app-main-frame">{children}</div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

function CodexActivity({ processInfo }: { processInfo: CodexProcessInfo | null }) {
  const count = processInfo?.count ?? 0;
  const running = count > 0;

  return (
    <span className="titlebar-activity" role="status">
      <span
        className="live-dot"
        aria-hidden="true"
        style={{ background: running ? "var(--warning)" : "var(--accent)" }}
      />
      {processInfo === null ? (
        "Checking Codex…"
      ) : running ? (
        <>
          <strong>{count}</strong> Codex {count === 1 ? "process" : "processes"} running
        </>
      ) : (
        "Codex not running"
      )}
    </span>
  );
}
