/**
 * ZATCA (Saudi Arabia) e-invoice QR payload, Phase 1 "Generation" fields.
 *
 * TLV records (tag byte, length byte, UTF-8 value), concatenated and base64
 * encoded:
 *   1 seller name   2 seller VAT number   3 timestamp (ISO 8601)
 *   4 invoice total with VAT              5 VAT total
 * The result is a plain string; rendering it is the QR encoder's job.
 */

const VAT_NUMBER = /^3\d{13}3$/;

export interface ZatcaQrInput {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  total: number;
  vatTotal: number;
}

function tlv(tag: number, value: string): Uint8Array {
  const bytes = new TextEncoder().encode(value);
  if (bytes.length === 0 || bytes.length > 255) throw new Error(`ZATCA QR field ${tag} must be 1-255 bytes`);
  return Uint8Array.from([tag, bytes.length, ...bytes]);
}

export function isZatcaVatNumber(value: string): boolean {
  return VAT_NUMBER.test(value.trim());
}

export function buildZatcaPayload(input: ZatcaQrInput): string {
  const vatNumber = input.vatNumber.trim();
  if (!isZatcaVatNumber(vatNumber)) throw new Error("ZATCA VAT number must be 15 digits, starting and ending with 3");
  if (Number.isNaN(Date.parse(input.timestamp))) throw new Error("ZATCA timestamp must be ISO 8601");
  const parts = [
    tlv(1, input.sellerName.trim()),
    tlv(2, vatNumber),
    tlv(3, input.timestamp),
    tlv(4, input.total.toFixed(2)),
    tlv(5, input.vatTotal.toFixed(2)),
  ];
  return Buffer.from(Buffer.concat(parts)).toString("base64");
}
