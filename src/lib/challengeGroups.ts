export interface GroupableChallenge {
  id: string;
  group_id?: string | null;
  group_title?: string | null;
  created_at: string;
  due_date: string | null;
  sort_order?: number | null;
  publish_at?: string | null;
  is_draft?: boolean;
  draft_publish_at?: string | null;
}

export interface ChallengeGroup<T extends GroupableChallenge> {
  key: string;
  title: string;
  created_at: string;
  due_date: string | null;
  publish_at: string | null;
  is_draft: boolean;
  draft_publish_at: string | null;
  items: T[];
}

export function defaultGroupTitle(createdAt: string): string {
  return `Provocare – ${new Date(createdAt).toLocaleDateString("ro-RO", { day: "numeric", month: "short" })}`;
}

/** Groups challenge rows (one per lesson/problem) into a single challenge per assignment. */
export function groupChallenges<T extends GroupableChallenge>(rows: T[]): ChallengeGroup<T>[] {
  const map = new Map<string, ChallengeGroup<T>>();
  for (const r of rows) {
    const key = r.group_id || r.id;
    let g = map.get(key);
    if (!g) {
      g = { key, title: r.group_title || defaultGroupTitle(r.created_at), created_at: r.created_at, due_date: r.due_date, publish_at: r.publish_at ?? null, is_draft: r.is_draft ?? false, draft_publish_at: r.draft_publish_at ?? null, items: [] };
      map.set(key, g);
    }
    g.items.push(r);
    if (r.created_at < g.created_at) g.created_at = r.created_at;
  }
  for (const g of map.values()) g.items.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  return [...map.values()].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** True while a challenge is scheduled and not yet visible to students. */
export function isScheduled(publishAt: string | null | undefined, now: Date = new Date()): boolean {
  return !!publishAt && new Date(publishAt).getTime() > now.getTime();
}

/** Drafts stay private independently of the planned publication date. */
export function isChallengePublished(challenge: GroupableChallenge, now = new Date()): boolean {
  return !challenge.is_draft && challenge.publish_at !== "infinity" && !isScheduled(challenge.publish_at, now);
}

export function toLocalPublishInput(value: string | null | undefined): string {
  if (!value || value === "infinity") return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

/** Due date (YYYY-MM-DD) must not be before the publish day. */
export function isDueBeforePublish(dueDate: string | null | undefined, publishAt: string | null | undefined): boolean {
  if (!dueDate || !publishAt) return false;
  const d = new Date(publishAt);
  const pub = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return dueDate < pub;
}

export function formatPublishAt(publishAt: string): string {
  return new Date(publishAt).toLocaleString("ro-RO", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
