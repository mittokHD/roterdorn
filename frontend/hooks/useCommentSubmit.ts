import { useState } from "react";
import { useDictionary, useLocale } from "@/components/i18n/LocaleProvider";
import { LOCALE_HEADER } from "@/lib/i18n";

interface SubmitCommentPayload {
  text: string;
  website: string;
  rezensionId: string;
}

export function useCommentSubmit() {
  const locale = useLocale();
  const d = useDictionary();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const submitComment = async (payload: SubmitCommentPayload) => {
    setStatus("loading");
    setError(null);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json", [LOCALE_HEADER]: locale },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        // Fallback Error Handling extrahieren
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || d.comments.sendFailed);
      }

      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : d.common.unexpectedError);
    }
  };

  const resetStatus = () => {
    setStatus("idle");
    setError(null);
  };

  return {
    status,
    error,
    submitComment,
    resetStatus,
    isIdle: status === "idle",
    isLoading: status === "loading",
    isSuccess: status === "success",
    isError: status === "error",
  };
}
