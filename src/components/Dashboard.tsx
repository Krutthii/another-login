// ============================================================================
// Dashboard.tsx — the page you land on after signing in.
//
// This is the only page that is "protected": it checks for a signed-in user
// first, and sends anyone else back to the login page.
// ============================================================================

import { Navigate, useNavigate } from "react-router-dom";
import { getLoggedInUser, signOut } from "../auth";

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
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mx-auto mt-16 max-w-md rounded-xl bg-white p-8 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">Hello, {user.name}</h1>

        <p className="mt-2 text-sm text-slate-600">
          You are signed in as {user.email}.
        </p>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-6 w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
