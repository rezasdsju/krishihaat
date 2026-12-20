import LoadingStatus from "@/components/shared/LoadingStatus";

export default function PaymentResultLoading({ label }: { label: string }) {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#f6f4ec] px-6 py-20 dark:bg-[#0b1410]">
      <LoadingStatus title={label} />
    </main>
  );
}
