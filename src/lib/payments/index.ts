import type { PaymentMethod, PaymentStatus } from "@/lib/types/database";
import type { PublicStoreConfig } from "@/lib/storefront/queries";

export interface PaymentInitiationResult {
  method: PaymentMethod;
  paymentStatus: PaymentStatus;
  label: string;
  instructions: string;
}

export interface PaymentProvider {
  readonly method: PaymentMethod;
  initiate(config: PublicStoreConfig): PaymentInitiationResult;
}

export const CashOnDeliveryProvider: PaymentProvider = {
  method: "cod",
  initiate(config) {
    const cfg = config.paymentMethods.cod;
    return {
      method: "cod",
      paymentStatus: "pending",
      label: cfg?.label || "Cash on Delivery",
      instructions: cfg?.instructions || "Pay in cash when your order arrives.",
    };
  },
};

export const BankTransferProvider: PaymentProvider = {
  method: "bank_transfer",
  initiate(config) {
    const cfg = config.paymentMethods.bank_transfer;
    return {
      method: "bank_transfer",
      paymentStatus: "pending",
      label: cfg?.label || "Bank Transfer",
      instructions:
        cfg?.instructions ||
        "Transfer the order total to the store bank account and include your order number as reference.",
    };
  },
};

const PROVIDERS: Record<PaymentMethod, PaymentProvider> = {
  cod: CashOnDeliveryProvider,
  bank_transfer: BankTransferProvider,
};

export function getPaymentProvider(
  method: PaymentMethod,
  config: PublicStoreConfig
): PaymentProvider {
  const enabled = config.paymentMethods[method]?.enabled ?? true;
  if (!enabled) {
    throw new Error(`Payment method ${method} is currently disabled`);
  }
  return PROVIDERS[method];
}
