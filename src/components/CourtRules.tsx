import { formatPhone } from "@/lib/contact-format";
import { VENUE } from "@/lib/venue";

const RULE_SECTIONS = [
  {
    icon: "📱",
    title: "1. การจองสนาม",
    items: [
      "ผู้ใช้บริการต้องทำการจองสนามด้วยตนเองผ่านเว็บไซต์เท่านั้น ทางสนามไม่มีบริการล็อกสนามหรือจองแทน",
      "สามารถจองสนามล่วงหน้าได้สูงสุด 7 วัน (1 สัปดาห์)",
      "กรุณาตรวจสอบวัน เวลา และหมายเลขสนามให้ถูกต้องก่อนยืนยันการจอง",
      "การจองจะสมบูรณ์เมื่อระบบแสดงสถานะยืนยันการจอง",
    ],
  },
  {
    icon: "💰",
    title: "2. การยกเลิกและคืนเงินจอง",
    items: [
      "หากไม่สามารถมาใช้บริการได้ กรุณาแจ้งยกเลิกการจองภายในเวลา 12.00 น. ของวันก่อนเข้าใช้สนาม",
      "หากจองหลายวันในบิลเดียว ให้นับกำหนดยกเลิกจากวันแรกของบิล เพราะการยกเลิกมีผลกับทั้งบิล",
      "การแจ้งยกเลิกภายในเวลาที่กำหนด ทางสนามจะดำเนินการคืนเงินจองให้",
      "หากแจ้งยกเลิกหลังเวลาที่กำหนด กรุณาติดต่อเจ้าหน้าที่เพื่อตรวจสอบเงื่อนไขการคืนเงิน",
    ],
  },
  {
    icon: "🏸",
    title: "3. กติกาและข้อปฏิบัติภายในสนาม",
    items: VENUE.houseRules,
  },
];

export function CourtRules() {
  return (
    <section className="card court-rules" aria-labelledby="court-rules-title">
      <header className="court-rules-header">
        <span className="court-rules-main-icon" aria-hidden="true">🏸</span>
        <div>
          <h2 id="court-rules-title">ระเบียบการจองและข้อปฏิบัติ</h2>
          <p><strong>{VENUE.name}</strong>{VENUE.rulesNote && ` | ${VENUE.rulesNote}`}</p>
          <span>เพื่อความสะดวกและความเป็นระเบียบในการใช้บริการ ขอความร่วมมือผู้ใช้สนามทุกท่านปฏิบัติตามข้อกำหนดดังต่อไปนี้</span>
        </div>
      </header>

      <div className="court-rules-sections">
        {RULE_SECTIONS.map((section) => (
          <section key={section.title} className="court-rule-section">
            <h3><span aria-hidden="true">{section.icon}</span>{section.title}</h3>
            <ol>
              {section.items.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </section>
        ))}
      </div>

      {VENUE.phone && (
        <section className="court-rule-section court-rule-contact">
          <h3><span aria-hidden="true">📞</span>4. ติดต่อสอบถาม</h3>
          <p>หากมีข้อสงสัยเกี่ยวกับการจอง การยกเลิก หรือการใช้บริการสนาม สามารถติดต่อเจ้าหน้าที่ได้ที่</p>
          <a href={`tel:${VENUE.phone}`}>โทร. {formatPhone(VENUE.phone)}</a>
        </section>
      )}

      <footer className="court-rules-footer">
        <strong>💚 ขอบคุณทุกท่านที่ให้ความร่วมมือ</strong>
        <span>{VENUE.name} — {VENUE.slogan}</span>
      </footer>
    </section>
  );
}
