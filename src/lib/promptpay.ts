// PromptPay QR payload (EMVCo merchant-presented mode, Thai BOT spec).
// Any Thai banking app can scan it and pre-fills the receiver and amount.

const PROMPTPAY_AID = "A000000677010111";
const THB_CURRENCY = "764";
const COUNTRY_TH = "TH";

type Target = { tag: "01" | "02" | "03"; value: string };

function field(id: string, value: string): string {
  return id + value.length.toString().padStart(2, "0") + value;
}

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), uppercase 4-hex. */
export function crc16(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** Mobile (10 digits, 0xxxxxxxxx), national/tax ID (13) or e-wallet ID (15). */
export function parseTarget(raw: string): Target {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 15) return { tag: "03", value: digits };
  if (digits.length === 13) return { tag: "02", value: digits };
  if (digits.length === 10 && digits.startsWith("0")) {
    return { tag: "01", value: ("66" + digits.slice(1)).padStart(13, "0") };
  }
  throw new Error("PromptPay ID must be a 10-digit mobile, 13-digit ID or 15-digit e-wallet");
}

function parseEmvCoTags(payload: string): { id: string; val: string }[] {
  const tags: { id: string; val: string }[] = [];
  let i = 0;
  while (i < payload.length - 4) {
    const id = payload.slice(i, i + 2);
    const len = parseInt(payload.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len) || i + 4 + len > payload.length) break;
    if (id === "63") break;
    const val = payload.slice(i + 4, i + 4 + len);
    tags.push({ id, val });
    i += 4 + len;
  }
  return tags;
}

/** How every complete QR payload starts. */
export const MERCHANT_QR_PREFIX = "000201";

/** A complete merchant QR payload whose checksum holds, so a mistyped one is never shown. */
export function isMerchantQr(payload: string): boolean {
  return payload.startsWith(MERCHANT_QR_PREFIX) && payload.slice(-4).toUpperCase() === crc16(payload.slice(0, -4));
}

/**
 * The biller ID a bill-payment QR carries (tag 30, sub-tag 01). Slips of that payment
 * name it as the receiver instead of a bank account.
 */
export function merchantBillerId(payload: string): string | null {
  const billPayment = parseEmvCoTags(payload).find((t) => t.id === "30");
  return (billPayment && parseEmvCoTags(billPayment.val).find((t) => t.id === "01")?.val) || null;
}

function updateEmvCoAmount(rawPayload: string, amount?: number): string {
  const tags = parseEmvCoTags(rawPayload);
  let res = "";
  let addedAmount = false;

  for (const t of tags) {
    if (t.id === "01") {
      res += field("01", amount !== undefined ? "12" : "11");
    } else if (t.id === "54") {
      // Replaced by new amount below
    } else {
      res += field(t.id, t.val);
      if (t.id === "53" && amount !== undefined) {
        res += field("54", amount.toFixed(2));
        addedAmount = true;
      }
    }
  }

  if (!addedAmount && amount !== undefined) {
    res += field("54", amount.toFixed(2));
  }

  const body = res + "6304";
  return body + crc16(body);
}

export function promptPayPayload(rawTarget: string, amount?: number): string {
  if (amount !== undefined && (!Number.isFinite(amount) || amount <= 0)) {
    throw new Error("Amount must be a positive number");
  }

  // The target can already be a complete EMVCo payload (a bank's merchant QR).
  if (rawTarget.startsWith(MERCHANT_QR_PREFIX)) {
    return updateEmvCoAmount(rawTarget, amount);
  }

  const target = parseTarget(rawTarget);
  const merchant = field("00", PROMPTPAY_AID) + field(target.tag, target.value);
  const body =
    field("00", "01") +
    field("01", amount === undefined ? "11" : "12") + // 11 = reusable, 12 = one-time with amount
    field("29", merchant) +
    field("53", THB_CURRENCY) +
    (amount === undefined ? "" : field("54", amount.toFixed(2))) +
    field("58", COUNTRY_TH) +
    "6304";

  return body + crc16(body);
}

