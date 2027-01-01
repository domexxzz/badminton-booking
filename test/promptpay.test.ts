import { describe, expect, test } from "vitest";
import { crc16, isMerchantQr, merchantBillerId, parseTarget, promptPayPayload } from "../src/lib/promptpay";
import { MERCHANT_BILLER_ID, MERCHANT_QR } from "./fixtures/merchant-qr";

describe("crc16", () => {
  test("matches the CRC-16/CCITT-FALSE check value", () => {
    expect(crc16("123456789")).toBe("29B1");
  });
});

describe("parseTarget", () => {
  test("converts a Thai mobile number to 0066 form padded to 13 digits", () => {
    expect(parseTarget("081-234-5678")).toEqual({ tag: "01", value: "0066812345678" });
  });

  test("treats 13 digits as a national ID", () => {
    expect(parseTarget("1234567890123")).toEqual({ tag: "02", value: "1234567890123" });
  });

  test("treats 15 digits as an e-wallet ID", () => {
    expect(parseTarget("123456789012345")).toEqual({ tag: "03", value: "123456789012345" });
  });

  test("rejects anything else", () => {
    expect(() => parseTarget("12345")).toThrow();
  });
});

describe("promptPayPayload", () => {
  test("builds a one-time payload with amount and a valid CRC", () => {
    const payload = promptPayPayload("0812345678", 300);

    expect(payload).toBe(
      "000201" +
        "010212" +
        "29370016A000000677010111011300668123456785303764" +
        "5406300.00" +
        "5802TH" +
        "6304" +
        crc16(payload.slice(0, -4)),
    );
  });

  test("omits the amount for a reusable payload", () => {
    const payload = promptPayPayload("0812345678");
    expect(payload).toContain("010211");
    expect(payload).not.toContain("5406");
  });

  test("rejects non-positive amounts", () => {
    expect(() => promptPayPayload("0812345678", 0)).toThrow();
    expect(() => promptPayPayload("0812345678", Number.NaN)).toThrow();
  });

  test("accepts a complete merchant QR payload and injects the amount", () => {
    const withAmount = promptPayPayload(MERCHANT_QR, 150);
    expect(withAmount).toContain("010212"); // Dynamic QR
    expect(withAmount).toContain("5406150.00"); // Amount tag 54
    expect(withAmount).toContain("5908TESTSHOP");
    expect(withAmount.endsWith(crc16(withAmount.slice(0, -4)))).toBe(true);

    expect(promptPayPayload(MERCHANT_QR)).toBe(MERCHANT_QR);
  });
});

describe("merchant QR", () => {
  test("is recognised only with an intact checksum", () => {
    expect(isMerchantQr(MERCHANT_QR)).toBe(true);
    expect(isMerchantQr(MERCHANT_QR.replace("TESTSHOP", "TESTSHIP"))).toBe(false);
    expect(isMerchantQr(MERCHANT_QR.slice(0, -1))).toBe(false);
    expect(isMerchantQr("0812345678")).toBe(false);
    expect(isMerchantQr("")).toBe(false);
  });

  test("gives the biller ID slips will name as the receiver", () => {
    expect(merchantBillerId(MERCHANT_QR)).toBe(MERCHANT_BILLER_ID);
    expect(merchantBillerId(promptPayPayload("0812345678"))).toBeNull();
  });
});
