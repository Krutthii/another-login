// ============================================================================
// Spinner.tsx — the little ring that means "working on it".
//
// It is a circle with most of its outline erased, spun by Tailwind's
// `animate-spin`. CSS rather than Motion on purpose: this is a loop that
// never needs to be interrupted, synchronised or interpolated, which is the
// one case where plain CSS is both lighter and simpler.
//
// `motion-reduce:animate-none` is the accessibility half. Someone who has
// asked their system for less movement gets a still ring, and the words next
// to it ("Signing in…") carry the meaning instead. That matters: a spinner
// is the only thing on screen saying the app has not frozen.
//
// aria-hidden because it is decoration — whatever is beside it says what is
// happening, and a screen reader announcing "image" here adds nothing.
// ============================================================================

type SpinnerProps = {
  // Tailwind size classes, so a caller can make it match the text beside it.
  className?: string;
};

export default function Spinner({ className = "h-4 w-4" }: SpinnerProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={"animate-spin motion-reduce:animate-none " + className}
    >
      {/* The faint full ring underneath. */}
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        className="opacity-25"
      />

      {/* A quarter of a ring on top. This is the part you actually see
          travelling round. */}
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
