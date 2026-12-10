export type RegistrationDecision = "OK" | "PAST" | "CLOSED" | "DUPLICATE" | "FULL";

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
