import { getServerEnv } from "../config/env.js";

const STRIPE_API_BASE_URL = "https://api.stripe.com/v1";
const STRIPE_REQUEST_TIMEOUT_MS = 10_000;

export interface StripeCheckoutPayload {
  totalAmount: number;
  tranId: string;
  orderId: string;
  successUrl: string;
  cancelUrl: string;
  customerEmail: string;
  productName: string;
}

export interface StripeCheckoutSession {
  id?: string;
  url?: string | null;
  status?: string | null;
  payment_status?: string | null;
  payment_intent?: string | null;
  amount_total?: number | null;
  currency?: string | null;
  client_reference_id?: string | null;
  metadata?: Record<string, string> | null;
}

interface StripeErrorResponse {
  error?: {
    message?: string;
  };
}

export async function createStripeCheckoutSession(
  payload: StripeCheckoutPayload,
): Promise<{ id: string; url: string }> {
  const env = getServerEnv();

  if (!env.stripeSecretKey) {
    throw new Error("Stripe secret key is not configured");
  }

  const amount = Math.round(payload.totalAmount * 100);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Stripe checkout amount is invalid");
  }

  const body = new URLSearchParams({
    mode: "payment",
    success_url: payload.successUrl,
    cancel_url: payload.cancelUrl,
    customer_email: payload.customerEmail,
    client_reference_id: payload.tranId,
    "metadata[tranId]": payload.tranId,
    "metadata[orderId]": payload.orderId,
    "line_items[0][price_data][currency]": "bdt",
    "line_items[0][price_data][product_data][name]": payload.productName,
    "line_items[0][price_data][unit_amount]": String(amount),
    "line_items[0][quantity]": "1",
  });

  const response = await fetch(`${STRIPE_API_BASE_URL}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.stripeSecretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    signal: AbortSignal.timeout(STRIPE_REQUEST_TIMEOUT_MS),
  });

  const data = (await response.json().catch(() => null)) as
    | StripeCheckoutSession
    | StripeErrorResponse
    | null;

  if (!response.ok) {
    const errorMessage =
      (data as StripeErrorResponse | null)?.error?.message ?? "";
    throw new Error(
      `Stripe checkout initialization failed with status ${response.status}${errorMessage ? `: ${errorMessage}` : ""}`,
    );
  }

  const session = data as StripeCheckoutSession | null;

  if (!session?.id || !session.url) {
    throw new Error("Stripe did not return a checkout URL");
  }

  return { id: session.id, url: session.url };
}

export async function retrieveStripeCheckoutSession(
  sessionId: string,
): Promise<StripeCheckoutSession> {
  const env = getServerEnv();

  if (!env.stripeSecretKey) {
    throw new Error("Stripe secret key is not configured");
  }

  const response = await fetch(
    `${STRIPE_API_BASE_URL}/checkout/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${env.stripeSecretKey}`,
      },
      signal: AbortSignal.timeout(STRIPE_REQUEST_TIMEOUT_MS),
    },
  );

  const data = (await response.json().catch(() => null)) as
    | StripeCheckoutSession
    | StripeErrorResponse
    | null;

  if (!response.ok) {
    const errorMessage =
      (data as StripeErrorResponse | null)?.error?.message ?? "";
    throw new Error(
      `Stripe checkout session lookup failed with status ${response.status}${errorMessage ? `: ${errorMessage}` : ""}`,
    );
  }

  const session = data as StripeCheckoutSession | null;

  if (!session) {
    throw new Error("Stripe returned an empty checkout session");
  }

  return session;
}
