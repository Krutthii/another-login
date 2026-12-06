// ============================================================================
// OffersPanel.tsx — the animated brand panel on the left of every auth page.
//
// This is a beauty, skincare and cosmetics storefront, so the panel sells the
// shop: what is on offer right now, the code to use, and what the catalogue
// covers. It has no form logic in it at all, and it is hidden on small
// screens (see AuthLayout.tsx) where the space belongs to the form.
//
// Four kinds of movement happen here:
//   1. Background blobs that drift around forever (pure CSS).
//   2. An offer countdown that really ticks (React, below).
//   3. A strip of categories sliding past (pure CSS).
//   4. Numbers that count up once when the page opens (React, below).
//
// A note on colour: the palette is deliberately pale, so Royal Plum is the
// only colour in it dark enough to carry text. Everything written on the
// lavender is plum; white type appears only inside the plum offer card.
// ============================================================================

import { useEffect, useState } from "react";

// --- How long the sale has left --------------------------------------------
// Milliseconds between now and midnight tonight.
function msUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}

// Two digits, always: 7 -> "07". padStart pads the front of a string.
function pad(value: number) {
  return String(value).padStart(2, "0");
}

function useCountdown() {
  // Starts as null rather than reading the clock here. Reading it during the
  // first render would make this component's output depend on the time it
  // happened to be drawn, which React asks you not to do. The effect below
  // fills it in immediately after mount instead.
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    function tick() {
      setRemaining(msUntilMidnight());
    }

    tick(); // once straight away, so nothing is blank for a whole second
    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, []);

  // Before the first tick there is nothing to show yet.
  if (remaining === null) return null;

  const total = Math.max(0, remaining);

  return {
    hours: pad(Math.floor(total / 3_600_000)),
    minutes: pad(Math.floor(total / 60_000) % 60),
    seconds: pad(Math.floor(total / 1000) % 60),
  };
}

// --- A number that counts up to its target ---------------------------------
// A "hook" is just a function that uses React's own hooks inside it. Pulling
// this out means all three figures share one piece of logic instead of three
// near-identical copies.
function useCountUp(target: number, durationMs = 1600) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    // `requestAnimationFrame` asks the browser to call us right before it next
    // paints — about 60 times a second, and never while the tab is hidden.
    // That makes it smoother and cheaper than setInterval for animation.
    let frame = 0;
    const start = performance.now();

    function tick(now: number) {
      // How far through the animation we are, as 0 -> 1.
      const progress = Math.min((now - start) / durationMs, 1);

      // Ease-out: fast at first, slowing as it lands. Without this the number
      // stops dead and feels mechanical.
      const eased = 1 - Math.pow(1 - progress, 3);

      setValue(target * eased);

      // Keep going until we reach 1, then stop asking for frames.
      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);

    // React runs this cleanup if the component disappears mid-animation, so
    // we never try to update something that is no longer on screen.
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

// The three figures shown along the bottom of the panel.
type Stat = {
  label: string;
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
};

const stats: Stat[] = [
  { label: "Beauty brands", target: 2500, suffix: "+" },
  { label: "Products", target: 1.2, suffix: "L+" },
  { label: "Average rating", target: 4.8, suffix: "★" },
];

// The word that swaps inside the headline.
const rotatingWords = ["glow", "shade", "scent", "ritual"];

// The strip that slides past under the offer.
const categories = [
  "Makeup",
  "Skincare",
  "Haircare",
  "Fragrance",
  "Bath & Body",
  "Luxe",
  "Wellness",
];

// --- One stat, with its own counter ----------------------------------------
function StatValue({ stat, delayMs }: { stat: Stat; delayMs: number }) {
  const value = useCountUp(stat.target);

  // toLocaleString adds the separators for us (2,500 rather than 2500).
  const shown = value.toLocaleString("en-IN", {
    minimumFractionDigits: stat.decimals ?? (stat.target % 1 === 0 ? 0 : 1),
    maximumFractionDigits: stat.decimals ?? (stat.target % 1 === 0 ? 0 : 1),
  });

  return (
    <div
      className="animate-fade-up"
      // Inline style is the right tool here: the delay is a number that
      // differs per item, so there is no fixed Tailwind class for it.
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <p className="text-2xl font-bold tracking-tight text-brand tabular-nums">
        {stat.prefix}
        {shown}
        {stat.suffix}
      </p>
      <p className="mt-0.5 text-xs font-medium text-brand/60">{stat.label}</p>
    </div>
  );
}

// --- One slot of the countdown clock ---------------------------------------
function TimeBox({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="rounded-lg bg-white/15 px-2.5 py-1.5 text-xl font-bold text-white tabular-nums">
        {value}
      </div>
      <p className="mt-1 text-[10px] font-medium tracking-wider text-white/60 uppercase">
        {label}
      </p>
    </div>
  );
}

export default function OffersPanel() {
  // Which word of `rotatingWords` is currently showing.
  const [wordIndex, setWordIndex] = useState(0);
  const countdown = useCountdown();

  useEffect(() => {
    // Every 2.4 seconds move to the next word. The `%` wraps back round to 0
    // after the last one, so it loops forever.
    const timer = setInterval(() => {
      setWordIndex((current) => (current + 1) % rotatingWords.length);
    }, 2400);

    // Stop the timer if this panel is ever removed from the page.
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      // `relative` lets the blobs below sit behind this box's contents, and
      // `overflow-hidden` clips them at the panel edge as they drift.
      className="relative hidden overflow-hidden bg-linear-to-br from-brand-mist via-brand-lavender to-brand-lilac lg:flex lg:w-1/2 lg:flex-col lg:justify-between"
      // Purely decorative for anyone using a screen reader: the real content
      // (the form) is what gets announced instead.
      aria-hidden="true"
    >
      {/* --- Background: drifting colour blobs --- */}
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-drift absolute -top-24 -left-20 h-96 w-96 rounded-full bg-white/60 blur-3xl" />
        <div
          className="animate-drift absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-brand/15 blur-3xl"
          style={{ animationDelay: "-7s" }}
        />
        <div
          className="animate-drift absolute -bottom-28 left-1/4 h-80 w-80 rounded-full bg-brand-mist/80 blur-3xl"
          style={{ animationDelay: "-14s" }}
        />
      </div>

      {/* A faint grid, so the flat colour has some texture under the blobs.
          Plum lines at 6% read as a soft weave rather than graph paper. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #514354 1px, transparent 1px), linear-gradient(to bottom, #514354 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* --- Top: the wordmark --- */}
      <div className="animate-fade-up relative z-10 flex items-end gap-4 px-12 pt-12">
        {/* `relative` here anchors the halo to the wordmark. */}
        <div className="relative">
          {/* A blurred white oval breathing behind the letters, so the mark
              lifts off the lavender instead of sitting flat on it. */}
          <span className="animate-glow absolute -inset-x-6 -inset-y-4 rounded-full bg-white/70 blur-xl" />

          {/* The artwork is a wide wordmark, so its height is fixed and the
              width follows. object-contain shows the whole word; the usual
              object-cover would slice the ends off it. */}
          <img
            src="/logo-wordmark.png"
            alt=""
            className="animate-float relative h-9 w-auto object-contain"
          />
        </div>

        <p className="pb-0.5 text-xs font-semibold tracking-[0.18em] text-brand/70 uppercase">
          Beauty · Skincare
        </p>
      </div>

      {/* --- Middle: the pitch and the offer --- */}
      {/* flex-1 lets this block take the space the header and the stats row
          do not want, and justify-center puts it in the middle of that space
          rather than leaving a dead band above the stats. */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-12">
        <h2
          className="animate-fade-up max-w-md text-4xl leading-tight font-bold text-brand xl:text-5xl"
          style={{ animationDelay: "120ms" }}
        >
          {/* Two deliberate lines. Left to wrap on its own the headline would
              re-break every time the word changed length, and the second line
              would visibly jump about. */}
          <span className="block">
            Your{" "}
            {/* The swapping word stays solid plum and gets a highlight behind
                it instead. Tinting the letters themselves was the obvious
                move, but every other palette colour is lighter than the
                panel, so the word would fade out as the tint crossed it. */}
            <span className="relative inline-block">
              {/* A marker stroke under the word, sized in `em` so it tracks
                  the font size at every breakpoint. Boxing the whole word
                  instead just looked like stray selected text. */}
              <span className="animate-glow absolute inset-x-[-0.12em] bottom-[0.06em] h-[0.32em] rounded-full bg-white/80" />

              {/* `key` changes with the word, which makes React treat this as
                  a brand new element — and so replay the fade on each swap. */}
              {/* The comma rides along inside the highlight. Left outside it
                  landed on the end of the stroke and read as a smudge. */}
              <span
                key={rotatingWords[wordIndex]}
                className="animate-fade-up relative"
                style={{ animationDuration: "0.5s" }}
              >
                {rotatingWords[wordIndex]},
              </span>
            </span>
          </span>
          <span className="block">delivered.</span>
        </h2>

        <p
          className="animate-fade-up mt-4 max-w-md text-base leading-relaxed text-brand/70"
          style={{ animationDelay: "220ms" }}
        >
          Makeup, skincare and fragrance from the brands you already love —
          plus the ones you are about to.
        </p>

        {/* --- The offer card --- */}
        {/* Plum on lavender, so it is the one thing on this panel that really
            shouts. It is also the only place white type is readable. */}
        <div
          className="animate-fade-up relative mt-8 max-w-md overflow-hidden rounded-2xl bg-brand p-6 shadow-xl shadow-brand/25"
          style={{ animationDelay: "320ms" }}
        >
          {/* A soft highlight drifting inside the card. */}
          <div className="animate-drift pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-white/60 uppercase">
                Lavender Days
              </p>
              <p className="mt-1 text-3xl leading-none font-bold text-white">
                Up to 50% off
              </p>
              <p className="mt-2 text-sm text-white/70">
                Across skincare, makeup &amp; fragrance
              </p>
            </div>

            {/* The live-sale dot: a ring pulsing under a solid centre. */}
            <span className="relative mt-1 flex h-2.5 w-2.5 shrink-0">
              <span className="animate-glow absolute inline-flex h-full w-full rounded-full bg-white/80" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
            </span>
          </div>

          {/* --- The countdown --- */}
          <div className="relative mt-5 flex items-end gap-2">
            {countdown === null ? (
              // One frame before the first tick. Dashes keep the card from
              // jumping about as the real digits arrive.
              <>
                <TimeBox value="--" label="Hrs" />
                <span className="pb-5 text-lg font-bold text-white/40">:</span>
                <TimeBox value="--" label="Min" />
                <span className="pb-5 text-lg font-bold text-white/40">:</span>
                <TimeBox value="--" label="Sec" />
              </>
            ) : (
              <>
                <TimeBox value={countdown.hours} label="Hrs" />
                <span className="pb-5 text-lg font-bold text-white/40">:</span>
                <TimeBox value={countdown.minutes} label="Min" />
                <span className="pb-5 text-lg font-bold text-white/40">:</span>
                <TimeBox value={countdown.seconds} label="Sec" />
              </>
            )}

            <p className="pb-5 pl-2 text-xs font-medium text-white/60">
              Ends at midnight
            </p>
          </div>

          {/* --- The coupon --- */}
          {/* The dashed rule and the notch are what make a rectangle read as
              a voucher rather than just another box. */}
          <div className="relative mt-5 flex items-center justify-between gap-3 rounded-xl border border-dashed border-white/35 bg-white/10 px-4 py-3">
            <p className="text-sm text-white/85">
              Flat <strong className="font-semibold text-white">₹500 off</strong>{" "}
              above ₹2,999
            </p>
            <span className="rounded-md bg-white px-2.5 py-1 text-xs font-bold tracking-wider text-brand">
              LAVENDER500
            </span>
          </div>
        </div>

        {/* --- The category strip --- */}
        {/* The list is written out twice and the row slides exactly half its
            own width, so the moment it would run out it is already back where
            it started and the loop is invisible. */}
        <div
          className="animate-fade-up relative mt-6 max-w-md overflow-hidden"
          style={{ animationDelay: "420ms" }}
        >
          <div className="animate-marquee flex w-max gap-2.5">
            {[...categories, ...categories].map((category, index) => (
              <span
                key={index}
                className="rounded-full border border-brand/15 bg-white/55 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-brand/80"
              >
                {category}
              </span>
            ))}
          </div>

          {/* Fades at both ends, so pills slip in and out instead of being
              chopped off at the edge. */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-linear-to-r from-brand-lavender to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-brand-lavender to-transparent" />
        </div>
      </div>

      {/* --- Bottom: the counters --- */}
      {/* Everything above this adds up to roughly 780px, so on a short laptop
          screen (1366x768 is still common) this row would be clipped by the
          panel's overflow-hidden. The arbitrary variant below keeps it for
          tall windows and drops it for short ones, which is tidier than
          letting it be half cut off. */}
      <div className="relative z-10 mt-10 hidden border-t border-brand/15 px-12 py-8 [@media(min-height:840px)]:block">
        <div className="grid grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <StatValue
              key={stat.label}
              stat={stat}
              delayMs={500 + index * 120}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
