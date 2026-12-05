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
import { changePassword } from "../auth";

const inputClasses =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

const labelClasses = "mb-1 block text-sm font-medium text-slate-700";

export default function ResetPassword() {
  const navigate = useNavigate();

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

    if (password.length < 8) {
      setError("Your password must be at least 8 characters long.");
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

  // If someone opens this page directly there is no email to work with.
  if (email === "") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
        <div className="w-full max-w-sm rounded-xl bg-white p-8 text-center shadow-md">
          <h1 className="text-2xl font-bold text-slate-900">Link not valid</h1>
          <p className="mt-2 text-sm text-slate-600">
            This reset link is missing its email address.
          </p>
          <Link
            to="/forgot-password"
            className="mt-6 inline-block text-sm font-semibold text-indigo-600 hover:underline"
          >
            Request a new link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">New password</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">
          Choose a new password for <strong>{email}</strong>.
        </p>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="password" className={labelClasses}>
              New password
            </label>
            <input
              id="password"
              type="password"
              className={inputClasses}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className={labelClasses}>
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={inputClasses}
              placeholder="Type it again"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save new password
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
