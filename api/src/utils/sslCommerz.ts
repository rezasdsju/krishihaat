import { getServerEnv } from "../config/env.js";

const SSLCOMMERZ_SANDBOX_BASE_URL = "https://sandbox.sslcommerz.com";
const SSLCOMMERZ_LIVE_BASE_URL = "https://securepay.sslcommerz.com";

export interface SslCommerzInitPayload {
  totalAmount: number;
  tranId: string;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  customerCity: string;
  productName: string;
  productCategory: string;
}

interface SslCommerzInitResponse {
  status?: string;
  failedreason?: string;
  GatewayPageURL?: string;
}

export async function initSslCommerzPayment(
  payload: SslCommerzInitPayload,
): Promise<string> {
  const env = getServerEnv();

  if (!env.sslCommerzStoreId || !env.sslCommerzStorePass) {
    throw new Error("SSLCommerz credentials are not configured");
  }

  const baseUrl = env.sslCommerzIsLive
    ? SSLCOMMERZ_LIVE_BASE_URL
    : SSLCOMMERZ_SANDBOX_BASE_URL;

  const body = new URLSearchParams({
    store_id: env.sslCommerzStoreId,
    store_passwd: env.sslCommerzStorePass,
    total_amount: payload.totalAmount.toFixed(2),
    currency: "BDT",
    tran_id: payload.tranId,
    success_url: payload.successUrl,
    fail_url: payload.failUrl,
    cancel_url: payload.cancelUrl,
    cus_name: payload.customerName,
    cus_email: payload.customerEmail,
    cus_phone: payload.customerPhone,
    cus_add1: payload.customerAddress,
    cus_city: payload.customerCity,
    cus_country: "Bangladesh",
    shipping_method: "NO",
    product_name: payload.productName,
    product_category: payload.productCategory,
    product_profile: "general",
  });

  const response = await fetch(`${baseUrl}/gwprocess/v4/api.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
    signal: AbortSignal.timeout(6_000),
  });

  if (!response.ok) {
    throw new Error(
      `SSLCommerz initialization failed with status ${response.status}`,
    );
  }

  const data = (await response.json()) as SslCommerzInitResponse;

  if (data.status !== "SUCCESS" || !data.GatewayPageURL) {
    throw new Error(
      data.failedreason || "SSLCommerz did not return a gateway URL",
    );
  }

  return data.GatewayPageURL;
}

export interface SslCommerzValidationResponse {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string | number;
  currency?: string;
  card_type?: string;
  failedreason?: string;
}

export async function validateSslCommerzPayment(
  valId: string,
): Promise<SslCommerzValidationResponse> {
  const env = getServerEnv();

  if (!env.sslCommerzStoreId || !env.sslCommerzStorePass) {
    throw new Error("SSLCommerz credentials are not configured");
  }

  const baseUrl = env.sslCommerzIsLive
    ? SSLCOMMERZ_LIVE_BASE_URL
    : SSLCOMMERZ_SANDBOX_BASE_URL;

  const query = new URLSearchParams({
    val_id: valId,
    store_id: env.sslCommerzStoreId,
    store_passwd: env.sslCommerzStorePass,
    format: "json",
    v: "1",
  });

  const response = await fetch(
    `${baseUrl}/validator/api/validationserverAPI.php?${query.toString()}`,
    {
      method: "GET",
      signal: AbortSignal.timeout(10_000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `SSLCommerz validation failed with status ${response.status}`,
    );
  }

  return (await response.json()) as SslCommerzValidationResponse;
}
