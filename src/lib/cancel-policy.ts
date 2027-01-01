import { BANGKOK_OFFSET } from "./config";
import { bangkokDate } from "./slots";

const DAY_MS = 24 * 60 * 60 * 1000;

// Keep in sync with self_cancel_deadline() in migration 0039.
export const SELF_CANCEL_HOUR = 12;

/** The rule in words, for every page and message that states it. */
export const SELF_CANCEL_RULE = `${SELF_CANCEL_HOUR}:00 น. ของวันก่อนเล่น`;

/** 12:00 Bangkok on the day before play. */
export function selfCancelDeadline(startsAt: string): Date {
  // Thailand has no daylight saving, so a day is always 24 hours.
  const dayBefore = bangkokDate(new Date(new Date(startsAt).getTime() - DAY_MS));
  return new Date(`${dayBefore}T${String(SELF_CANCEL_HOUR).padStart(2, "0")}:00:00${BANGKOK_OFFSET}`);
}

export function canSelfCancel(startsAt: string, now: Date = new Date()): boolean {
  return now < selfCancelDeadline(startsAt);
}
