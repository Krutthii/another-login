// ============================================================================
// Login.tsx — the sign-in page.
//
// Read this file top to bottom. Every other page in this project follows the
// exact same shape, so once this one makes sense the rest will too.
// ============================================================================

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signIn } from "../auth";

// Tailwind works by putting lots of tiny classes on an element. That makes
// long strings, so we store the repeated ones in a normal variable.
//
//   w-full           -> width: 100%
//   rounded-lg       -> rounded corners
//   border           -> a 1px border
//   border-slate-300 -> grey border colour
//   px-3 py-2        -> padding: 3 units left/right, 2 units up/down
//   focus:...        -> only applies while the box is selected
const inputClasses =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

const labelClasses = "mb-1 block text-sm font-medium text-slate-700";

export default function Login() {
  // `useNavigate` gives us a function that moves the user to another page.
  const navigate = useNavigate();

  // --- State ---------------------------------------------------------------
  // `useState` creates a value React watches. When you change it with the
  // setter (the second item), React re-draws this component with the new value.
  //
  //   const [thing, setThing] = useState(startingValue)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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
    if (email === "" || password === "") {
      setError("Please fill in both fields.");
      return; // `return` stops the function here.
    }

    // signIn gives back "" when it worked, or an error message when it did not.
    const message = signIn(email, password);

    if (message !== "") {
      setError(message);
      return;
    }

    // Success: send the user to the dashboard.
    navigate("/dashboard");
  }

  // --- What gets drawn on screen -------------------------------------------
  // This is JSX: HTML-like code inside JavaScript. Anything inside { } is
  // real JavaScript, so `{error}` prints the value of the error variable.
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">
          Welcome back. Please enter your details.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Show the red error box ONLY when there is an error.
              `condition && <thing/>` means "draw thing if condition is true". */}
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* --- Email box --- */}
          <div className="mb-4">
            {/* htmlFor must match the input's id. Clicking the label then
                focuses the box, and screen readers can announce it. */}
            <label htmlFor="email" className={labelClasses}>
              Email
            </label>
            <input
              id="email"
              type="email"
              className={inputClasses}
              placeholder="you@example.com"
              // `value` makes React the single source of truth for this box.
              value={email}
              // Every keystroke fires this and saves the new text into state.
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          {/* --- Password box --- */}
          <div className="mb-4">
            <label htmlFor="password" className={labelClasses}>
              Password
            </label>
            <input
              id="password"
              // Swapping the type between "password" and "text" is all the
              // show/hide checkbox does.
              type={showPassword ? "text" : "password"}
              className={inputClasses}
              placeholder="Your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
              />
              Show password
            </label>
          </div>

          {/* type="submit" is what makes this button run handleSubmit. */}
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Sign in
          </button>
        </form>

        {/* `Link` is react-router's version of <a>. It swaps the page without
            reloading the whole site, which keeps the app fast. */}
        <p className="mt-4 text-center text-sm text-slate-600">
          <Link to="/forgot-password" className="text-indigo-600 hover:underline">
            Forgot your password?
          </Link>
        </p>

        <p className="mt-2 text-center text-sm text-slate-600">
          Do not have an account?{" "}
          <Link to="/signup" className="font-semibold text-indigo-600 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
