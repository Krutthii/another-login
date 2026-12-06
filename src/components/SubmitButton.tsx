// ============================================================================
// SubmitButton.tsx — the plum button at the bottom of every form.
//
// Motion's `whileHover` and `whileTap` are gesture states: you declare what
// the element looks like during the gesture and Motion handles entering and
// leaving it. No onMouseEnter, no state of our own, and — the part that is
// easy to miss — no stuck hover state when the pointer leaves the window
// mid-animation, which is the usual bug in a hand-rolled version.
//
// The movement is a spring rather than a duration. A hover can be
// interrupted at any moment by the pointer leaving, and a spring carries its
// current velocity into the reverse journey instead of restarting.
// ============================================================================

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { buttonMotion } from "../motion";

type SubmitButtonProps = {
  children: ReactNode;
  // Entrance variants, so the button takes its turn in the form's stagger.
  variants?: Variants;
};

export default function SubmitButton({
  children,
  variants,
}: SubmitButtonProps) {
  return (
    <motion.button
      type="submit"
      variants={variants}
      // Spreading the shared preset is what keeps this button identical on
      // all four pages.
      {...buttonMotion}
      className="mt-2 w-full rounded-lg bg-brand py-2.5 text-sm font-semibold text-brand-white shadow-md shadow-brand/25 transition-colors hover:bg-brand-deep focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      {children}
    </motion.button>
  );
}
