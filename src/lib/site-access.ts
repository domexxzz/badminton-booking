/**
 * Who may open the site.
 *
 * In production the site is for admins only unless SITE_ACCESS is exactly "public".
 * It fails closed on purpose: a missing or mistyped value must not open the booking
 * pages, where customers pay real money, to everyone.
 */
type AccessEnv = { NODE_ENV?: string; SITE_ACCESS?: string };

export function isSitePublic(env: AccessEnv): boolean {
  return env.NODE_ENV !== "production" || env.SITE_ACCESS === "public";
}

export const CLOSED_PATH = "/closed";

// Signing in has to stay reachable, or no admin could get in. The Telegram summary
// checks its own bearer secret.
const OPEN_PATHS = new Set([CLOSED_PATH, "/login", "/api/telegram/daily-summary"]);

export type GateResult = "allow" | "closed-page" | "closed-api";

/** What a visitor gets for `path` while the site is closed to the public. */
export function siteGate(path: string, isAdmin: boolean): GateResult {
  if (isAdmin || OPEN_PATHS.has(path) || path.startsWith("/auth/")) return "allow";
  return path.startsWith("/api/") ? "closed-api" : "closed-page";
}
