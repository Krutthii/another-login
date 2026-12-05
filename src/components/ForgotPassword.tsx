// ============================================================================
// ForgotPassword.tsx — step 1 of resetting a password.
//
// In a real app this page would ask the server to EMAIL the user a secret
// link. We have no email server, so after you type your address we just show
// the link on screen and you click it yourself.
// ============================================================================

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { isValidEmail } from "../auth";

const inputClasses =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

const labelClasses = "mb-1 block text-sm font-medium text-slate-700";

export default function ForgotPassword() {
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

  // --- Screen 2: shown after the form is sent -------------------------------
  // An early `return` like this is a normal way to swap between two layouts.
  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
          <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
          <p className="mt-2 text-sm text-slate-600">
            If an account exists for <strong>{email}</strong>, we have sent it a
            link to choose a new password.
          </p>

          <div className="mt-6 rounded-lg border border-dashed border-slate-300 p-4">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Practice project
            </p>
            <p className="mt-1 text-sm text-slate-600">
              There is no email server here, so click the link yourself:
            </p>

            {/* The email is passed along in the address bar, after the "?".
                That is called a query string, and the reset page reads it. */}
            <Link
              to={"/reset-password?email=" + encodeURIComponent(email)}
              className="mt-2 inline-block text-sm font-semibold text-indigo-600 hover:underline"
            >
              Open the reset page
            </Link>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            <Link to="/login" className="text-indigo-600 hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // --- Screen 1: the form ---------------------------------------------------
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">Forgot password</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">
          Enter your email and we will send you a reset link.
        </p>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="email" className={labelClasses}>
              Email
            </label>
            <input
              id="email"
              type="email"
              className={inputClasses}
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Send reset link
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          <Link to="/login" className="text-indigo-600 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
