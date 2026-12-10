import { describe, it, expect } from "vitest";
import { computeWaitlistCapacity, decideWaitlist } from "../../src/server/registrations/rules";

const now = new Date("2027-01-10T10:00:00Z");
const future = new Date("2027-02-01T10:00:00Z");
const past = new Date("2027-01-01T10:00:00Z");

describe("TEST-801 / AC-801: waitlist capacity & rule precedence (F-08, BR-08)", () => {
  it("computes floor(20% of capacity) and returns 0 when capacity < 5", () => {
    expect(computeWaitlistCapacity(0)).toBe(0);
    expect(computeWaitlistCapacity(1)).toBe(0);
    expect(computeWaitlistCapacity(4)).toBe(0);
    expect(computeWaitlistCapacity(5)).toBe(1);
    expect(computeWaitlistCapacity(9)).toBe(1);
    expect(computeWaitlistCapacity(10)).toBe(2);
    expect(computeWaitlistCapacity(14)).toBe(2);
    expect(computeWaitlistCapacity(25)).toBe(5);
  });

  it("enforces waitlist rules and precedence", () => {
    const base = {
      capacity: 10,
      confirmedCount: 10,
      waitlistedCount: 0,
      startsAt: future,
      now,
      alreadyRegistered: false,
      registrationDeadline: null as Date | null,
    };

    expect(decideWaitlist(base)).toBe("OK");
    expect(decideWaitlist({ ...base, waitlistedCount: 2 })).toBe("WAITLIST_FULL");
    expect(decideWaitlist({ ...base, capacity: 4, confirmedCount: 4 })).toBe("WAITLIST_FULL");
    expect(decideWaitlist({ ...base, confirmedCount: 9 })).toBe("NOT_FULL");
    expect(decideWaitlist({ ...base, alreadyRegistered: true })).toBe("DUPLICATE");
    expect(decideWaitlist({ ...base, registrationDeadline: past })).toBe("CLOSED");
    expect(decideWaitlist({ ...base, startsAt: past })).toBe("PAST");
  });
});
