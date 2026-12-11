import { describe, it, expect } from "vitest";
import { computeAttendanceSummary } from "../../src/server/registrations/rules";

describe("TEST-1201 / AC-1201, AC-1202: computeAttendanceSummary unit tests (F-12)", () => {
  it("handles zero registrations cleanly without NaN (attendanceRate: 0)", () => {
    expect(computeAttendanceSummary([])).toEqual({
      confirmedCount: 0,
      checkedInCount: 0,
      absentCount: 0,
      waitlistedCount: 0,
      cancelledCount: 0,
      attendanceRate: 0,
    });
  });

  it("computes counts and attendanceRate accurately with mixed statuses", () => {
    const now = new Date("2026-12-11T10:00:00Z");
    const rows = [
      { status: "CONFIRMED", checkedInAt: now },
      { status: "CONFIRMED", checkedInAt: now },
      { status: "CONFIRMED", checkedInAt: now },
      { status: "CONFIRMED", checkedInAt: null },
      { status: "WAITLISTED", checkedInAt: null },
      { status: "CANCELLED", checkedInAt: null },
    ];

    expect(computeAttendanceSummary(rows)).toEqual({
      confirmedCount: 4,
      checkedInCount: 3,
      absentCount: 1,
      waitlistedCount: 1,
      cancelledCount: 1,
      attendanceRate: 75,
    });
  });

  it("rounds non-integer attendance percentages to 2 decimal places", () => {
    const now = new Date("2026-12-11T10:00:00Z");
    const rows = [
      { status: "CONFIRMED", checkedInAt: now },
      { status: "CONFIRMED", checkedInAt: null },
      { status: "CONFIRMED", checkedInAt: null },
    ];
    expect(computeAttendanceSummary(rows).attendanceRate).toBe(33.33);
  });
});
