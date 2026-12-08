// ============================================================================
// Field.tsx — a labelled text box that reacts when you focus it.
//
// Every input in the app goes through here, so the focus behaviour, the
// spacing and the colours are defined once. Pages pass a label and a value;
// they never write input classes themselves.
//
// What animates, and why it is built the way it is:
//
//   * The focus ring is a separate absolutely-positioned element rather than
//     a CSS transition on the input's own border. Animating a real border
//     makes the browser re-do layout on every frame; a sibling that only
//     changes opacity and scale is handled by the compositor and stays
//     smooth. It is also `pointer-events-none`, so it cannot swallow clicks.
//
//   * The whole field lifts by a pixel on focus. One pixel sounds like
//     nothing, but it is what makes the box feel picked up rather than
//     merely outlined.
//
//   * The field is a <motion.div> with variants but no `animate` prop. That
//     is deliberate: it inherits the state of the form around it, so it
//     takes its turn in the staggered entrance without knowing its own
//     position in the list.
// ============================================================================

import { useState } from "react";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { springy } from "../motion";

type FieldProps = {
  // Must be unique on the page: it ties the <label> to the <input>.
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;

  // Locked while the form is submitting. Editing a box whose value has
  // already been sent is a way to end up looking at an error that belongs to
  // text you can no longer see.
  disabled?: boolean;

  // Something to sit on the right of the label row, e.g. a "Forgot
  // password?" link.
  labelAction?: ReactNode;

  // Something to sit inside the box on the right, e.g. the show-password eye.
  // It is positioned by this component, so the caller passes a bare button.
  adornment?: ReactNode;

  // The entrance variants, handed down from the page so every field on a
  // given screen moves the same distance.
  variants?: Variants;
};

export default function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  autoFocus,
  disabled,
  labelAction,
  adornment,
  variants,
}: FieldProps) {
  // Whether this box currently has the caret in it. React's onFocus/onBlur
  // give us this; we keep it in state because the ring below is a sibling
  // element and CSS :focus cannot reach across to it.
  const [focused, setFocused] = useState(false);

  return (
    <motion.div variants={variants} className="mb-5">
      {/* The label row. When there is no action to show, the label sits on
          its own and the row collapses to just the label. */}
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-medium text-brand">
          {label}
        </label>
        {labelAction}
      </div>

      {/* `relative` anchors both the ring and the adornment. */}
      <motion.div
        className="relative"
        animate={{ y: focused ? -1 : 0 }}
        transition={springy}
      >
        {/* The animated focus ring. It lives behind the input, grows from
            slightly small, and fades out again on blur. */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-lg ring-2 ring-brand/25"
          initial={false}
          animate={{
            opacity: focused ? 1 : 0,
            scale: focused ? 1 : 0.985,
          }}
          transition={springy}
        />

        <input
          id={id}
          type={type}
          value={value}
          // The caller gets the text straight away and never has to dig
          // through the event object.
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled}
          // No focus:ring here — the animated span above is the focus
          // indicator. The border colour still changes, which keeps the
          // field legible if the ring is ever not painted.
          //
          // The disabled colours are dimmed rather than greyed out: the text
          // someone just typed should still be readable while it is being
          // sent, otherwise the form looks like it has thrown their answers
          // away.
          className={
            "relative w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-brand transition-colors outline-none placeholder:text-brand/40 disabled:cursor-not-allowed disabled:bg-brand-ghost disabled:text-brand/60 " +
            (focused ? "border-brand" : "border-brand-lavender") +
            (adornment ? " pr-11" : "")
          }
        />

        {adornment && (
          <div className="absolute inset-y-0 right-3 flex items-center">
            {adornment}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
