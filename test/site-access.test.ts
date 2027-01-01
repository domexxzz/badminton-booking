import { describe, expect, test } from "vitest";
import { isSitePublic, siteGate } from "@/lib/site-access";

describe("isSitePublic", () => {
  test("production is closed unless SITE_ACCESS is exactly public", () => {
    expect(isSitePublic({ NODE_ENV: "production" })).toBe(false);
    expect(isSitePublic({ NODE_ENV: "production", SITE_ACCESS: "" })).toBe(false);
    expect(isSitePublic({ NODE_ENV: "production", SITE_ACCESS: "admin" })).toBe(false);
    expect(isSitePublic({ NODE_ENV: "production", SITE_ACCESS: "Public" })).toBe(false);
    expect(isSitePublic({ NODE_ENV: "production", SITE_ACCESS: "public" })).toBe(true);
  });

  test("local development stays open", () => {
    expect(isSitePublic({ NODE_ENV: "development" })).toBe(true);
  });
});

describe("siteGate while the site is closed", () => {
  test("an admin reaches every page", () => {
    for (const path of ["/", "/book", "/admin", "/admin/team", "/api/court-status"]) {
      expect(siteGate(path, true)).toBe("allow");
    }
  });

  test("everyone else gets the closed page", () => {
    for (const path of ["/", "/book", "/bookings/123", "/community", "/admin", "/admin/team"]) {
      expect(siteGate(path, false)).toBe("closed-page");
    }
  });

  test("sign-in stays reachable, or no admin could get in", () => {
    for (const path of ["/login", "/auth/google", "/auth/callback", "/auth/line", "/auth/line/callback"]) {
      expect(siteGate(path, false)).toBe("allow");
    }
  });

  test("a path that only starts like an open one is not open", () => {
    for (const path of ["/login-help", "/login/extra", "/authors", "/closedown"]) {
      expect(siteGate(path, false)).toBe("closed-page");
    }
  });

  test("public API answers in JSON, and the secret-protected one is left to its own check", () => {
    expect(siteGate("/api/court-status", false)).toBe("closed-api");
    expect(siteGate("/api/telegram/daily-summary", false)).toBe("allow");
  });
});
