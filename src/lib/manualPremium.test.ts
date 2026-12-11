import { describe, expect, it } from "vitest";
import { manualPremiumStatus } from "../../supabase/functions/_shared/manual-premium";

const profile = { premium_manual: true, premium_manual_until: "2027-02-28T21:59:59Z", teacher_status: "verified" };
describe("Profesor AI manual expiry", () => {
  it("keeps access until 28 February 2027 at 23:59:59 in Romania", () => {
    expect(manualPremiumStatus(profile, Date.parse("2027-02-28T21:59:58Z"), false)).toEqual({ active: true, expired: false });
    expect(manualPremiumStatus(profile, Date.parse("2027-02-28T22:00:00Z"), false)).toEqual({ active: false, expired: true });
  });
  it("still detects expiration after daily cleanup", () => {
    expect(manualPremiumStatus({ ...profile, premium_manual: false }, Date.parse("2027-03-01T10:00:00Z"), false).expired).toBe(true);
  });
  it("does not announce expiration when another subscription is active", () => {
    expect(manualPremiumStatus(profile, Date.parse("2027-03-01T10:00:00Z"), true).expired).toBe(false);
  });
  it("never expires indefinite access", () => {
    expect(manualPremiumStatus({ ...profile, premium_manual_until: null }, Date.parse("2027-03-01T10:00:00Z"), false)).toEqual({ active: true, expired: false });
  });
});