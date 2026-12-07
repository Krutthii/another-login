// ============================================================================
// Signup.tsx — the create-account page.
//
// Same shape as Login.tsx, just with more boxes to fill in and more checks.
// Because the boxes are <Field> components, adding one costs a few lines and
// it joins the staggered entrance automatically.
// ============================================================================

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { isValidEmail, signUp, validatePassword } from "../auth";
import { useAuthMotion } from "../useAuthMotion";
import AuthScreen from "./AuthScreen";
import Field from "./Field";
import FormError from "./FormError";
import PasswordRules from "./PasswordRules";
import SubmitButton from "./SubmitButton";

export default function Signup() {
  const navigate = useNavigate();
  const variants = useAuthMotion();

  // One piece of state per box on the form.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    setError("");

    // Check things one at a time and stop at the first problem.
    if (name === "" || email === "" || password === "") {
      setError("Please fill in every field.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("That does not look like a valid email address.");
      return;
    }

    // One call covers all four rules, and names only the ones still
    // missing. The same list drives the checklist under the boxes.
    const weak = validatePassword(password);
    if (weak !== "") {
      setError(weak);
      return;
    }

    if (password !== confirmPassword) {
      setError("The two passwords do not match.");
      return;
    }

    // signUp returns "" when the account was created.
    const message = signUp(name, email, password);

    if (message !== "") {
      setError(message);
      return;
    }

    navigate("/dashboard");
  }

  return (
    <AuthScreen
      title="Create an account"
      subtitle="Join for member-only offers, early sale access and free delivery."
      footer={
        <p className="text-center text-sm text-brand/70">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <motion.form
        onSubmit={handleSubmit}
        noValidate
        variants={variants.container}
      >
        <FormError message={error} />

        <Field
          id="name"
          label="Full name"
          value={name}
          onChange={setName}
          placeholder="Your full name"
          autoComplete="name"
          autoFocus
          variants={variants.item}
        />

        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
          variants={variants.item}
        />

        {/* The two password boxes sit side by side once there is room for
            them, and stack on a narrow screen. They still arrive one after
            the other, because the stagger follows document order rather than
            wherever the grid happens to place them. */}
        <div className="grid gap-x-5 sm:grid-cols-2">
          <Field
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Create a password"
            autoComplete="new-password"
            variants={variants.item}
          />

          <Field
            id="confirmPassword"
            label="Confirm password"
            type="password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Type it again"
            autoComplete="new-password"
            variants={variants.item}
          />
        </div>

        {/* Ticks the rules off as they are met, and gets out of the way
            once they all are. */}
        <PasswordRules password={password} />

        <SubmitButton variants={variants.item}>Create account</SubmitButton>
      </motion.form>
    </AuthScreen>
  );
}
