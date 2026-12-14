import crypto from "node:crypto";
import { getServiceRoleKey } from "@/lib/env";

export function signOrderAccessToken(orderNumber: string, email: string): string {
  const payload = `${orderNumber.toUpperCase()}:${email.trim().toLowerCase()}`;
  return crypto
    .createHmac("sha256", getServiceRoleKey())
    .update(payload)
    .digest("hex")
    .slice(0, 32);
}

export function verifyOrderAccessToken(
  orderNumber: string,
  email: string,
  token: string
): boolean {
  if (!token || token.length !== 32) return false;
  const expected = signOrderAccessToken(orderNumber, email);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}
