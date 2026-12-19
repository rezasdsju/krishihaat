"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AuthToast, {
  type AuthToastState,
} from "@/components/auth/AuthToast";
import { consumeFlashToast } from "@/lib/flash-toast";

export default function FlashToast() {
  const pathname = usePathname();
  const [toast, setToast] = useState<AuthToastState | null>(null);

  useEffect(() => {
    const pending = consumeFlashToast();
    if (!pending) return;

    const timer = window.setTimeout(() => {
      setToast({
        id: Date.now(),
        tone: pending.tone,
        title: pending.title,
        description: pending.description,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  const dismissToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  return <AuthToast toast={toast} onDismiss={dismissToast} />;
}
