import { describe, expect, it } from "vitest";
import {
  POLICY_WINDOWS,
  getActivePolicyWindowWarnings,
  getPassportPolicyWindowWarning,
  getPolicyWindowState,
  listPolicyWindowStates,
} from "./policyWindows";

const WINDOW = POLICY_WINDOWS[0];

describe("policy windows", () => {
  it("stores the 2028-12-31 24:00 Beijing deadline as an ISO instant", () => {
    expect(WINDOW.id).toBe("visa-free-unilateral-2028");
    // 2028-12-31 24:00 Beijing (UTC+8) === 2028-12-31 16:00Z.
    expect(WINDOW.endsAt).toBe("2028-12-31T16:00:00Z");
    expect(WINDOW.dataset).toBe("visa");
    expect(WINDOW.officialSourceUrl).toMatch(/^https:\/\/www\.mfa\.gov\.cn\//);
  });

  it("covers exactly the curated unilateral visa-free passports", () => {
    const affected = [...WINDOW.affectedPassports];
    expect(affected).toHaveLength(15);
    for (const code of ["GB", "FR", "JP", "BR", "SA", "BH"]) {
      expect(affected, `${code} should be affected`).toContain(code);
    }
    // US has no unilateral visa-free entry; Brunei is open-ended; SG/MY/TH are mutual agreements.
    for (const code of ["US", "BN", "SG", "MY", "TH"]) {
      expect(affected, `${code} should not be affected`).not.toContain(code);
    }
  });

  it("classifies open / expiring / expired around the deadline", () => {
    expect(getPolicyWindowState(WINDOW, new Date("2028-01-01T00:00:00Z")).status).toBe("open");
    expect(getPolicyWindowState(WINDOW, new Date("2028-11-01T00:00:00Z")).status).toBe("open");

    const expiring = getPolicyWindowState(WINDOW, new Date("2028-12-10T00:00:00Z"));
    expect(expiring.status).toBe("expiring");
    expect(expiring.daysUntilClose).toBe(21);

    const lastMinute = getPolicyWindowState(WINDOW, new Date("2028-12-31T15:59:00Z"));
    expect(lastMinute.status).toBe("expiring");
    expect(lastMinute.daysUntilClose).toBe(0);

    expect(getPolicyWindowState(WINDOW, new Date("2028-12-31T16:00:00Z")).status).toBe("expired");
    expect(getPolicyWindowState(WINDOW, new Date("2029-01-05T00:00:00Z")).status).toBe("expired");
  });

  it("warns only affected passports, case-insensitively, and never while open", () => {
    const nearExpiry = new Date("2028-12-10T00:00:00Z");
    expect(getPassportPolicyWindowWarning("fr", nearExpiry)?.status).toBe("expiring");
    expect(getPassportPolicyWindowWarning("GB", nearExpiry)?.status).toBe("expiring");
    expect(getPassportPolicyWindowWarning("US", nearExpiry)).toBeNull();
    expect(getPassportPolicyWindowWarning("GB", new Date("2028-01-01T00:00:00Z"))).toBeNull();
  });

  it("lists the warnings the UI banner should show", () => {
    expect(listPolicyWindowStates(new Date("2028-01-01T00:00:00Z"))).toHaveLength(1);
    expect(getActivePolicyWindowWarnings(new Date("2028-01-01T00:00:00Z"))).toEqual([]);
    expect(getActivePolicyWindowWarnings(new Date("2028-12-10T00:00:00Z"))).toHaveLength(1);
    expect(getActivePolicyWindowWarnings(new Date("2029-01-05T00:00:00Z"))[0]?.status).toBe(
      "expired"
    );
  });
});
