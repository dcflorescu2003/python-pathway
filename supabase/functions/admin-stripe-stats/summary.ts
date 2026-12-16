// Pure aggregation for the admin Stripe report; kept free of Deno/Stripe imports so it can be unit tested.
export const STUDENT_PRODUCT_IDS = ["prod_UJytlzfmO6QOWq", "prod_UJyuPMfGUzX6VG", "prod_SKTMeV1Qx2QN9V"];
export const TEACHER_PRODUCT_IDS = ["prod_UJyuT97MzPvyj8", "prod_UJyudq2JiikIbg"];

export type PlanKind = "student" | "teacher" | "other";

export interface SubRow {
  id: string;
  email: string | null;
  customer_name: string | null;
  status: string;
  plan: PlanKind;
  interval: "month" | "year" | "other";
  amount: number; // minor units, per billing interval
  currency: string;
  created: number; // unix seconds
  current_period_end: number | null;
  cancel_at_period_end: boolean;
  canceled_at: number | null;
}

// Subscriptions that currently give access.
const LIVE = ["active", "trialing", "past_due"];

export function planKind(productId: string | null): PlanKind {
  if (productId && STUDENT_PRODUCT_IDS.includes(productId)) return "student";
  if (productId && TEACHER_PRODUCT_IDS.includes(productId)) return "teacher";
  return "other";
}

/** Monthly value in minor units: a yearly plan counts as a twelfth per month. */
export function monthlyValue(row: Pick<SubRow, "amount" | "interval">): number {
  if (row.interval === "year") return row.amount / 12;
  if (row.interval === "month") return row.amount;
  return 0;
}

export function summarize(rows: SubRow[], fromSec: number) {
  const live = rows.filter((r) => LIVE.includes(r.status));
  const count = (plan: PlanKind, interval?: string) =>
    live.filter((r) => r.plan === plan && (!interval || r.interval === interval)).length;

  const mrr: Record<string, number> = {};
  for (const r of live) {
    // A subscription with a failed payment brings no money until it recovers.
    if (r.status === "past_due") continue;
    mrr[r.currency] = (mrr[r.currency] || 0) + monthlyValue(r);
  }
  for (const c of Object.keys(mrr)) mrr[c] = Math.round(mrr[c]);

  return {
    active: live.length,
    student: count("student"),
    student_monthly: count("student", "month"),
    student_yearly: count("student", "year"),
    teacher: count("teacher"),
    teacher_monthly: count("teacher", "month"),
    teacher_yearly: count("teacher", "year"),
    other: count("other"),
    past_due: live.filter((r) => r.status === "past_due").length,
    canceling: live.filter((r) => r.cancel_at_period_end).length,
    new_period: rows.filter((r) => r.created >= fromSec).length,
    canceled_period: rows.filter((r) => r.status === "canceled" && (r.canceled_at ?? 0) >= fromSec).length,
    total_ever: rows.length,
    mrr,
  };
}
