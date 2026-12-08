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
//
// --- The busy state ---------------------------------------------------------
//
// `pending` is what the forms switch on while auth.ts is working. It does
// three separate jobs, and all three are needed:
//
//   * disabled     — stops a second submit. Without it, an impatient double
//                    click sends two sign-ups and you get "that email already
//                    exists" for an account you just made.
//   * the spinner  — says the app heard you. A button that does nothing for
//                    half a second looks broken.
//   * aria-busy    — says the same thing to a screen reader, which cannot
//                    see the spinner going round.
//
// The gestures are dropped while pending too, so a disabled button does not
// spring about under the pointer as though it were still asking to be
// pressed.
// ============================================================================

import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { buttonMotion, springy } from "../motion";
import Spinner from "./Spinner";

type SubmitButtonProps = {
  children: ReactNode;
  // Entrance variants, so the button takes its turn in the form's stagger.
  variants?: Variants;
  // True while the form is waiting for auth.ts to answer.
  pending?: boolean;
  // What to say while waiting, e.g. "Signing in…". Falls back to the normal
  // label, which is fine but less reassuring.
  pendingLabel?: string;
};

export default function SubmitButton({
  children,
  variants,
  pending = false,
  pendingLabel,
}: SubmitButtonProps) {
  // Keep the spring, drop the hover and tap targets. Spreading the whole
  // preset and then overriding would leave Motion still listening for
  // gestures on an element that must not react to them.
  const gestures = pending ? { transition: springy } : buttonMotion;

  return (
    <motion.button
      type="submit"
      variants={variants}
      disabled={pending}
      aria-busy={pending}
      // Spreading the shared preset is what keeps this button identical on
      // all four pages.
      {...gestures}
      className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-semibold text-brand-white shadow-md shadow-brand/25 transition-colors hover:bg-brand-deep focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-brand/70 disabled:shadow-none"
    >
      {pending && <Spinner />}
      {pending ? (pendingLabel ?? children) : children}
    </motion.button>
  );
}
