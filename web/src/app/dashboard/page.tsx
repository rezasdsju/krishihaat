"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardHomePath } from "@/lib/roles";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    router.replace(getDashboardHomePath(session.user.role));
  }, [isPending, session, router]);

  return null;
}
