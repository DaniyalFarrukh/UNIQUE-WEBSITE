import { describe, expect, it } from "vitest";
import { formatPrice, formatSpecValue } from "@/lib/format";
import { checkRateLimit } from "@/lib/rate-limit";

describe("Phase 3: Formatting & Rate Limiting", () => {
  it("formats PKR prices and replaces missing specs cleanly", () => {
    expect(formatPrice(29500, "PKR")).toBe("PKR 29,500");
    expect(formatSpecValue(null)).toBe("Specifications to be confirmed");
    expect(formatSpecValue("")).toBe("Specifications to be confirmed");
    expect(formatSpecValue("USB-C rechargeable")).toBe("USB-C rechargeable");
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThanOrEqual(1);
  });
});
