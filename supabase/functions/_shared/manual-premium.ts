// Keep expiration detection independent of the cleanup flag: cleanup retains the date.
export function manualPremiumStatus(profile: {
  premium_manual: boolean;
  premium_manual_until: string | null;
  teacher_status: string | null;
} | null, nowMs: number, otherActive: boolean) {
  const end = profile?.premium_manual_until;
  const active = !!profile?.premium_manual && (!end || Date.parse(end) > nowMs);
  const expired = profile?.teacher_status === "verified" && !!end &&
    Date.parse(end) <= nowMs && !otherActive && !active;
  return { active, expired };
}