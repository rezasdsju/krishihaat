import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight">KrishiHaat</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Farm-to-Home Harvest Pre-Order Platform
        </p>
        <Button className="mt-6" variant="outline" disabled>
          Foundation Ready
        </Button>
      </div>
    </main>
  );
}
