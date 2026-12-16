import { describe, it, expect } from "vitest";
import { summarize, monthlyValue, planKind, type SubRow } from "../../supabase/functions/admin-stripe-stats/summary";

const row = (over: Partial<SubRow>): SubRow => ({
  id: "sub", email: null, customer_name: null, status: "active", plan: "student", interval: "month",
  amount: 1499, currency: "ron", created: 1000, current_period_end: null,
  cancel_at_period_end: false, canceled_at: null, ...over,
});

describe("admin Stripe summary", () => {
  it("counts a yearly plan as a twelfth per month", () => {
    expect(monthlyValue({ amount: 29900, interval: "year" })).toBeCloseTo(2491.67, 1);
    expect(monthlyValue({ amount: 2900, interval: "month" })).toBe(2900);
  });

  it("maps products to student and teacher plans", () => {
    expect(planKind("prod_UJyuT97MzPvyj8")).toBe("teacher");
    expect(planKind("prod_UJytlzfmO6QOWq")).toBe("student");
    expect(planKind("prod_unknown")).toBe("other");
  });

  it("counts only current subscriptions as active and leaves failed payments out of the monthly value", () => {
    const s = summarize([
      row({ id: "a" }),
      row({ id: "b", plan: "teacher", interval: "year", amount: 29900, cancel_at_period_end: true }),
      row({ id: "c", status: "past_due" }),
      row({ id: "d", status: "canceled", canceled_at: 5000 }),
      row({ id: "e", status: "canceled", canceled_at: 100 }),
      row({ id: "f", status: "incomplete_expired", created: 6000 }),
    ], 2000);
    expect(s.active).toBe(3);
    expect(s.student_monthly).toBe(2);
    expect(s.teacher_yearly).toBe(1);
    expect(s.past_due).toBe(1);
    expect(s.canceling).toBe(1);
    expect(s.canceled_period).toBe(1);
    expect(s.new_period).toBe(1);
    expect(s.mrr.ron).toBe(1499 + Math.round(29900 / 12));
  });
});
