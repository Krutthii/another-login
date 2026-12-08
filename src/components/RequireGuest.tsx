// ============================================================================
// RequireGuest.tsx — the opposite gate: pages only a signed-OUT visitor wants.
//
// Someone who is already signed in has no use for the sign-in form, and
// showing it to them is confusing: it looks like they have been logged out.
// This sends them to the dashboard instead.
//
// It wraps /login and /signup only. /forgot-password and /reset-password stay
// open to everyone, because arriving at a reset link while still signed in
// somewhere is a perfectly normal thing to do.
//
// Like RequireAuth it waits for `ready` before deciding — the same flash, in
// the other direction.
// ============================================================================

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Logo from "./Logo";
import Spinner from "./Spinner";

export default function RequireGuest() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-4 py-16">
        <Logo />

        <p className="flex items-center gap-2 text-sm text-brand/60">
          <Spinner />
          One moment…
        </p>
      </div>
    );
  }

  if (user !== null) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
