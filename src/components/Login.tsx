// ============================================================================
// Login.tsx — the sign-in page.
//
// Read this file top to bottom. Every other page in this project follows the
// exact same shape, so once this one makes sense the rest will too.
//
// Notice how little is left here: the column frame is AuthScreen, the
// boxes are Field, the button is SubmitButton and the red box is FormError.
// What remains is the part that is actually specific to signing in.
// ============================================================================

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { isValidEmail, signIn } from "../auth";
import { useAuthMotion } from "../useAuthMotion";
import AuthScreen from "./AuthScreen";
import Field from "./Field";
import FormError from "./FormError";
import PasswordToggle from "./PasswordToggle";
import SubmitButton from "./SubmitButton";

export default function Login() {
  // `useNavigate` gives us a function that moves the user to another page.
  const navigate = useNavigate();

  // The shared entrance variants. See useAuthMotion.ts.
  const variants = useAuthMotion();

  // --- State ---------------------------------------------------------------
  // `useState` creates a value React watches. When you change it with the
  // setter (the second item), React re-draws this component with the new value.
  //
  //   const [thing, setThing] = useState(startingValue)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Whether the password is currently readable. The eye button flips it.
  const [showPassword, setShowPassword] = useState(false);

  // --- What happens when the form is submitted -----------------------------
  // `SyntheticEvent` is React's wrapper around the browser's event object.
  function handleSubmit(event: SyntheticEvent) {
    // By default a form reloads the whole page when submitted. We do not want
    // that in a React app, so we stop it.
    event.preventDefault();

    // Clear any error left over from the last attempt.
    setError("");

    // Check the boxes are filled in before bothering the "server".
    if (email.trim() === "" || password === "") {
      setError("Please fill in both fields.");
      return; // `return` stops the function here.
    }

    // Catch an obviously malformed address here, so the user gets a precise
    // hint instead of the deliberately vague "incorrect email or password".
    if (!isValidEmail(email)) {
      setError("That does not look like a valid email address.");
      return;
    }

    // signIn gives back "" when it worked, or an error message when it did not.
    const message = signIn(email, password);

    if (message !== "") {
      setError(message);
      return;
    }

    // Success: send the user to the dashboard.
    // `replace` keeps the login page out of the back-button history, so
    // pressing Back from the dashboard does not land on a stale form.
    navigate("/dashboard", { replace: true });
  }

  // --- What gets drawn on screen -------------------------------------------
  // This is JSX: HTML-like code inside JavaScript. Anything inside { } is
  // real JavaScript, so `{error}` prints the value of the error variable.
  return (
    <AuthScreen
      title="Sign in"
      subtitle="Welcome back. Sign in for your wishlist, orders and member offers."
      footer={
        // `Link` is react-router's version of <a>. It swaps the page without
        // reloading the whole site, which is exactly what gives
        // AnimatePresence in App.tsx the chance to animate between the two.
        <p className="text-center text-sm text-brand/70">
          Do not have an account?{" "}
          <Link
            to="/signup"
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Create one
          </Link>
        </p>
      }
    >
      {/* A motion.form rather than a plain one, so the fields inside inherit
          the entrance state and arrive in sequence.

          noValidate turns off the browser's own pop-up bubbles so that our
          error box is the only thing that reports problems. */}
      <motion.form
        onSubmit={handleSubmit}
        noValidate
        variants={variants.container}
      >
        {/* Appears and disappears with its own animation; see FormError.tsx. */}
        <FormError message={error} />

        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          // Lets the browser and password managers offer the saved address.
          autoComplete="off" //email
          autoFocus
          variants={variants.item}

        />

        <Field
          id="password"
          label="Password"
          // Swapping the type between "password" and "text" is all the
          // show/hide button does.
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={setPassword}
          placeholder="Your password"
          autoComplete="new-password" //current
          variants={variants.item}
          labelAction={
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          }
          adornment={
            <PasswordToggle
              shown={showPassword}
              onToggle={() => setShowPassword(!showPassword)}
            />
          }
        />

        <SubmitButton variants={variants.item}>Sign in</SubmitButton>
      </motion.form>
    </AuthScreen>
    
  );
}
