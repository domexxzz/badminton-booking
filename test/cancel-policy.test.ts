import { describe, expect, test } from "vitest";
import { billCancelPolicy, canSelfCancel, selfCancelDeadline } from "../src/lib/cancel-policy";

const at = (iso: string) => new Date(iso);

describe("selfCancelDeadline", () => {
  test("an evening booking can be cancelled until 12:00 on the day before play", () => {
    expect(selfCancelDeadline("2026-10-20T11:00:00.000Z").toISOString()) // 18:00 Bangkok
      .toBe(at("2026-10-19T12:00:00+07:00").toISOString());
  });

  test("a morning booking has the same deadline", () => {
    expect(selfCancelDeadline("2026-10-20T02:30:00.000Z").toISOString()) // 09:30 Bangkok
      .toBe(at("2026-10-19T12:00:00+07:00").toISOString());
  });

  test("uses the Bangkok date, not the UTC date", () => {
    // 06:30 Bangkok on the 21st is 23:30 UTC on the 20th.
    expect(selfCancelDeadline("2026-10-20T23:30:00.000Z").toISOString())
      .toBe(at("2026-10-20T12:00:00+07:00").toISOString());
  });

  test("crosses a month and a year", () => {
    expect(selfCancelDeadline("2027-01-01T18:00:00+07:00").toISOString())
      .toBe(at("2026-12-31T12:00:00+07:00").toISOString());
  });
});

describe("canSelfCancel", () => {
  const evening = "2026-10-20T11:00:00.000Z"; // 18:00 Bangkok

  test("allows cancelling before noon of the day before", () => {
    expect(canSelfCancel(evening, at("2026-10-19T11:59:59+07:00"))).toBe(true);
    expect(canSelfCancel(evening, at("2026-10-18T20:00:00+07:00"))).toBe(true);
  });

  test("refuses from 12:00 the day before onwards", () => {
    expect(canSelfCancel(evening, at("2026-10-19T12:00:00+07:00"))).toBe(false);
    expect(canSelfCancel(evening, at("2026-10-20T09:00:00+07:00"))).toBe(false);
  });
});

describe("billCancelPolicy", () => {
  const row = (starts_at: string, status = "confirmed") => ({ starts_at, status });
  const tuesday = row("2026-10-20T18:00:00+07:00");
  const saturday = row("2026-10-24T18:00:00+07:00");
  const mondayNoon = at("2026-10-19T12:00:00+07:00");

  test("the first day sets the deadline, whatever order the courts come in", () => {
    for (const bill of [[tuesday, saturday], [saturday, tuesday]]) {
      const policy = billCancelPolicy(bill, at("2026-10-19T11:59:59+07:00"));
      expect(policy.deadline.toISOString()).toBe(mondayNoon.toISOString());
      expect(policy.canCancel).toBe(true);
    }
  });

  test("once the first day's deadline passes, the later days are closed too", () => {
    expect(billCancelPolicy([saturday, tuesday], mondayNoon).canCancel).toBe(false);
    expect(billCancelPolicy([saturday, tuesday], at("2026-10-21T09:00:00+07:00")).canCancel).toBe(false);
  });

  test("says the first day counts only when the bill covers several days", () => {
    const now = at("2026-10-18T09:00:00+07:00");
    expect(billCancelPolicy([tuesday, saturday], now).rule).toBe("12:00 น. ของวันก่อนวันแรกในบิล");
    expect(billCancelPolicy([tuesday, row("2026-10-20T20:00:00+07:00")], now).rule).toBe("12:00 น. ของวันก่อนเล่น");
    expect(billCancelPolicy([tuesday], now).rule).toBe("12:00 น. ของวันก่อนเล่น");
  });

  test("a court that is no longer booked does not count", () => {
    const policy = billCancelPolicy([row(tuesday.starts_at, "cancelled"), saturday], at("2026-10-21T09:00:00+07:00"));
    expect(policy.canCancel).toBe(true);
    expect(policy.rule).toBe("12:00 น. ของวันก่อนเล่น");
  });

  test("still gives a deadline before the bill is confirmed", () => {
    const unpaid = billCancelPolicy([row(tuesday.starts_at, "pending_payment")], at("2026-10-18T09:00:00+07:00"));
    expect(unpaid.deadline.toISOString()).toBe(mondayNoon.toISOString());
  });
});
