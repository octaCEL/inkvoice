import { describe, expect, test } from "bun:test";
import { buildZatcaPayload, isZatcaVatNumber } from "../utils/zatca-qr";

function decode(payload: string): Record<number, string> {
  const bytes = Buffer.from(payload, "base64");
  const fields: Record<number, string> = {};
  for (let i = 0; i < bytes.length; ) {
    const tag = bytes[i]!;
    const length = bytes[i + 1]!;
    fields[tag] = bytes.subarray(i + 2, i + 2 + length).toString("utf8");
    i += 2 + length;
  }
  return fields;
}

describe("buildZatcaPayload", () => {
  test("encodes the five Phase 1 fields as TLV, Arabic names included", () => {
    const payload = buildZatcaPayload({
      sellerName: "شركة المثال",
      vatNumber: "300000000000003",
      timestamp: "2026-12-01T07:00:00Z",
      total: 1150,
      vatTotal: 150,
    });
    expect(decode(payload)).toEqual({
      1: "شركة المثال",
      2: "300000000000003",
      3: "2026-12-01T07:00:00Z",
      4: "1150.00",
      5: "150.00",
    });
  });

  test("rejects a malformed VAT number or timestamp", () => {
    const base = { sellerName: "Example Co", vatNumber: "300000000000003", timestamp: "2026-12-01T07:00:00Z", total: 1, vatTotal: 0 };
    expect(isZatcaVatNumber("123")).toBe(false);
    expect(() => buildZatcaPayload({ ...base, vatNumber: "100000000000003" })).toThrow();
    expect(() => buildZatcaPayload({ ...base, timestamp: "not a date" })).toThrow();
  });
});
