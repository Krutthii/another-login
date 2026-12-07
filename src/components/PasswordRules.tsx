// ============================================================================
// PasswordRules.tsx — the live checklist under a new-password box.
//
// Rules that only appear once you press the button are a guessing game, so
// this shows them as you type and ticks each one off as it is satisfied.
//
// It renders straight from `passwordRules` in auth.ts — the same list the
// signup and reset pages are validated against — so the checklist and the
// enforcement cannot drift apart. Add a rule there and it appears here.
//
// It stays out of the way until there is something to say: nothing is shown
// for an empty box, and the whole list collapses once every rule passes.
// ============================================================================

import { AnimatePresence, motion } from "motion/react";
import { checkPassword } from "../auth";
import { easeQuick, springy } from "../motion";

type PasswordRulesProps = {
  password: string;
};

export default function PasswordRules({ password }: PasswordRulesProps) {
  const rules = checkPassword(password);
  const allMet = rules.every((rule) => rule.met);

  // Nothing typed yet, or nothing left to fix.
  const show = password !== "" && !allMet;

  return (
    // Animating the height means the button below slides rather than jumps
    // as the list appears and goes again. Motion measures `height: auto` for
    // you, which a plain CSS transition cannot do.
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key="rules"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={easeQuick}
          className="overflow-hidden"
        >
          <ul className="mb-5 grid gap-1.5 rounded-lg bg-brand-mist/50 p-3 sm:grid-cols-2">
            {rules.map((rule) => (
              <li
                key={rule.id}
                className="flex items-center gap-2 text-xs text-brand/70"
              >
                {/* The marker: an empty ring that fills with a tick. Both
                    states live in the same box so the row never reflows. */}
                <motion.span
                  className={
                    "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors " +
                    (rule.met
                      ? "border-brand bg-brand text-white"
                      : "border-brand-lilac bg-white text-transparent")
                  }
                  // A small pop at the moment the rule is met. `animate`
                  // reruns whenever `met` flips, and the spring keeps it
                  // from feeling mechanical.
                  animate={{ scale: rule.met ? [1, 1.25, 1] : 1 }}
                  transition={rule.met ? { duration: 0.28 } : springy}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={4}
                    className="h-2.5 w-2.5"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </motion.span>

                <span className={rule.met ? "text-brand/45 line-through" : ""}>
                  {rule.label}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
