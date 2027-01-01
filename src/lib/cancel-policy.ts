import { BANGKOK_OFFSET } from "./config";
import { bangkokDate } from "./slots";

const DAY_MS = 24 * 60 * 60 * 1000;

// Keep in sync with self_cancel_deadline() in migration 0039.
export const SELF_CANCEL_HOUR = 12;

/** The rule in words, for every page and message that states it. */
export const SELF_CANCEL_RULE = `${SELF_CANCEL_HOUR}:00 น. ของวันก่อนเล่น`;
/** The same rule for a bill that covers several days. */
export const SELF_CANCEL_BILL_RULE = `${SELF_CANCEL_HOUR}:00 น. ของวันก่อนวันแรกในบิล`;

/** 12:00 Bangkok on the day before play. */
export function selfCancelDeadline(startsAt: string): Date {
  // Thailand has no daylight saving, so a day is always 24 hours.
  const dayBefore = bangkokDate(new Date(new Date(startsAt).getTime() - DAY_MS));
  return new Date(`${dayBefore}T${String(SELF_CANCEL_HOUR).padStart(2, "0")}:00:00${BANGKOK_OFFSET}`);
}

export function canSelfCancel(startsAt: string, now: Date = new Date()): boolean {
  return now < selfCancelDeadline(startsAt);
}

/**
 * Cancelling cancels the whole bill, so its first day sets the deadline for all of it.
 * Counts the same courts as bill_cancel_deadline() in migration 0040.
 */
export function billCancelPolicy(
  bill: readonly { starts_at: string; status: string }[],
  now: Date = new Date(),
): { canCancel: boolean; deadline: Date; rule: string } {
  const booked = bill.filter((b) => b.status === "confirmed");
  const starts = (booked.length > 0 ? booked : bill).map((b) => b.starts_at);
  const first = starts.reduce((a, b) => (Date.parse(b) < Date.parse(a) ? b : a));
  const days = new Set(starts.map((s) => bangkokDate(new Date(s))));
  return {
    canCancel: canSelfCancel(first, now),
    deadline: selfCancelDeadline(first),
    rule: days.size > 1 ? SELF_CANCEL_BILL_RULE : SELF_CANCEL_RULE,
  };
}
