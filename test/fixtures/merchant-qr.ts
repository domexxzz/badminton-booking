import { crc16 } from "../../src/lib/promptpay";

// A made-up merchant QR in the shape Thai banks issue. No real shop or account.
export const MERCHANT_BILLER_ID = "000000000000000";

const tag = (id: string, value: string) => id + String(value.length).padStart(2, "0") + value;
const body =
  tag("00", "01") +
  tag("01", "11") +
  tag("30", tag("00", "A000000677010112") + tag("01", MERCHANT_BILLER_ID) + tag("02", "TESTREF1")) +
  tag("53", "764") +
  tag("58", "TH") +
  tag("59", "TESTSHOP") +
  "6304";

export const MERCHANT_QR = body + crc16(body);
