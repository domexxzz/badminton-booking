import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ปิดให้บริการชั่วคราว",
  description: "ระบบจองสนามปิดให้บริการชั่วคราว",
  robots: { index: false },
};

// What everyone but an admin sees while the site is closed (see src/lib/site-access.ts).
// Plain <a>, not <Link>: this page is served in place of others, so it must leave by a full load.
export default function ClosedPage() {
  return (
    <div className="app customer-app">
      <main className="app-main">
        <section className="card stack" style={{ gap: 12, marginTop: 24, textAlign: "center" }}>
          <div style={{ fontSize: 40 }} aria-hidden="true">🏸</div>
          <h1 style={{ margin: 0 }}>ปิดให้บริการชั่วคราว</h1>
          <p className="muted" style={{ margin: 0 }}>
            ตอนนี้ระบบจองสนามยังไม่เปิดให้จอง ถ้าคุณมีคิวที่จองไว้แล้ว กรุณาติดต่อสนามโดยตรง
          </p>
          <a href="/login?next=/admin" className="btn btn-ghost btn-block" style={{ textAlign: "center" }}>
            เข้าสู่ระบบสำหรับแอดมิน
          </a>
        </section>
      </main>
    </div>
  );
}
