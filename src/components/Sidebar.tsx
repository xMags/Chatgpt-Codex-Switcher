import type { ReactNode } from "react";
import type { AppView } from "../types/ui";
import { HomeIcon, PlusIcon, SettingsIcon } from "./icons";

interface SidebarProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  onAddAccount: () => void;
}

export function Sidebar({ activeView, onViewChange, onAddAccount }: SidebarProps) {
  return (
    <aside className="sidebar thin-scrollbar w-full shrink-0 md:w-[280px] lg:w-[300px] xl:w-[320px] border-b border-[color:var(--hairline)] md:border-b-0 p-4 gap-3 flex flex-col">
      {/* Nav */}
      <nav className="nav" aria-label="Primary">
        <SidebarNavButton
          active={activeView === "home"}
          icon={<HomeIcon className="h-4 w-4" />}
          label="Home"
          description="Usage, switching, account scan"
          onClick={() => onViewChange("home")}
        />
        <SidebarNavButton
          active={activeView === "settings"}
          icon={<SettingsIcon className="h-4 w-4" />}
          label="Settings"
          description="Import, export, backup, privacy"
          onClick={() => onViewChange("settings")}
        />
      </nav>

      {/* CTA */}
      <div className="sidebar-cta mt-auto">
        <p>Sign in with OAuth or import an existing Codex auth.json file.</p>
        <button type="button" onClick={onAddAccount} className="btn-primary w-full">
          <PlusIcon className="h-4 w-4" />
          Add account
        </button>
      </div>
    </aside>
  );
}

function SidebarNavButton({
  active,
  icon,
  label,
  description,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`nav-item ${active ? "active" : ""}`}
      aria-current={active ? "page" : undefined}
    >
      <span className="nav-icon">{icon}</span>
      <span className="nav-meta">
        <strong>{label}</strong>
        <span>{description}</span>
      </span>
    </button>
  );
}
