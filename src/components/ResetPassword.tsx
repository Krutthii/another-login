// ============================================================================
// ResetPassword.tsx — step 2 of resetting a password.
//
// The forgot-password page sent us here with the email in the address bar:
//   /reset-password?email=you@example.com
//
// WARNING, this is a practice project: trusting an email from the address bar
// would let anyone reset anyone else's password. A real app puts a long random
// secret in that link, emails it, and the SERVER checks it.
// ============================================================================

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "motion/react";
import { changePassword, validatePassword } from "../auth";
import { useAuthMotion } from "../useAuthMotion";
import { buttonMotion } from "../motion";
import AuthScreen from "./AuthScreen";
import Field from "./Field";
import FormError from "./FormError";
import PasswordRules from "./PasswordRules";
import SubmitButton from "./SubmitButton";

// react-router's Link rendered as a Motion component, so it can take the
// same hover and tap gestures as a real button. motion.create() is how you
// wrap any component that forwards a ref.
const MotionLink = motion.create(Link);

export default function ResetPassword() {
  const navigate = useNavigate();
  const variants = useAuthMotion();

  // `useSearchParams` reads the part of the address after the "?".
  // For /reset-password?email=ada@x.com this gives us "ada@x.com".
  const [searchParams] = useSearchParams();

  // `.get()` returns null when the bit is missing, so we fall back to "".
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    setError("");

    // The same four rules as signing up; see validatePassword in auth.ts.
    const weak = validatePassword(password);
    if (weak !== "") {
      setError(weak);
      return;
    }

    if (password !== confirmPassword) {
      setError("The two passwords do not match.");
      return;
    }

    const message = changePassword(email, password);

    if (message !== "") {
      setError(message);
      return;
    }

    // Send them to the login page to try the new password.
    navigate("/login");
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

  // If someone opens this page directly there is no email to work with.
  if (email === "") {
    return (
      <AuthScreen
        title="Link not valid"
        subtitle="This reset link is missing its email address."
        footer={backToSignIn}
      >
        <MotionLink
          to="/forgot-password"
          {...buttonMotion}
          className="inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-brand-white shadow-md shadow-brand/25 transition-colors hover:bg-brand-deep"
        >
          Request a new link
        </MotionLink>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="New password"
      subtitle={"Choose a new password for " + email + "."}
      footer={backToSignIn}
    >
      <motion.form
        onSubmit={handleSubmit}
        noValidate
        variants={variants.container}
      >
        <FormError message={error} />

        <Field
          id="password"
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Create a password"
          autoComplete="new-password"
          autoFocus
          variants={variants.item}
        />

        <Field
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Type it again"
          autoComplete="new-password"
          variants={variants.item}
        />

        <PasswordRules password={password} />

        <SubmitButton variants={variants.item}>Save new password</SubmitButton>
      </motion.form>
    </AuthScreen>
  );
}
