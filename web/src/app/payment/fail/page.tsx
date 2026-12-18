import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResultView from "@/components/payment/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Failed",
};

export default function PaymentFailPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResultView variant="fail" />
    </Suspense>
  );
}
