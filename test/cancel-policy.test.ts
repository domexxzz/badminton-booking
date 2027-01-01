import { describe, expect, test } from "vitest";
import { canSelfCancel, selfCancelDeadline } from "../src/lib/cancel-policy";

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
