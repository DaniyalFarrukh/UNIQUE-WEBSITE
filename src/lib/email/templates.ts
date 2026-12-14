import { formatPrice } from "@/lib/format";

export interface EmailOrderItem {
  title: string;
  variantTitle: string;
  sku: string;
  quantity: number;
  lineTotal: number;
}

export interface OrderEmailContext {
  storeName: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  currency: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  total: number;
  paymentLabel: string;
  paymentInstructions: string;
  items: EmailOrderItem[];
  trackUrl: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildOrderConfirmationEmail(ctx: OrderEmailContext) {
  const itemLines = ctx.items
    .map(
      (i) =>
        `- ${i.title} (${i.variantTitle}) x${i.quantity}: ${formatPrice(i.lineTotal, ctx.currency)}`
    )
    .join("\n");

  const itemRowsHtml = ctx.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #e5e7eb;">${escapeHtml(
          i.title
        )} (${escapeHtml(i.variantTitle)}) x${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:right;">${escapeHtml(
          formatPrice(i.lineTotal, ctx.currency)
        )}</td></tr>`
    )
    .join("");

  const subject = `${ctx.storeName} — Order ${ctx.orderNumber} confirmed`;
  const text = [
    `Hi ${ctx.customerName},`,
    ``,
    `Thank you for your order ${ctx.orderNumber}.`,
    ``,
    itemLines,
    ``,
    `Subtotal: ${formatPrice(ctx.subtotal, ctx.currency)}`,
    ctx.discountAmount > 0
      ? `Discount: -${formatPrice(ctx.discountAmount, ctx.currency)}`
      : null,
    `Shipping: ${formatPrice(ctx.shippingAmount, ctx.currency)}`,
    `Total: ${formatPrice(ctx.total, ctx.currency)}`,
    ``,
    `Payment method: ${ctx.paymentLabel}`,
    ctx.paymentInstructions,
    ``,
    `Track your order: ${ctx.trackUrl}`,
    ``,
    `Not a medical device. Readings are estimates.`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const html = `<div style="font-family:sans-serif;color:#10231F;max-width:560px;margin:0 auto;padding:24px;">
    <h2 style="margin:0 0 8px;">Order ${escapeHtml(ctx.orderNumber)} confirmed</h2>
    <p style="margin:0 0 16px;color:#3D524D;">Hi ${escapeHtml(ctx.customerName)}, thank you for ordering from ${escapeHtml(ctx.storeName)}.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">${itemRowsHtml}</table>
    <p style="margin:16px 0 4px;">Subtotal: ${escapeHtml(formatPrice(ctx.subtotal, ctx.currency))}</p>
    ${
      ctx.discountAmount > 0
        ? `<p style="margin:4px 0;">Discount: -${escapeHtml(formatPrice(ctx.discountAmount, ctx.currency))}</p>`
        : ""
    }
    <p style="margin:4px 0;">Shipping: ${escapeHtml(formatPrice(ctx.shippingAmount, ctx.currency))}</p>
    <p style="margin:8px 0 16px;font-weight:600;">Total: ${escapeHtml(formatPrice(ctx.total, ctx.currency))}</p>
    <div style="background:#F6F8F8;padding:12px 16px;border-radius:8px;margin-bottom:16px;">
      <p style="margin:0 0 4px;font-weight:600;">${escapeHtml(ctx.paymentLabel)}</p>
      <p style="margin:0;font-size:13px;color:#3D524D;">${escapeHtml(ctx.paymentInstructions)}</p>
    </div>
    <p style="font-size:13px;"><a href="${escapeHtml(ctx.trackUrl)}" style="color:#0E5C52;">Track your order</a></p>
    <p style="margin-top:20px;font-size:12px;color:#5C726D;">Works with the Unique Health app. Not a medical device. Readings are estimates.</p>
  </div>`;

  return { to: ctx.customerEmail, subject, text, html };
}

export function buildOwnerNewOrderEmail(ownerEmail: string, ctx: OrderEmailContext) {
  const subject = `[${ctx.storeName}] New order ${ctx.orderNumber} (${formatPrice(ctx.total, ctx.currency)})`;
  const text = `New order ${ctx.orderNumber} from ${ctx.customerName} (${ctx.customerEmail}) for ${formatPrice(ctx.total, ctx.currency)} via ${ctx.paymentLabel}.`;
  const html = `<div style="font-family:sans-serif;color:#10231F;">
    <h3>New order ${escapeHtml(ctx.orderNumber)}</h3>
    <p>Customer: ${escapeHtml(ctx.customerName)} (${escapeHtml(ctx.customerEmail)})</p>
    <p>Total: <strong>${escapeHtml(formatPrice(ctx.total, ctx.currency))}</strong> (${escapeHtml(ctx.paymentLabel)})</p>
  </div>`;
  return { to: ownerEmail, subject, text, html };
}

export function buildOwnerLowStockEmail(
  ownerEmail: string,
  storeName: string,
  items: Array<{
    sku: string;
    product_title: string;
    variant_title: string;
    stock_quantity: number;
    low_stock_threshold: number;
  }>
) {
  const lines = items
    .map(
      (i) =>
        `${i.product_title} (${i.variant_title}, SKU ${i.sku}): ${i.stock_quantity} left (threshold ${i.low_stock_threshold})`
    )
    .join("\n");
  const subject = `[${storeName}] Low stock alert (${items.length} item${items.length > 1 ? "s" : ""})`;
  const text = `Low stock alert:\n\n${lines}`;
  const html = `<div style="font-family:sans-serif;color:#10231F;">
    <h3>Low stock alert</h3>
    <ul>${items
      .map(
        (i) =>
          `<li><strong>${escapeHtml(i.product_title)}</strong> (${escapeHtml(
            i.variant_title
          )}, SKU ${escapeHtml(i.sku)}): ${i.stock_quantity} left</li>`
      )
      .join("")}</ul>
  </div>`;
  return { to: ownerEmail, subject, text, html };
}

export function buildOrderShippedEmail(params: {
  storeName: string;
  orderNumber: string;
  customerEmail: string;
  trackingNumber: string | null;
  trackUrl: string;
}) {
  const subject = `${params.storeName} — Order ${params.orderNumber} shipped`;
  const trackingLine = params.trackingNumber
    ? `Tracking number: ${params.trackingNumber}`
    : "Your shipment is on the way.";
  const text = `Your order ${params.orderNumber} has shipped.\n${trackingLine}\nTrack order: ${params.trackUrl}`;
  const html = `<div style="font-family:sans-serif;color:#10231F;">
    <h2>Order ${escapeHtml(params.orderNumber)} shipped</h2>
    <p>${escapeHtml(trackingLine)}</p>
    <p><a href="${escapeHtml(params.trackUrl)}" style="color:#0E5C52;">Track your order</a></p>
  </div>`;
  return { to: params.customerEmail, subject, text, html };
}

export function buildOrderCancelledEmail(params: {
  storeName: string;
  orderNumber: string;
  customerEmail: string;
  reason?: string;
}) {
  const subject = `${params.storeName} — Order ${params.orderNumber} cancelled`;
  const text = `Your order ${params.orderNumber} has been cancelled.${
    params.reason ? ` Reason: ${params.reason}` : ""
  }`;
  const html = `<div style="font-family:sans-serif;color:#10231F;">
    <h2>Order ${escapeHtml(params.orderNumber)} cancelled</h2>
    <p>${escapeHtml(text)}</p>
  </div>`;
  return { to: params.customerEmail, subject, text, html };
}
