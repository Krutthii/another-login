// ============================================================================
// AuthLayout.tsx — the frame every sign-in style page sits in.
//
// The screen is split in two:
//
//   +---------------------------+---------------------------+
//   |  OffersPanel              |  the current page, via     |
//   |  (animated, lavender)     |  <Outlet />                |
//   +---------------------------+---------------------------+
//
// Below the `lg` breakpoint (1024px) the left half is hidden entirely and
// the page takes the whole screen, with a small wordmark of its own.
//
// This is a *layout route*: App.tsx nests the four auth routes inside it, so
// React Router renders this once and swaps only what <Outlet /> returns.
// That is deliberate, and it is what makes moving between Login and Signup
// feel like one app rather than two page loads:
//
//   * The brand panel never unmounts, so it stays perfectly still while the
//     form column changes. Rebuilding it on every navigation would restart
//     its entrance animations, re-run the stat counters from zero, and blink
//     the sale countdown back to "--" for a frame.
//   * Only the column that actually changed animates, which is both the
//     honest thing to show and far less work for the browser.
// ============================================================================

import { useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import OffersPanel from "./OffersPanel";

// Worked out once when the file loads, not on every re-draw. Reading the
// clock during rendering makes a component's output unpredictable, which is
// exactly what React asks you to avoid.
const currentYear = new Date().getFullYear();

export default function AuthLayout() {
  const location = useLocation();

  // `useOutlet` hands back the current child route as a React element rather
  // than rendering it in place like <Outlet /> does. That matters here:
  // AnimatePresence holds on to the element of the page that is leaving, so
  // the old screen keeps rendering itself while it animates out.
  const outlet = useOutlet();

  return (
    <div className="flex min-h-screen bg-brand-ghost">
      {/* --- Left half: brand + what is on offer (hidden on small screens) --- */}
      <OffersPanel />

      {/* --- Right half: whichever page is open --- */}
      {/* On small screens this is the whole page (w-full); from `lg` up it
          takes the other half. */}
      <main className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-16 xl:px-24">
        {/* mode="wait" holds the incoming page back until the outgoing one
            has finished leaving. Running both at once would need absolute
            positioning to stop them stacking, and reads as muddled.

            The key is the pathname, so /login -> /signup animates while a
            change of query string alone (?email=...) does not. */}
        <AnimatePresence mode="wait">
          <div key={location.pathname} className="contents">
            {outlet}
          </div>
        </AnimatePresence>

        {/* Small print, outside the AnimatePresence so it stays put rather
            than flickering on every navigation. */}
        <p className="mx-auto mt-12 w-full max-w-md text-xs text-brand/45">
          © {currentYear} Nykaa. Beauty, skincare &amp; cosmetics.
        </p>
      </main>
    </div>
  );
}
