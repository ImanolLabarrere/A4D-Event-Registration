import { describe, it, expect } from "vitest";
import * as rules from "../../src/server/registrations/rules";

const canCheckIn = (rules as unknown as {
  canCheckIn: (input: {
    eventStatus: string;
    regStatus: string;
    checkedInAt: Date | null;
  }) => string;
}).canCheckIn;

describe("TEST-1101 / AC-1101..1104: canCheckIn unit rules (F-11)", () => {
  it("returns OK for CONFIRMED registration on a PUBLISHED event not yet checked in", () => {
    expect(
      canCheckIn({
        eventStatus: "PUBLISHED",
        regStatus: "CONFIRMED",
        checkedInAt: null,
      }),
    ).toBe("OK");
  });

  it("rejects DRAFT events with EVENT_NOT_PUBLISHED before status/duplicate checks", () => {
    expect(
      canCheckIn({
        eventStatus: "DRAFT",
        regStatus: "CONFIRMED",
        checkedInAt: null,
      }),
    ).toBe("EVENT_NOT_PUBLISHED");
    expect(
      canCheckIn({
        eventStatus: "DRAFT",
        regStatus: "WAITLISTED",
        checkedInAt: null,
      }),
    ).toBe("EVENT_NOT_PUBLISHED");
  });

  it("rejects WAITLISTED and CANCELLED registrations with NOT_CONFIRMED", () => {
    expect(
      canCheckIn({
        eventStatus: "PUBLISHED",
        regStatus: "WAITLISTED",
        checkedInAt: null,
      }),
    ).toBe("NOT_CONFIRMED");
    expect(
      canCheckIn({
        eventStatus: "PUBLISHED",
        regStatus: "CANCELLED",
        checkedInAt: null,
      }),
    ).toBe("NOT_CONFIRMED");
  });

  it("rejects duplicate check-in with ALREADY_CHECKED_IN", () => {
    expect(
      canCheckIn({
        eventStatus: "PUBLISHED",
        regStatus: "CONFIRMED",
        checkedInAt: new Date("2026-12-10T10:00:00Z"),
      }),
    ).toBe("ALREADY_CHECKED_IN");
  });
});
