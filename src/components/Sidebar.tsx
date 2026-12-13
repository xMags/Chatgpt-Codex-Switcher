import type { ReactNode } from "react";
import type { AppView } from "../types/ui";
import { AccountsIcon, PlusIcon, SettingsIcon } from "./icons";

interface SidebarProps {
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  onAddAccount: () => void;
}

export function Sidebar({ activeView, onViewChange, onAddAccount }: SidebarProps) {
  return (
    <aside className="sidebar thin-scrollbar w-full shrink-0 md:w-[var(--sidebar-width)] border-b border-[color:var(--hairline)] md:border-b-0 p-3 gap-3 flex flex-col">
      <nav className="nav" aria-label="Primary">
        <SidebarNavButton
          active={activeView === "home"}
          icon={<AccountsIcon className="h-4 w-4" />}
          label="Accounts"
          onClick={() => onViewChange("home")}
        />
        <SidebarNavButton
          active={activeView === "settings"}
          icon={<SettingsIcon className="h-4 w-4" />}
          label="Settings"
          onClick={() => onViewChange("settings")}
        />
      </nav>

      <button type="button" onClick={onAddAccount} className="btn-primary mt-auto w-full">
        <PlusIcon className="h-4 w-4" />
        Add account
      </button>
    </aside>
  );
}

function SidebarNavButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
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
      <span className="nav-label">{label}</span>
    </button>
  );
}
