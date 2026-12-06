// ============================================================================
// useAuthMotion.ts — the hook every animated page calls to get its variants.
//
// Its one job is making the animations responsive. The movement that reads as
// elegant on a 27" monitor is too big on a phone, where the same 24px is a
// much larger share of what you can see, so distances shrink below `sm`.
//
// Accessibility is handled a level up instead: App.tsx wraps everything in
// <MotionConfig reducedMotion="user">, which tells Motion to drop transform
// animations for anyone whose system asks for reduced motion, while still
// letting opacity cross-fades through. That is one switch for the whole app,
// so no component has to remember to check.
// ============================================================================

import { useMemo, useSyncExternalStore } from "react";
import {
  containerVariants,
  makeItemVariants,
  makePageVariants,
} from "./motion";

// --- A media query as a piece of React state --------------------------------
// `useSyncExternalStore` is React's official way to read something that lives
// outside React — here, the browser's own matchMedia. It handles subscribing,
// unsubscribing and tearing correctly, which a useState + useEffect pair gets
// subtly wrong.
function useMediaQuery(query: string) {
  const [subscribe, getSnapshot] = useMemo(() => {
    // Guard for any environment without a window (server rendering, tests).
    if (typeof window === "undefined" || !window.matchMedia) {
      return [() => () => {}, () => false] as const;
    }

    const list = window.matchMedia(query);

    return [
      (onChange: () => void) => {
        list.addEventListener("change", onChange);
        return () => list.removeEventListener("change", onChange);
      },
      () => list.matches,
    ] as const;
  }, [query]);

  // The third argument is the server snapshot: assume the small layout, which
  // is the safer guess to hydrate against.
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function useAuthMotion() {
  // 640px is Tailwind's `sm`, so the animation breakpoint and the layout
  // breakpoint are the same number rather than two that drift apart.
  const isWide = useMediaQuery("(min-width: 640px)");

  return useMemo(() => {
    const distance = isWide ? 16 : 9;

    return {
      container: containerVariants,
      item: makeItemVariants(distance),
      page: makePageVariants(isWide ? 20 : 12),
    };
  }, [isWide]);
}
