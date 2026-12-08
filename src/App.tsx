// ============================================================================
// App.tsx — the map of the whole site.
//
// This file says: "when the address bar shows THIS, draw THAT page."
// It has no design of its own.
//
// Two kinds of route appear below:
//
//   PAGE ROUTES    have a `path` and an `element`, and draw a page.
//   LAYOUT ROUTES  have an `element` but no `path`. They wrap the routes
//                  nested inside them and render those through <Outlet />.
//
// Three of the four layout routes here are not layouts in the visual sense
// at all: AuthProvider supplies the session, RequireAuth and RequireGuest
// decide who is allowed through. Nesting is how a rule gets applied to a
// group of pages exactly once.
// ============================================================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "motion/react";

import { AuthProvider } from "./AuthContext";
import AuthLayout from "./components/AuthLayout";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Dashboard from "./components/Dashboard";
import RequireAuth from "./components/RequireAuth";
import RequireGuest from "./components/RequireGuest";

function App() {
  return (
    // MotionConfig sets defaults for every Motion component beneath it.
    //
    // reducedMotion="user" is the accessibility switch for the whole app: if
    // the operating system is set to reduce motion, Motion drops transform
    // and layout animations and keeps the opacity ones, so the interface
    // still responds but nothing flies about. Setting it here means no
    // individual component has to remember to check.
    <MotionConfig reducedMotion="user">
      {/* AuthProvider sits outside BrowserRouter because it is not about
          addresses: it answers "who is signed in", and the routes below are
          what reacts to the answer. */}
      <AuthProvider>
        {/* BrowserRouter switches on react-router for everything inside it. */}
        <BrowserRouter>
          <Routes>
            {/* AuthLayout draws the two-column frame once, and the four
                pages below take turns inside its <Outlet />. Because the
                frame itself never unmounts, the brand panel on the left
                holds still while the form column animates from one page to
                the next. */}
            <Route element={<AuthLayout />}>
              {/* Someone already signed in is sent to the dashboard rather
                  than shown a sign-in form they do not need. */}
              <Route element={<RequireGuest />}>
                {/* `path` is what you type in the address bar.
                    `element` is the page to draw for it. */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Route>

              {/* Deliberately outside that guard: following a reset link
                  while signed in on this device is normal, and bouncing it
                  to the dashboard would look like the link was broken. */}
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            {/* Everything nested here needs a signed-in user. RequireAuth
                also holds the first paint back until the session check has
                finished, so a refresh on /dashboard does not flash the login
                page on its way back to where it started. */}
            <Route element={<RequireAuth />}>
              {/* The dashboard has its own full-width layout, so it sits
                  outside the auth frame above. */}
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            {/* The home page just forwards to /login — and RequireGuest
                there forwards again to the dashboard if you are signed in.
                `replace` means "do not add this hop to the back-button
                history". */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* "*" means "any address we did not list above", so a typo in
                the URL lands on the login page instead of a blank screen. */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
