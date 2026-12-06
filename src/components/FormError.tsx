// ============================================================================
// FormError.tsx — the red box that appears above a form when something is
// wrong, and gets out of the way again when it is fixed.
//
// The interesting part is <AnimatePresence>. React removes an element from
// the page the instant you stop rendering it, which leaves no opportunity to
// animate it out. AnimatePresence keeps the element mounted until its `exit`
// animation has finished, then removes it. Any child that can disappear
// needs a `key` so it can tell one child from the next.
//
// The box animates its height as well as its opacity, so the form below
// slides down to make room rather than jumping. Motion measures `height:
// auto` for you, which plain CSS transitions cannot do.
// ============================================================================

import { AnimatePresence, motion } from "motion/react";
import { errorVariants } from "../motion";

type FormErrorProps = {
  // An empty string means "no error", which is what the auth functions
  // return on success.
  message: string;
};

export default function FormError({ message }: FormErrorProps) {
  return (
    <AnimatePresence initial={false}>
      {message !== "" && (
        <motion.div
          // Keyed on the text, so swapping one error for a different one
          // replays the animation instead of silently changing the words.
          key={message}
          variants={errorVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          // The wrapper is what collapses; `overflow-hidden` stops the text
          // spilling out while the height is still closing.
          className="overflow-hidden"
        >
          {/* role="alert" makes a screen reader announce this the moment it
              appears, which is the whole point of an error message. */}
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <svg
              className="mt-0.5 h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path strokeLinecap="round" d="M12 8v4.5M12 16h.01" />
            </svg>
            {message}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
