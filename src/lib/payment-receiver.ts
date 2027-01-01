import { MERCHANT_QR_PREFIX, isMerchantQr, parseTarget } from "./promptpay";
import { receiverFromEnv } from "./slip/check-record";

export type PaymentReceiver = {
  /** What the QR pays: a complete merchant QR payload or a PromptPay ID. */
  target: string;
  /** The first name in SLIP_RECEIVER_NAME, so customers see the name slips are checked against. */
  accountName: string | null;
  bankName: string | null;
};

function isPayable(target: string): boolean {
  // A damaged merchant QR must not be read as an ID made of its digits.
  if (target.startsWith(MERCHANT_QR_PREFIX)) return isMerchantQr(target);
  try {
    parseTarget(target);
    return true;
  } catch {
    return false;
  }
}

/**
 * Where customers pay this shop, from MERCHANT_QR or PROMPTPAY_ID.
 *
 * There is no built-in account on purpose: one that belongs to another shop would
 * quietly take this shop's money. Null means payment is not set up, and the page says so.
 */
export function paymentReceiver(env: Record<string, string | undefined>): PaymentReceiver | null {
  const target = env.MERCHANT_QR?.trim() || env.PROMPTPAY_ID?.trim();
  if (!target) return null;
  if (!isPayable(target)) {
    console.error("MERCHANT_QR or PROMPTPAY_ID is not a valid payment target: payment is switched off");
    return null;
  }
  return {
    target,
    accountName: receiverFromEnv(env).receiverNames[0] ?? null,
    bankName: env.PAYMENT_BANK_NAME?.trim() || null,
  };
}
