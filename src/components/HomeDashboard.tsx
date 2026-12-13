import type { ReactNode } from "react";
import type { AccountWithUsage, CodexProcessInfo } from "../types";
import type { SortMode } from "../types/ui";
import {
  AccountsIcon,
  ChevronDownIcon,
  EyeIcon,
  EyeOffIcon,
  PersonIcon,
  RefreshIcon,
  SwitchIcon,
  WarningIcon,
} from "./icons";
import { AccountCard } from "./AccountCard";
import { StatePanel } from "./ui";
import { formatPlanLabel, maskAccountName, resolvePlanType } from "../lib/accountDisplay";

interface HomeDashboardProps {
  heading: string;
  accounts: AccountWithUsage[];
  activeAccount?: AccountWithUsage;
  otherAccounts: AccountWithUsage[];
  sortedOtherAccounts: AccountWithUsage[];
  loading: boolean;
  error: string | null;
  processInfo: CodexProcessInfo | null;
  hasRunningProcesses: boolean;
  activeAccountMasked: boolean;
  attentionCount: number;
  switchingId: string | null;
  isRefreshing: boolean;
  isWindowMaximized: boolean;
  allMasked: boolean;
  restartSwitchEnabled: boolean;
  maskedAccounts: Set<string>;
  otherAccountsSort: SortMode;
  onSortChange: (sort: SortMode) => void;
  onRefresh: () => void;
  onReloadWorkspace: () => void;
  onSwitch: (accountId: string) => void;
  onDelete: (accountId: string) => void;
  onRename: (accountId: string, newName: string) => Promise<void>;
  onToggleMaskAll: () => void;
}

export function HomeDashboard({
  heading,
  accounts,
  activeAccount,
  otherAccounts,
  sortedOtherAccounts,
  loading,
  error,
  processInfo,
  hasRunningProcesses,
  activeAccountMasked,
  attentionCount,
  switchingId,
  isRefreshing,
  isWindowMaximized,
  allMasked,
  restartSwitchEnabled,
  maskedAccounts,
  otherAccountsSort,
  onSortChange,
  onRefresh,
  onReloadWorkspace,
  onSwitch,
  onDelete,
  onRename,
  onToggleMaskAll,
}: HomeDashboardProps) {
  if (loading && accounts.length === 0) {
    return (
      <StatePanel
        eyebrow="Loading"
        title="Pulling account state"
        description="We're loading saved accounts and refreshing their usage windows."
        loading
      />
    );
  }

  if (error) {
    return (
      <StatePanel
        eyebrow="Load error"
        title="Failed to load accounts"
        description={error}
        tone="danger"
        action={
          <button type="button" onClick={onReloadWorkspace} className="btn-ghost">
            <RefreshIcon className="h-4 w-4" />
            Refresh again
          </button>
        }
      />
    );
  }

  if (accounts.length === 0) {
    return (
      <StatePanel
        eyebrow="Fresh workspace"
        title="No accounts yet"
        description="Use the Add account button in the left panel to start tracking limits and switching cleanly."
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Home summary" className="flex flex-col gap-5">
        <div className="home-header">
          <h2>{heading}</h2>
          <div className="header-actions">
            <button
              type="button"
              onClick={onToggleMaskAll}
              disabled={accounts.length === 0}
              title={allMasked ? "Reveal all identities" : "Mask all identities"}
              aria-label={allMasked ? "Reveal all identities" : "Mask all identities"}
              className="icon-btn-lg"
            >
              {allMasked ? <EyeIcon className="h-4 w-4" /> : <EyeOffIcon className="h-4 w-4" />}
              <span className="hidden lg:inline">{allMasked ? "Reveal" : "Mask"}</span>
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Refresh account usage"
              aria-label="Refresh account usage"
              className="icon-btn-lg"
            >
              <RefreshIcon className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden lg:inline">{isRefreshing ? "Refreshing" : "Refresh"}</span>
            </button>
          </div>
        </div>

        <div className="summary-strip">
          <SummaryCell
            icon={<AccountsIcon />}
            label="Accounts"
            value={String(accounts.length)}
            note="Saved on this device"
          />
          <SummaryCell
            icon={<PersonIcon />}
            label="Active"
            tone="accent"
            value={
              activeAccount
                ? activeAccountMasked
                  ? maskAccountName(activeAccount.name)
                  : activeAccount.name
                : "None"
            }
            note={
              activeAccount
                ? formatPlanLabel({ ...activeAccount, plan_type: resolvePlanType(activeAccount) })
                : "Pick an account below"
            }
          />
          <SummaryCell
            icon={<SwitchIcon />}
            label="Switching"
            tone={processInfo === null ? "neutral" : hasRunningProcesses ? "caution" : "ok"}
            value={
              processInfo === null
                ? "Checking"
                : hasRunningProcesses
                  ? restartSwitchEnabled
                    ? "Restart"
                    : "Locked"
                  : "Ready"
            }
            note={
              processInfo === null
                ? "Looking for Codex"
                : hasRunningProcesses
                  ? restartSwitchEnabled
                    ? "Closes and reopens Codex"
                    : "Close Codex to switch"
                  : "Codex is closed"
            }
          />
          <SummaryCell
            icon={<WarningIcon />}
            label="Attention"
            tone={attentionCount > 0 ? "caution" : "ok"}
            value={attentionCount > 0 ? String(attentionCount) : "Clear"}
            note={attentionCount > 0 ? "Low limits or errors" : "All accounts healthy"}
          />
        </div>
      </section>

      {/* Featured active account */}
      {activeAccount && (
        <AccountCard
          account={activeAccount}
          onSwitch={() => {}}
          onDelete={() => onDelete(activeAccount.id)}
          onRename={(newName) => onRename(activeAccount.id, newName)}
          switching={switchingId === activeAccount.id}
          switchInProgress={switchingId !== null}
          switchDisabled={hasRunningProcesses}
          restartSwitchEnabled={restartSwitchEnabled}
          masked={maskedAccounts.has(activeAccount.id)}
          featured
        />
      )}

      {/* Standby section */}
      <div className="flex flex-col gap-4">
        <div className="section-head">
          <h3>Other accounts ({otherAccounts.length})</h3>
          {otherAccounts.length > 0 && (
            <div className="relative inline-flex items-center">
              <select
                value={otherAccountsSort}
                onChange={(event) => onSortChange(event.target.value as SortMode)}
                className="select-glass"
              >
                <option value="deadline_asc">Reset: earliest to latest</option>
                <option value="deadline_desc">Reset: latest to earliest</option>
                <option value="remaining_desc">% remaining: highest to lowest</option>
                <option value="remaining_asc">% remaining: lowest to highest</option>
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-[color:var(--text-faint)]" />
            </div>
          )}
        </div>

        {otherAccounts.length > 0 ? (
          <div
            className={`standby-account-grid ${
              isWindowMaximized ? "standby-account-grid-maximized" : ""
            }`}
          >
            {sortedOtherAccounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onSwitch={() => onSwitch(account.id)}
                onDelete={() => onDelete(account.id)}
                onRename={(newName) => onRename(account.id, newName)}
                switching={switchingId === account.id}
                switchInProgress={switchingId !== null}
                switchDisabled={hasRunningProcesses}
                restartSwitchEnabled={restartSwitchEnabled}
                masked={maskedAccounts.has(account.id)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-surface rounded-[20px] p-5 text-sm leading-6 text-[color:var(--text-muted)]">
            There are no standby accounts yet. Add another account from the sidebar or switch to
            Settings to import/export profiles.
          </div>
        )}
      </div>
    </div>
  );
}

type SummaryTone = "neutral" | "accent" | "ok" | "caution";

function SummaryCell({
  icon,
  label,
  value,
  note,
  tone = "neutral",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
  tone?: SummaryTone;
}) {
  return (
    <div className={`summary-cell summary-cell--${tone}`}>
      <div className="summary-label">
        <span className="summary-icon" aria-hidden="true">
          {icon}
        </span>
        {label}
      </div>
      <div className="summary-value" title={value}>
        {value}
      </div>
      <div className="summary-note">{note}</div>
    </div>
  );
}
