"use client";

// Small shared React hooks: media queries and the reduced-motion setting.
import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";

export function useMediaQuery(query: string, serverFallback = false) {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

/** True for mouse / trackpad devices that can hover precisely. */
export const useFinePointer = () => useMediaQuery("(hover: hover) and (pointer: fine)");

/** Reduced-motion flag that is stable during SSR. */
export function usePrefersReducedMotion() {
  return useReducedMotion() ?? false;
}
