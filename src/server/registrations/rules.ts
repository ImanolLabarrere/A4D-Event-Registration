export type RegistrationDecision = "OK" | "PAST" | "CLOSED" | "DUPLICATE" | "FULL";
export type CancelDecision = "OK" | "ALREADY_CANCELLED" | "PAST";
export type WaitlistDecision = "OK" | "PAST" | "CLOSED" | "DUPLICATE" | "NOT_FULL" | "WAITLIST_FULL";
export type CheckInDecision = "OK" | "EVENT_NOT_PUBLISHED" | "NOT_CONFIRMED" | "ALREADY_CHECKED_IN";

// Precedence: PAST (BR-05) > CLOSED (F-10/D-15) > DUPLICATE (BR-03) > FULL (BR-04).
export function decideRegistration(input: {
  capacity: number;
  confirmedCount: number;
  startsAt: Date;
  now: Date;
  alreadyRegistered: boolean;
  registrationDeadline?: Date | null;
}): RegistrationDecision {
  if (input.startsAt.getTime() <= input.now.getTime()) return "PAST";
  if (input.registrationDeadline && input.now.getTime() > input.registrationDeadline.getTime()) {
    return "CLOSED";
  }
  if (input.alreadyRegistered) return "DUPLICATE";
  if (input.confirmedCount >= input.capacity) return "FULL";
  return "OK";
}

// F-07 / D-12: cannot cancel already cancelled registration or past event.
export function decideCancel(input: {
  status: string;
  startsAt: Date;
  now: Date;
}): CancelDecision {
  if (input.status === "CANCELLED") return "ALREADY_CANCELLED";
  if (input.startsAt.getTime() <= input.now.getTime()) return "PAST";
  return "OK";
}

// F-08 / BR-08: waiting list capped at floor(20% of capacity); capacity < 5 has 0 waiting list.
export function computeWaitlistCapacity(capacity: number): number {
  if (capacity < 5) return 0;
  return Math.floor(capacity * 0.2);
}

// F-08: waitlist eligibility decision (PAST > CLOSED > DUPLICATE > NOT_FULL > WAITLIST_FULL > OK).
export function decideWaitlist(input: {
  capacity: number;
  confirmedCount: number;
  waitlistedCount: number;
  startsAt: Date;
  now: Date;
  alreadyRegistered: boolean;
  registrationDeadline?: Date | null;
}): WaitlistDecision {
  if (input.startsAt.getTime() <= input.now.getTime()) return "PAST";
  if (input.registrationDeadline && input.now.getTime() > input.registrationDeadline.getTime()) {
    return "CLOSED";
  }
  if (input.alreadyRegistered) return "DUPLICATE";
  if (input.confirmedCount < input.capacity) return "NOT_FULL";
  const maxWaitlist = computeWaitlistCapacity(input.capacity);
  if (maxWaitlist <= 0 || input.waitlistedCount >= maxWaitlist) return "WAITLIST_FULL";
  return "OK";
}

// F-11 / D-16: only CONFIRMED registrations on PUBLISHED events not yet checked in may check in.
export function canCheckIn(input: {
  eventStatus: string;
  regStatus: string;
  checkedInAt: Date | null;
}): CheckInDecision {
  if (input.eventStatus !== "PUBLISHED") return "EVENT_NOT_PUBLISHED";
  if (input.regStatus !== "CONFIRMED") return "NOT_CONFIRMED";
  if (input.checkedInAt !== null) return "ALREADY_CHECKED_IN";
  return "OK";
}

export type AttendanceSummary = {
  confirmedCount: number;
  checkedInCount: number;
  absentCount: number;
  waitlistedCount: number;
  cancelledCount: number;
  attendanceRate: number;
};

// F-12 / FR-12: compute attendance summary counts & safe percentage rate (0..100).
export function computeAttendanceSummary(
  registrations: ReadonlyArray<{ status: string; checkedInAt: Date | null }>,
): AttendanceSummary {
  let confirmedCount = 0;
  let checkedInCount = 0;
  let waitlistedCount = 0;
  let cancelledCount = 0;

  for (const r of registrations) {
    if (r.status === "CONFIRMED") {
      confirmedCount += 1;
      if (r.checkedInAt !== null) checkedInCount += 1;
    } else if (r.status === "WAITLISTED") {
      waitlistedCount += 1;
    } else if (r.status === "CANCELLED") {
      cancelledCount += 1;
    }
  }

  const absentCount = confirmedCount - checkedInCount;
  const attendanceRate =
    confirmedCount === 0 ? 0 : Number(((checkedInCount / confirmedCount) * 100).toFixed(2));

  return {
    confirmedCount,
    checkedInCount,
    absentCount,
    waitlistedCount,
    cancelledCount,
    attendanceRate,
  };
}
