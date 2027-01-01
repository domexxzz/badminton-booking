import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { VENUES, venueFor } from "../src/lib/venue";

describe("venueFor", () => {
  test("picks a venue by key and keeps the current one when nothing is set", () => {
    expect(venueFor("demo")).toBe(VENUES.demo);
    expect(venueFor(undefined)).toBe(VENUES.sinthani);
    expect(venueFor("")).toBe(VENUES.sinthani);
  });

  test("refuses an unknown key instead of showing another venue's name", () => {
    expect(() => venueFor("new-shop")).toThrow(/NEXT_PUBLIC_VENUE/);
    expect(() => venueFor("toString")).toThrow(/NEXT_PUBLIC_VENUE/);
  });
});

describe("VENUES", () => {
  test("the demo venue carries nothing of a real one", () => {
    expect(JSON.stringify(VENUES.demo)).not.toMatch(/สินธานี|sinthani|รังสิต|หมู่บ้าน|\d{9}/i);
    expect(VENUES.demo.phone).toBeNull();
    expect(VENUES.demo.mapQuery).toBeNull();
  });

  test.each(Object.entries(VENUES))("%s uses pictures that exist", (_key, venue) => {
    expect(existsSync(`public${venue.logo}`)).toBe(true);
    expect(existsSync(`public${venue.banner.src}`)).toBe(true);
  });
});
