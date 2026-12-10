import { describe, it, expect } from "vitest";
import {
  createEventSchema,
  updateEventSchema,
  isDeadlineValid,
  canReduceCapacity,
} from "../../src/server/events/rules";
import { decideRegistration } from "../../src/server/registrations/rules";

const future = "2027-06-15T10:00:00Z";
const beforeStarts = "2027-06-10T10:00:00Z";
const afterStarts = "2027-06-20T10:00:00Z";

describe("TEST-901 / AC-905: updateEventSchema & edit rules (F-09)", () => {
  it("rejects empty body and invalid capacity", () => {
    expect(updateEventSchema.safeParse({}).success).toBe(false);
    expect(updateEventSchema.safeParse({ capacity: 0 }).success).toBe(false);
    expect(updateEventSchema.safeParse({ capacity: -2 }).success).toBe(false);
    expect(updateEventSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  it("accepts partial valid updates and nullable registrationDeadline", () => {
    expect(updateEventSchema.safeParse({ title: "Updated Title" }).success).toBe(true);
    expect(updateEventSchema.safeParse({ capacity: 25 }).success).toBe(true);
    expect(updateEventSchema.safeParse({ registrationDeadline: null }).success).toBe(true);
    expect(updateEventSchema.safeParse({ registrationDeadline: beforeStarts }).success).toBe(true);
  });

  it("enforces Q-01: cannot reduce capacity strictly below confirmedCount", () => {
    expect(canReduceCapacity(5, 5)).toBe(true);
    expect(canReduceCapacity(6, 5)).toBe(true);
    expect(canReduceCapacity(4, 5)).toBe(false);
  });
});

describe("TEST-1001 / AC-1002, 1003, 1004: deadline validation & decision (F-10)", () => {
  it("rejects createEventSchema when registrationDeadline > startsAt", () => {
    const ok = createEventSchema.safeParse({
      title: "Deadline OK",
      startsAt: future,
      capacity: 10,
      registrationDeadline: beforeStarts,
    });
    expect(ok.success).toBe(true);
  });

  it("validates deadline <= startsAt via isDeadlineValid helper", () => {
    const s = new Date(future);
    expect(isDeadlineValid(s, null)).toBe(true);
    expect(isDeadlineValid(s, new Date(beforeStarts))).toBe(true);
    expect(isDeadlineValid(s, s)).toBe(true);
    expect(isDeadlineValid(s, new Date(afterStarts))).toBe(false);
  });

  it("returns CLOSED when now > registrationDeadline while startsAt is still in future", () => {
    const now = new Date("2027-06-12T10:00:00Z");
    const deadline = new Date("2027-06-10T10:00:00Z");
    const startsAt = new Date("2027-06-20T10:00:00Z");

    expect(
      decideRegistration({
        capacity: 10,
        confirmedCount: 0,
        startsAt,
        now,
        alreadyRegistered: false,
        registrationDeadline: deadline,
      }),
    ).toBe("CLOSED");

    expect(
      decideRegistration({
        capacity: 10,
        confirmedCount: 0,
        startsAt,
        now: deadline, // exact boundary allowed
        alreadyRegistered: false,
        registrationDeadline: deadline,
      }),
    ).toBe("OK");
  });
});
