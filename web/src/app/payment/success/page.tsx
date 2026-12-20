import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import PaymentResultLoading from "@/components/payment/PaymentResultLoading";
import PaymentResultView from "@/components/payment/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Successful",
};

export default async function PaymentSuccessPage() {
  const t = await getTranslations("PaymentResult");

  return (
    <Suspense fallback={<PaymentResultLoading label={t("loadingPayment")} />}>
      <PaymentResultView variant="success" />
    </Suspense>
  );
}
