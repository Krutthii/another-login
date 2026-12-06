// ============================================================================
// Logo.tsx — the standalone brand mark, used by the Dashboard.
//
// The auth pages draw their own mark inside AuthLayout/OffersPanel; this keeps
// the signed-in side of the app from repeating the same markup.
//
// The file itself lives in `public/logo-wordmark.png`: the supplied artwork
// cropped to its letters and keyed to a transparent background, so it drops
// onto any surface. Anything in `public/` is copied to the site as-is, which
// is why the address is just "/logo-wordmark.png".
// ============================================================================

type LogoProps = {
  // Optional extra Tailwind classes, so a page can nudge the spacing.
  // The "?" means the caller may leave it out.
  className?: string;
};

export default function Logo({ className = "" }: LogoProps) {
  return (
    <div className={"flex justify-center " + className}>
      <img
        src="/logo-wordmark.png"
        // alt is read aloud by screen readers and shown if the image fails.
        alt="Nykaa"
        // h-9 w-auto     -> fixed height, width follows the artwork
        // object-contain -> show the whole word; cover would crop the ends
        className="h-9 w-auto object-contain"
      />
    </div>
  );
}
