export const FLASH_TOAST_STORAGE_KEY = "krishihaat:flash-toast";

export type FlashToastTone = "success" | "error" | "info";

export interface FlashToastPayload {
  tone: FlashToastTone;
  title: string;
  description?: string;
}

export function queueFlashToast(payload: FlashToastPayload): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(
      FLASH_TOAST_STORAGE_KEY,
      JSON.stringify(payload),
    );
  } catch {
    // Session storage can be unavailable in privacy-restricted browsers.
  }
}

export function consumeFlashToast(): FlashToastPayload | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(FLASH_TOAST_STORAGE_KEY);
    if (!raw) return null;

    window.sessionStorage.removeItem(FLASH_TOAST_STORAGE_KEY);

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;

    const record = parsed as Record<string, unknown>;
    if (typeof record.title !== "string" || !record.title.trim()) return null;

    const tone: FlashToastTone =
      record.tone === "error" || record.tone === "info"
        ? record.tone
        : "success";

    return {
      tone,
      title: record.title,
      description:
        typeof record.description === "string" ? record.description : undefined,
    };
  } catch {
    return null;
  }
}
