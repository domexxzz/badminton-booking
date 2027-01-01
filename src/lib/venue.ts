/**
 * Everything that says which venue this site belongs to: names, pictures, address and
 * house rules. To open the site for another venue, add an entry to VENUES, put its
 * pictures in public/brand, and set NEXT_PUBLIC_VENUE to its key.
 *
 * Not here: where the money goes (src/lib/payment-receiver.ts, from the environment),
 * opening hours and the contact admins edit in Settings, and court prices (database).
 */
export type Venue = {
  /** Full name, used in titles and sentences. */
  name: string;
  /** Short name next to the logo. */
  shortName: string;
  /** Small line under the short name. */
  subtitle: string;
  /** Shown after the name in the house rules card. */
  rulesNote: string | null;
  slogan: string;
  logo: string;
  /** Home page picture. hasName: the name is already drawn in it, so no text goes on top. */
  banner: { src: string; width: number; height: number; hasName: boolean };
  /** What Google Maps should look up (plus code and name), or null to hide the map. */
  mapQuery: string | null;
  address: string | null;
  /** Parking, showers, …: hidden while empty, nothing is guessed. */
  amenities: readonly string[];
  /** Phone in the house rules card. Admins set the main contact card in Settings. */
  phone: string | null;
  houseRules: readonly string[];
};

const COMMON_RULES = [
  "สวมรองเท้าสำหรับเล่นแบดมินตันเท่านั้น",
  "ห้ามนำอาหารที่มีกลิ่นรุนแรงเข้ามารับประทานภายในสนาม ยกเว้นขนมและน้ำดื่ม",
  "ห้ามเล่นการพนันทุกชนิด",
] as const;

export const VENUES = {
  sinthani: {
    name: "แบดมินตัน@สินธานี",
    shortName: "สินธานี",
    subtitle: "BADMINTON CLUB",
    rulesNote: "Chiva Go × Sinthani Badminton",
    slogan: "จองง่าย เล่นสนุก ผ่าน Chiva Go",
    logo: "/brand/logo.png",
    banner: { src: "/brand/02.jpg", width: 1024, height: 1024, hasName: true },
    // The place in the shop's own Google Maps share link (https://maps.app.goo.gl/LAUcgQFLXXvXg8jc9).
    mapQuery: "2P49+6JR แบดมินตัน@สินธานี ตำบล รังสิต อำเภอธัญบุรี ปทุมธานี 12110",
    address: "ตำบลรังสิต อำเภอธัญบุรี ปทุมธานี 12110",
    amenities: [],
    phone: "0829457278",
    houseRules: [
      "แลกบัตรและประทับตราตามระเบียบของหมู่บ้านทุกครั้ง",
      ...COMMON_RULES,
      "แก้วน้ำที่สนามจัดเตรียมไว้ให้ เมื่อใช้แล้วกรุณาล้างทำความสะอาดและเก็บเข้าที่เดิม",
      "กรุณาทิ้งขยะลงในถังที่จัดเตรียมไว้ โดยแยกขยะตามประเภท",
      "สูบบุหรี่ได้เฉพาะบริเวณที่สนามกำหนดเท่านั้น",
      "กรุณางดส่งเสียงดังหลังเวลา 21.30 น. เพื่อไม่ให้รบกวนผู้อยู่อาศัยในหมู่บ้าน",
      "กรุณารักษาความสะอาดและดูแลทรัพย์สินส่วนรวม",
    ],
  },
  /** A made-up venue for showing the system to people. */
  demo: {
    name: "สนามแบดมินตันตัวอย่าง",
    shortName: "สนามตัวอย่าง",
    subtitle: "BADMINTON CLUB",
    rulesNote: null,
    slogan: "จองง่าย เล่นสนุก",
    logo: "/brand/demo-logo.svg",
    banner: { src: "/brand/court-hero.png", width: 1536, height: 1024, hasName: false },
    mapQuery: null,
    address: null,
    amenities: [],
    phone: null,
    houseRules: [...COMMON_RULES, "กรุณารักษาความสะอาดและดูแลทรัพย์สินส่วนรวม"],
  },
} satisfies Record<string, Venue>;

const CURRENT_VENUE = "sinthani";

/** An unknown key stops the build: better than opening a new shop under another one's name. */
export function venueFor(key: string | undefined): Venue {
  const wanted = key?.trim() || CURRENT_VENUE;
  if (!Object.hasOwn(VENUES, wanted)) {
    throw new Error(`NEXT_PUBLIC_VENUE "${wanted}" is not in src/lib/venue.ts (${Object.keys(VENUES).join(", ")})`);
  }
  return VENUES[wanted as keyof typeof VENUES];
}

/** Read at build time: rebuild after changing NEXT_PUBLIC_VENUE. */
export const VENUE = venueFor(process.env.NEXT_PUBLIC_VENUE);
