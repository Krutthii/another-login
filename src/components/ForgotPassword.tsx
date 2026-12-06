// ============================================================================
// ForgotPassword.tsx — step 1 of resetting a password.
//
// In a real app this page would ask the server to EMAIL the user a secret
// link. We have no email server, so after you type your address we just show
// the link on screen and you click it yourself.
//
// This page has two screens rather than two routes, so the switch between
// them is handled by <AnimatePresence> here rather than by the route
// transition in App.tsx.
// ============================================================================

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { isValidEmail } from "../auth";
import { useAuthMotion } from "../useAuthMotion";
import { ease } from "../motion";
import AuthScreen from "./AuthScreen";
import Field from "./Field";
import FormError from "./FormError";
import SubmitButton from "./SubmitButton";

export default function ForgotPassword() {
  const variants = useAuthMotion();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  // `submitted` remembers whether the form has been sent. We use it to decide
  // which of the two screens below to draw.
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Notice we do NOT check whether the account exists. If we told a stranger
    // "no such account", they could use this form to find out who is
    // registered here. Real sites always say "if that address exists...".
    setSubmitted(true);
  }

  const backToSignIn = (
    <p className="text-center text-sm text-brand/70">
      <Link
        to="/login"
        className="font-medium text-brand underline-offset-4 hover:underline"
      >
        Back to sign in
      </Link>
    </p>
  );

  return (
    <AuthScreen
      // Both screens share the frame; only the heading and the body swap.
      title={submitted ? "Check your email" : "Forgot password"}
      subtitle={
        submitted
          ? undefined
          : "Enter the email you sign in with and we will send you a reset link."
      }
      footer={backToSignIn}
    >
      {/* mode="wait" lets the form finish leaving before the confirmation
          arrives, so the two never overlap in the same space. */}
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            // The key is what makes these two count as different children.
            key="sent"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={ease}
          >
            <p className="text-sm leading-relaxed text-brand/70">
              If an account exists for{" "}
              <strong className="text-brand">{email}</strong>, we have sent it a
              link to choose a new password.
            </p>

            <div className="mt-6 rounded-xl border border-dashed border-brand/40 bg-brand/5 p-4">
              <p className="text-xs font-semibold tracking-wide text-brand uppercase">
                Practice project
              </p>
              <p className="mt-1 text-sm text-brand/70">
                There is no email server here, so click the link yourself:
              </p>

              {/* The email is passed along in the address bar, after the "?".
                  That is called a query string, and the reset page reads it. */}
              <Link
                to={"/reset-password?email=" + encodeURIComponent(email)}
                className="mt-2 inline-block text-sm font-semibold text-brand underline-offset-4 hover:underline"
              >
                Open the reset page
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            noValidate
            variants={variants.container}
            exit={{ opacity: 0, y: -10 }}
          >
            <FormError message={error} />

            <Field
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
              variants={variants.item}
            />

            <SubmitButton variants={variants.item}>
              Send reset link
            </SubmitButton>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthScreen>
  );
}
