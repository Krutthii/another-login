// ============================================================================
// AuthScreen.tsx — the content column of one auth page.
//
// AuthLayout.tsx draws the two-column frame and never changes. This is the
// part that swaps when you move between Login and Signup, so this is the
// piece that animates in and out.
//
// `children` is the standard React way of saying "the content the caller put
// between my opening and closing tags". So a page writes:
//
//   <AuthScreen title="Sign in" subtitle="...">  ...the form...  </AuthScreen>
//
// and everything inside lands where {children} appears below.
// ============================================================================

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useAuthMotion } from "../useAuthMotion";

type AuthScreenProps = {
  // The big heading above the form, e.g. "Sign in".
  title: string;
  // The grey line under it. Optional.
  subtitle?: string;
  // The form itself.
  children: ReactNode;
  // Optional links or small print placed under the form.
  footer?: ReactNode;
};

export default function AuthScreen({
  title,
  subtitle,
  children,
  footer,
}: AuthScreenProps) {
  // Distances scale with the viewport; see useAuthMotion.ts.
  const variants = useAuthMotion();

  return (
    // One element does two jobs here. Its own hidden/visible/exit states are
    // what <AnimatePresence> in AuthLayout plays on a route change, and its
    // `visible` transition carries the stagger that walks every child in.
    //
    // mx-auto centres the column, and max-w-md stops the inputs stretching
    // to an uncomfortable width on a wide monitor.
    <motion.div
      variants={variants.page}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="mx-auto w-full max-w-md"
    >
      {/* The wordmark only appears when the left panel is hidden, so the
          page is never unbranded. `lg:hidden` is what does that. */}
      <motion.div
        variants={variants.item}
        className="mb-8 flex items-end gap-3 lg:hidden"
      >
        <img
          src="/logo-wordmark.png"
          alt="Nykaa"
          // w-auto + object-contain because this is a wide wordmark, not a
          // square icon: a fixed square box would crop the letters.
          className="h-6 w-auto object-contain"
        />
        <p className="text-[11px] font-semibold tracking-[0.18em] text-brand/60 uppercase">
          Beauty · Skincare
        </p>
      </motion.div>

      <motion.h1
        variants={variants.item}
        className="text-3xl font-bold tracking-tight text-brand"
      >
        {title}
      </motion.h1>

      {/* Draw the subtitle line only if the page actually gave us one. */}
      {subtitle && (
        <motion.p
          variants={variants.item}
          className="mt-2 text-sm leading-relaxed text-brand/60"
        >
          {subtitle}
        </motion.p>
      )}

      <div className="mt-8">{children}</div>

      {footer && (
        <motion.div variants={variants.item} className="mt-8">
          {footer}
        </motion.div>
      )}
    </motion.div>
  );
}
