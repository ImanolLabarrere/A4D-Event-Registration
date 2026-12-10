import { z } from "zod";

const titleSchema = z.string().trim().min(1).max(120);
const isoDateSchema = z.string().datetime({ offset: true });
const capacitySchema = z.number().int().min(1).max(10000);
const deadlineSchema = z.string().datetime({ offset: true }).nullable();

// BR-01: capacity is an integer between 1 and 10000. Server-owned fields are ignored.
export const createEventSchema = z.object({
  title: titleSchema,
  startsAt: isoDateSchema,
  capacity: capacitySchema,
  registrationDeadline: deadlineSchema.optional(),
});

// F-09 / F-10: partial event edit; requires at least one editable field.
export const updateEventSchema = z
  .object({
    title: titleSchema.optional(),
    startsAt: isoDateSchema.optional(),
    capacity: capacitySchema.optional(),
    registrationDeadline: deadlineSchema.optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "At least one editable field must be provided.",
  });

// BR-02: an event can only be published if its start date is in the future.
export function canPublish(event: { startsAt: Date }, now: Date): boolean {
  return event.startsAt.getTime() > now.getTime();
}

// F-10 / D-15: registration deadline, if present, must not be after startsAt.
export function isDeadlineValid(startsAt: Date, registrationDeadline: Date | null): boolean {
  if (!registrationDeadline) return true;
  return registrationDeadline.getTime() <= startsAt.getTime();
}

// F-09 / Q-01: capacity cannot be reduced below current confirmed registrations.
export function canReduceCapacity(newCapacity: number, confirmedCount: number): boolean {
  return newCapacity >= confirmedCount;
}
