"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

type ToastableState = {
  success?: string;
  error?: string;
};

/** Toast when ActionState gets a new success/error after a server action. */
export function useActionToast(
  state: ToastableState,
  onSuccess?: () => void,
) {
  const lastSuccess = useRef<string | undefined>(undefined);
  const lastError = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (state.success && state.success !== lastSuccess.current) {
      lastSuccess.current = state.success;
      toast.success(state.success);
      onSuccess?.();
    }
    if (state.error && state.error !== lastError.current) {
      lastError.current = state.error;
      toast.error(state.error);
    }
  }, [state.success, state.error, onSuccess]);
}
