import { describe, it, expect } from "vitest";
import { decideCancel } from "../../src/server/registrations/rules";

const now = new Date("2027-01-10T10:00:00Z");
const future = new Date("2027-02-01T10:00:00Z");
const past = new Date("2027-01-01T10:00:00Z");

describe("TEST-701 / AC-701, 703, 704: decideCancel unit rules (F-07)", () => {
  it("allows cancelling CONFIRMED and WAITLISTED on future events", () => {
    expect(decideCancel({ status: "CONFIRMED", startsAt: future, now })).toBe("OK");
    expect(decideCancel({ status: "WAITLISTED", startsAt: future, now })).toBe("OK");
  });

  it("rejects ALREADY_CANCELLED before PAST or OK", () => {
    expect(decideCancel({ status: "CANCELLED", startsAt: future, now })).toBe("ALREADY_CANCELLED");
    expect(decideCancel({ status: "CANCELLED", startsAt: past, now })).toBe("ALREADY_CANCELLED");
  });

  it("rejects PAST when event has started or starts now", () => {
    expect(decideCancel({ status: "CONFIRMED", startsAt: past, now })).toBe("PAST");
    expect(decideCancel({ status: "CONFIRMED", startsAt: now, now })).toBe("PAST");
  });
});
