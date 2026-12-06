// ============================================================================
// PasswordToggle.tsx — the little eye that shows or hides a password.
//
// It is passed to <Field> as its `adornment`, so this file does not worry
// about where it sits; the field positions it.
//
// The icon swap goes through <AnimatePresence> so the two eyes cross-fade
// and turn into each other rather than popping. Each one is keyed, which is
// how AnimatePresence tells "the eye" from "the crossed-out eye".
// ============================================================================

import { AnimatePresence, motion } from "motion/react";
import { springy } from "../motion";

type PasswordToggleProps = {
  shown: boolean;
  onToggle: () => void;
};

export default function PasswordToggle({
  shown,
  onToggle,
}: PasswordToggleProps) {
  return (
    <motion.button
      // type="button" matters: inside a <form>, a button with no type counts
      // as a submit button and would send the form.
      type="button"
      onClick={onToggle}
      // The button shows only an icon, so the label is what a screen reader
      // reads out instead.
      aria-label={shown ? "Hide password" : "Show password"}
      aria-pressed={shown}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      transition={springy}
      className="flex h-6 w-6 items-center justify-center text-brand/40 transition-colors hover:text-brand focus-visible:text-brand focus-visible:outline-none"
    >
      {/* `initial={false}` stops the first icon animating in on page load —
          we only want movement when the user actually toggles. */}
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={shown ? "hide" : "show"}
          initial={{ opacity: 0, rotate: -25, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 25, scale: 0.7 }}
          transition={{ duration: 0.16 }}
          className="flex"
        >
          {shown ? (
            // Eye with a slash = "click to hide"
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
              />
            </svg>
          ) : (
            // Open eye = "click to show"
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
