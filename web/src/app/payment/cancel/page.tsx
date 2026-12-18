import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResultView from "@/components/payment/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Cancelled",
};

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResultView variant="cancel" />
    </Suspense>
  );
}
