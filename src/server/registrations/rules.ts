export type RegistrationDecision = "OK" | "PAST" | "CLOSED" | "DUPLICATE" | "FULL";
export type CancelDecision = "OK" | "ALREADY_CANCELLED" | "PAST";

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
