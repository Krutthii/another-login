// ============================================================================
// RequireAuth.tsx — the gate in front of every signed-in page.
//
// It is a *layout route*: App.tsx nests the protected routes inside it, and
// whatever it renders from <Outlet /> is the page that was asked for. So the
// rule lives in one file, and adding a second protected page is one line in
// App.tsx rather than another copy of the check.
//
// Three outcomes, in order:
//
//   1. We do not know yet          -> show a loader, decide nothing.
//   2. We know, and nobody is in   -> redirect to /login, remembering where
//                                     they were trying to go.
//   3. We know, and someone is in  -> draw the page.
//
// Step 1 is the one that is easy to leave out and the one that is most
// visible when you do: skip it and anyone who refreshes the dashboard sees
// the login page flash past before being sent back.
//
// Still not security. This decides what to DRAW. A real app also has the
// server refuse to hand over the data, because the browser is the one place
// a determined visitor can change anything they like.
// ============================================================================

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Logo from "./Logo";
import Spinner from "./Spinner";

export default function RequireAuth() {
  const { user, ready } = useAuth();

  // Where the visitor was heading. We hand it to /login in the navigation
  // state so that signing in can finish the journey instead of dumping
  // everyone on the dashboard.
  const location = useLocation();

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-brand-ghost">
        <Logo />

        <p className="flex items-center gap-2 text-sm text-brand/60">
          <Spinner />
          Checking your session…
        </p>
      </div>
    );
  }

  if (user === null) {
    // `replace` swaps this entry in the history instead of adding one, so the
    // back button does not bounce the visitor straight back into the gate.
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}
