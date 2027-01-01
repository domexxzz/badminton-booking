import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { CLOSED_PATH, isSitePublic, siteGate } from "@/lib/site-access";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

const CLOSED_STATUS = 503;

// Refreshes the Supabase auth cookie on every request and, while the site is closed
// to the public, lets only admins past the sign-in pages.
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (isSitePublic({ NODE_ENV: process.env.NODE_ENV, SITE_ACCESS: process.env.SITE_ACCESS })) return response;

  const { pathname } = request.nextUrl;
  if (siteGate(pathname, false) === "allow") return response;

  const gate = siteGate(pathname, data.user ? await isAdminUser(data.user.id) : false);
  if (gate === "allow") return response;

  // A form or button pressed in a tab left open from before the site closed arrives as a
  // POST to the page. Refuse it here; a rewrite could still hand it to the action behind it.
  const isPageView = request.method === "GET" || request.method === "HEAD";
  const closed =
    gate === "closed-api" || !isPageView
      ? NextResponse.json({ ok: false, error: "site is closed" }, { status: CLOSED_STATUS })
      : NextResponse.rewrite(new URL(CLOSED_PATH, request.url), { status: CLOSED_STATUS });
  closed.headers.set("cache-control", "no-store");
  // Keep a session refreshed above, or the next request would sign the visitor out.
  response.cookies.getAll().forEach((cookie) => closed.cookies.set(cookie));
  return closed;

  // A failed lookup counts as "not an admin": the gate stays shut.
  async function isAdminUser(userId: string): Promise<boolean> {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", userId)
      .maybeSingle<{ is_admin: boolean }>();
    if (error) console.error("Admin lookup failed:", error);
    return profile?.is_admin === true;
  }
}

export const config = {
  // The bank webhook authenticates with its own bearer token; it needs no session refresh.
  // Only public/brand is skipped by folder: skipping by file extension would let a page
  // address such as /guilds/x.png past the gate.
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|api/bank-notifications|brand/).*)"],
};
