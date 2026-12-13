import type { ReactNode } from "react";
import type { ThemeMode } from "../types/ui";

const THEME_OPTIONS: ReadonlyArray<{ mode: ThemeMode; label: string; accessibleLabel: string }> = [
  { mode: "light", label: "Light", accessibleLabel: "Switch to light mode" },
  { mode: "dark", label: "Dark", accessibleLabel: "Switch to dark mode" },
  { mode: "system", label: "System", accessibleLabel: "Match the system theme" },
];

interface SettingsViewProps {
  allMasked: boolean;
  autoWarmupEnabled: boolean;
  restartSwitchEnabled: boolean;
  themeMode: ThemeMode;
  isAutoWarmupRunning: boolean;
  isExportingSlim: boolean;
  isImportingSlim: boolean;
  isExportingFull: boolean;
  isImportingFull: boolean;
  onImportFullFile: () => void;
  onExportSlimText: () => void;
  onImportSlimText: () => void;
  onExportFullFile: () => void;
  onToggleMaskAll: () => void;
  onToggleAutoWarmup: () => void;
  onToggleRestartSwitch: () => void;
  onThemeModeChange: (mode: ThemeMode) => void;
}

export function SettingsView({
  allMasked,
  autoWarmupEnabled,
  restartSwitchEnabled,
  themeMode,
  isAutoWarmupRunning,
  isExportingSlim,
  isImportingSlim,
  isExportingFull,
  isImportingFull,
  onImportFullFile,
  onExportSlimText,
  onImportSlimText,
  onExportFullFile,
  onToggleMaskAll,
  onToggleAutoWarmup,
  onToggleRestartSwitch,
  onThemeModeChange,
}: SettingsViewProps) {
  return (
    <div className="settings-native-page">
      <div className="page-heading">
        <h2>Settings</h2>
      </div>

      <SettingsGroup title="General">
        <PreferenceRow
          title="Mask accounts"
          description="Show only the start of names and emails."
          control={
            <NativeSwitch
              active={allMasked}
              label={allMasked ? "Reveal all accounts" : "Mask all accounts"}
              onClick={onToggleMaskAll}
            />
          }
        />
        <PreferenceRow
          title="Theme"
          description="System matches your device's light or dark mode."
          control={
            <div className="settings-segmented-control" role="group" aria-label="Theme">
              {THEME_OPTIONS.map((option) => (
                <button
                  key={option.mode}
                  type="button"
                  aria-label={option.accessibleLabel}
                  aria-pressed={themeMode === option.mode}
                  className={themeMode === option.mode ? "selected" : ""}
                  onClick={() => {
                    if (themeMode !== option.mode) onThemeModeChange(option.mode);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          }
        />
        <PreferenceRow
          title="Hourly warm-up"
          description={
            isAutoWarmupRunning
              ? "Warming up accounts now."
              : "Sends each account a small request every hour."
          }
          control={
            <NativeSwitch
              active={autoWarmupEnabled}
              busy={isAutoWarmupRunning}
              label={autoWarmupEnabled ? "Auto warm-up enabled" : "Auto warm-up disabled"}
              onClick={onToggleAutoWarmup}
            />
          }
        />
        <PreferenceRow
          title="Restart Codex to switch"
          description={
            restartSwitchEnabled
              ? "Codex closes and reopens when you switch."
              : "Close Codex yourself before switching."
          }
          control={
            <NativeSwitch
              active={restartSwitchEnabled}
              label={
                restartSwitchEnabled ? "Restart switching enabled" : "Restart switching disabled"
              }
              onClick={onToggleRestartSwitch}
            />
          }
        />
      </SettingsGroup>

      <SettingsGroup title="Backup">
        <TransferRow
          title="Text transfer"
          description="Move accounts to another device. The text includes sign-in keys."
          actions={
            <>
              <SettingsButton
                label={isImportingSlim ? "Importing…" : "Import"}
                accessibleLabel="Import accounts from text"
                onClick={onImportSlimText}
                disabled={isImportingSlim}
              />
              <SettingsButton
                label={isExportingSlim ? "Exporting…" : "Export"}
                accessibleLabel="Export accounts as text"
                onClick={onExportSlimText}
                disabled={isExportingSlim}
              />
            </>
          }
        />
        <TransferRow
          title="Backup file"
          description="Saves every account to an encrypted file that only this PC can restore."
          actions={
            <>
              <SettingsButton
                label={isImportingFull ? "Restoring…" : "Restore"}
                accessibleLabel="Restore from backup file"
                onClick={onImportFullFile}
                disabled={isImportingFull}
              />
              <SettingsButton
                label={isExportingFull ? "Saving…" : "Back up"}
                accessibleLabel="Save backup file"
                onClick={onExportFullFile}
                disabled={isExportingFull}
                primary
              />
            </>
          }
        />
      </SettingsGroup>
    </div>
  );
}

function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  const headingId = `settings-${title.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <section className="settings-native-group" aria-labelledby={headingId}>
      <div className="settings-native-group-heading">
        <h3 id={headingId}>{title}</h3>
      </div>
      <div className="settings-native-list">{children}</div>
    </section>
  );
}

function PreferenceRow({
  title,
  description,
  control,
}: {
  title: string;
  description?: string;
  control: ReactNode;
}) {
  return (
    <div className="settings-native-row">
      <div className="settings-native-row-copy">
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </div>
      <div className="settings-native-row-control">{control}</div>
    </div>
  );
}

function TransferRow({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions: ReactNode;
}) {
  return (
    <div className="settings-native-row settings-native-transfer-row">
      <div className="settings-native-row-copy">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      <div className="settings-native-actions">{actions}</div>
    </div>
  );
}

function NativeSwitch({
  active,
  busy = false,
  label,
  onClick,
}: {
  active: boolean;
  busy?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`settings-native-switch ${active ? "on" : ""} ${busy ? "busy" : ""}`}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
    >
      <span />
    </button>
  );
}

function SettingsButton({
  label,
  accessibleLabel,
  onClick,
  disabled,
  primary = false,
}: {
  label: string;
  accessibleLabel: string;
  onClick: () => void;
  disabled: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={`settings-native-button ${primary ? "primary" : ""}`}
      aria-label={accessibleLabel}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}
