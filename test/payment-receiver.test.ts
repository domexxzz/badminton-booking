import { afterEach, describe, expect, test, vi } from "vitest";
import { paymentReceiver } from "../src/lib/payment-receiver";
import { MERCHANT_QR } from "./fixtures/merchant-qr";

describe("paymentReceiver", () => {
  afterEach(() => vi.restoreAllMocks());

  test("is null when the shop has not set where money goes", () => {
    expect(paymentReceiver({})).toBeNull();
    expect(paymentReceiver({ MERCHANT_QR: " ", PROMPTPAY_ID: "" })).toBeNull();
    // A name alone is not somewhere to pay.
    expect(paymentReceiver({ SLIP_RECEIVER_NAME: "สมชาย ใจดี" })).toBeNull();
  });

  test("pays the PromptPay ID, under the name slips are checked against", () => {
    expect(
      paymentReceiver({ PROMPTPAY_ID: "0812345678", SLIP_RECEIVER_NAME: "สมชาย ใจดี,Somchai Jaidee", PAYMENT_BANK_NAME: "ธนาคารตัวอย่าง" }),
    ).toEqual({ target: "0812345678", accountName: "สมชาย ใจดี", bankName: "ธนาคารตัวอย่าง" });
  });

  test("prefers the merchant QR", () => {
    expect(paymentReceiver({ MERCHANT_QR, PROMPTPAY_ID: "0812345678" })).toEqual({
      target: MERCHANT_QR,
      accountName: null,
      bankName: null,
    });
  });

  test("refuses a mistyped value instead of falling back to another account", () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const damaged = MERCHANT_QR.replace("TESTSHOP", "TESTSHIP");
    expect(paymentReceiver({ MERCHANT_QR: damaged, PROMPTPAY_ID: "0812345678" })).toBeNull();
    expect(paymentReceiver({ PROMPTPAY_ID: "12345" })).toBeNull();
    // A merchant QR cut short to 13 digits must not pass as a national ID.
    expect(paymentReceiver({ MERCHANT_QR: MERCHANT_QR.slice(0, 13) })).toBeNull();
    expect(log).toHaveBeenCalledTimes(3);
    expect(JSON.stringify(log.mock.calls)).not.toContain("12345");
  });
});
