import { describe, expect, test } from "vitest";
import { formatPhone, lineUrl } from "../src/lib/contact-format";

describe("formatPhone", () => {
  test("formats mobile and landline numbers", () => {
    expect(formatPhone("0812345678")).toBe("081-234-5678");
    expect(formatPhone("021234567")).toBe("02-123-4567");
  });
});

describe("lineUrl", () => {
  test("turns a personal LINE ID into an add-friend link", () => {
    expect(lineUrl("somchai.b")).toBe("https://line.me/ti/p/~somchai.b");
  });

  test("turns an official account into its link", () => {
    expect(lineUrl("@myshop")).toBe("https://line.me/R/ti/p/%40myshop");
  });

  test("keeps a pasted LINE link as it is", () => {
    expect(lineUrl("https://lin.ee/AbC123")).toBe("https://lin.ee/AbC123");
  });
});
