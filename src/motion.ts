// ============================================================================
// motion.ts — every animation value the app uses, in one file.
//
// Nothing here renders anything. It is a set of plain objects that Motion
// understands, exported so the pages can share them. Keeping them together is
// what stops an app from drifting into forty slightly different fade-ins:
// change a duration here and every screen follows.
//
// Two ideas do most of the work:
//
//   TRANSITION — *how* a value travels: how long, what easing.
//   VARIANTS   — *named states* ("hidden", "visible") a component can be in.
//                A parent can tell all its children to switch state at once,
//                which is how the staggered form entrance below works.
// ============================================================================

import type { Transition, Variants } from "motion/react";

// --- The house curves -------------------------------------------------------

// The standard entrance curve. This is an "ease-out": it starts fast and
// settles gently, which is what makes an element feel like it is arriving
// rather than being thrown.
export const ease: Transition = {
  duration: 0.5,
  ease: [0.16, 1, 0.3, 1],
};

// A shorter version for small things like an error box appearing.
export const easeQuick: Transition = {
  duration: 0.28,
  ease: [0.16, 1, 0.3, 1],
};

// A spring for anything the user is directly poking. Springs are physics, not
// a fixed duration, so an interrupted one carries its momentum into the next
// move instead of snapping — exactly what a button being hovered, unhovered
// and re-hovered needs.
export const springy: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 28,
  mass: 0.6,
};

// --- Page transitions -------------------------------------------------------

// Used by the route switch in App.tsx. The outgoing page lifts away and the
// incoming one rises into place, so moving between Login and Signup reads as
// travel rather than a cut.
//
// `distance` is a parameter rather than a constant because a 24px slide that
// looks composed on a desktop is a lurch on a phone, where the element is a
// much larger share of the screen. useAuthMotion.ts picks the value.
export function makePageVariants(distance: number): Variants {
  return {
    hidden: { opacity: 0, y: distance },
    visible: {
      opacity: 1,
      y: 0,
      // This is both the page's own animation and the conductor for
      // everything inside it: the heading, the fields and the button each
      // take their turn, a beat after the page itself starts moving.
      transition: { ...ease, delayChildren: 0.08, staggerChildren: 0.07 },
    },
    exit: { opacity: 0, y: -distance * 0.6, transition: easeQuick },
  };
}

// --- Staggered entrances ----------------------------------------------------

// Put `containerVariants` on a wrapper and the item variants on each child,
// and the children arrive one after another instead of all at once. The
// parent animates nothing itself; `staggerChildren` is the whole point of it.
//
// Children inherit their parent's state automatically, so a child only needs
// `variants={...}` — no `animate` prop, and no delay arithmetic per item.
export const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

export function makeItemVariants(distance: number): Variants {
  return {
    hidden: { opacity: 0, y: distance },
    visible: { opacity: 1, y: 0, transition: ease },
  };
}

// --- Interaction presets ----------------------------------------------------

// Spread onto a <motion.button>. Collecting it here means the submit button on
// four different pages cannot drift apart.
//
//   whileHover / whileTap are Motion's built-in gesture states. They need no
//   event handlers and no state of our own, and they clean themselves up if
//   the pointer leaves mid-animation.
export const buttonMotion = {
  whileHover: { scale: 1.015, y: -2 },
  whileTap: { scale: 0.985, y: 0 },
  transition: springy,
} as const;

// The same idea for a text link, where a lift would look silly.
export const linkMotion = {
  whileHover: { x: 2 },
  whileTap: { x: 0 },
  transition: springy,
} as const;

// --- Error box --------------------------------------------------------------

// `height: auto` is animatable in Motion (it measures the element for you), so
// the form below an error box slides down to make room instead of jumping.
export const errorVariants: Variants = {
  hidden: { opacity: 0, height: 0, marginBottom: 0 },
  visible: {
    opacity: 1,
    height: "auto",
    marginBottom: 20,
    transition: easeQuick,
  },
  exit: { opacity: 0, height: 0, marginBottom: 0, transition: easeQuick },
};
