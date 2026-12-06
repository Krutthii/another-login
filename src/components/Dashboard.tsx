// ============================================================================
// Dashboard.tsx — the page you land on after signing in.
//
// This is the only page that is "protected": it checks for a signed-in user
// first, and sends anyone else back to the login page.
// ============================================================================

import { Navigate, useNavigate } from "react-router-dom";
import { getLoggedInUser, signOut } from "../auth";
import Logo from "./Logo";

export default function Dashboard() {
  const navigate = useNavigate();

  // Ask our fake backend who is signed in right now.
  // This runs every time the page is drawn, so it is always up to date.
  const user = getLoggedInUser();

  // --- The guard -----------------------------------------------------------
  // Nobody signed in? Draw <Navigate> instead of the dashboard. React Router
  // sees it and immediately changes the address to /login.
  // `replace` means "do not add this hop to the back-button history", so the
  // back button does not bounce the visitor straight back here.
  //
  // Careful: this only hides the page. It is NOT security. Anyone can edit
  // localStorage in their browser. Real protection has to live on a server.
  if (user === null) {
    return <Navigate to="/login" replace />;
  }

  // Past this line TypeScript knows `user` is a real user, not null, so we
  // can write user.name without any extra checks.

  function handleSignOut() {
    signOut();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-brand-mist via-brand-ghost to-brand-lavender/60 p-4">
      <div className="mx-auto mt-16 max-w-md rounded-2xl border border-brand-lavender/60 bg-brand-white p-8 shadow-xl shadow-brand/10">
        <Logo className="mb-6" />

        <h1 className="text-center text-2xl font-bold text-brand">Hello, {user.name}</h1>

        <p className="mt-2 text-center text-sm text-brand/70">
          You are signed in as {user.email}.
        </p>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-6 w-full rounded-lg border border-brand bg-brand-white py-2.5 text-sm font-semibold text-brand transition hover:bg-brand hover:text-brand-white focus:ring-2 focus:ring-brand/30 focus:outline-none"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
