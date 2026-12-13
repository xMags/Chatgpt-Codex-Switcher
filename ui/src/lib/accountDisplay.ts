import type { AccountWithUsage, UsageInfo } from "../types";

export function formatPlanLabel(
  account: Pick<AccountWithUsage, "plan_type" | "auth_mode">
): string {
  if (account.plan_type) {
    if (account.plan_type.toLowerCase() === "api_key") return "API Key";
    return account.plan_type
      .split(/[_-]+/)
      .filter(Boolean)
      .map((part) =>
        part.toLowerCase() === "chatgpt"
          ? "ChatGPT"
          : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
      )
      .join(" ");
  }

  return account.auth_mode === "api_key" ? "API Key" : "Unknown";
}

export function getLowestRemaining(usage?: UsageInfo): number | null {
  if (!usage || usage.error) return null;

  const percentages = [usage.primary_used_percent, usage.secondary_used_percent]
    .filter((value): value is number => value !== null && value !== undefined)
    .map((usedPercent) => Math.max(0, 100 - usedPercent));

  if (percentages.length === 0) return null;
  return Math.min(...percentages);
}

export function needsAttention(account: AccountWithUsage): boolean {
  if (account.usage?.error) return true;
  const remaining = getLowestRemaining(account.usage);
  return remaining !== null && remaining <= 20;
}

export function getMaskedAccountLabel(masked: boolean, fallback = "account"): string {
  return masked ? "hidden account" : fallback;
}

export function getAccountInitials(name: string, masked: boolean): string {
  if (masked) return "**";
  const compact = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (compact || name.slice(0, 2) || "AC").toUpperCase();
}

const MASK = "\u2022\u2022\u2022\u2022\u2022";

/**
 * Partly masks an identifier: a short visible prefix, then a fixed run of dots,
 * so the masked text never reveals how long the hidden part is.
 */
function maskPrefix(value: string): string {
  const chars = Array.from(value.trim());
  const keep = chars.length > 3 ? 2 : chars.length > 1 ? 1 : 0;
  return chars.slice(0, keep).join("") + MASK;
}

export function maskAccountName(name: string): string {
  return maskPrefix(name);
}

/** Masks the part before "@" and keeps the domain, which is rarely sensitive. */
export function maskAccountEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at <= 0) return maskPrefix(email);
  return maskPrefix(email.slice(0, at)) + email.slice(at);
}

/** The plan to show for an account: the live usage plan when it loaded cleanly, else the stored one. */
export function resolvePlanType(account: AccountWithUsage): string | null {
  const livePlanType = account.usage?.error ? null : account.usage?.plan_type?.trim();
  return livePlanType || account.plan_type;
}
