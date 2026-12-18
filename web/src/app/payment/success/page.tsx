import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentResultView from "@/components/payment/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Successful",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <PaymentResultView variant="success" />
    </Suspense>
  );
}
