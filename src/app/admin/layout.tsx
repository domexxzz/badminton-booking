import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { NoAdminAccess } from "@/components/admin/NoAdminAccess";
import { RealtimeNotificationBanner } from "@/components/RealtimeNotificationBanner";
import { getSessionUser } from "@/lib/supabase/server";
import { VENUE } from "@/lib/venue";

export const dynamic = "force-dynamic";

// The shop's back office: its own shell, separate from the customer app.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, isAdmin, displayName } = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdmin) return <NoAdminAccess displayName={displayName} />;

  const [{ count }, { count: requestCount }] = await Promise.all([
    supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "awaiting_review"),
    supabase
      .from("booking_requests")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "refund_pending"]),
  ]);

  return (
    <div className="app admin-app">
      <RealtimeNotificationBanner userId={user.id} isAdmin={true} />
      <header className="admin-header">
        <div className="row" style={{ flexWrap: "nowrap" }}>
          <Link href="/admin" className="brand-lockup">
            <Image
              src={VENUE.logo}
              alt={`โลโก้${VENUE.shortName}`}
              width={46}
              height={46}
              className="brand-logo"
              priority
            />
            <div className="brand-lockup-text">
              <span className="brand-subtitle">หลังร้าน · {displayName ?? "แอดมิน"}</span>
              <strong className="brand-title">จัดการสนามแบด</strong>
            </div>
          </Link>
          <div style={{ display: "flex", gap: 8 }}>
            <Link href="/" className="btn btn-sm btn-ghost" target="_blank">
              หน้าลูกค้า ↗
            </Link>
            <form action={signOut}>
              <button className="btn btn-sm btn-ghost" type="submit">ออก</button>
            </form>
          </div>
        </div>
        <AdminNav reviewCount={count ?? 0} requestCount={requestCount ?? 0} />
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
