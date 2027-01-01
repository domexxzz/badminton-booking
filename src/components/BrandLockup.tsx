import Image from "next/image";
import Link from "next/link";
import { VENUE } from "@/lib/venue";

/** The venue's logo and name in the customer header. */
export function BrandLockup() {
  return (
    <Link href="/" className="brand-lockup" aria-label={`${VENUE.shortName} ${VENUE.subtitle} — หน้าแรก`}>
      <Image
        src={VENUE.logo}
        alt={`โลโก้${VENUE.shortName}`}
        width={48}
        height={48}
        className="brand-logo"
        priority
      />
      <div className="brand-lockup-text">
        <strong className="brand-title">{VENUE.shortName}</strong>
        <span className="brand-subtitle">{VENUE.subtitle}</span>
      </div>
    </Link>
  );
}
