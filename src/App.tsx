// ============================================================================
// App.tsx — the map of the whole site.
//
// This file says: "when the address bar shows THIS, draw THAT page."
// It has no design of its own.
// ============================================================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "motion/react";

import AuthLayout from "./components/AuthLayout";
import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Dashboard from "./components/Dashboard";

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
      {/* BrowserRouter switches on react-router for everything inside it. */}
      <BrowserRouter>
        <Routes>
          {/* A route with an `element` but no `path` is a LAYOUT route: it
              wraps the routes nested inside it. AuthLayout draws the
              two-column frame once, and the four pages below take turns
              inside its <Outlet />. Because the frame itself never
              unmounts, the brand panel on the left holds still while the
              form column animates from one page to the next. */}
          <Route element={<AuthLayout />}>
            {/* `path` is what you type in the address bar.
                `element` is the page to draw for it. */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          {/* The dashboard has its own full-width layout, so it sits outside
              the auth frame. It checks for a signed-in user itself, at the
              top of Dashboard.tsx, and redirects if there is none. */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* The home page just forwards to /login.
              `replace` means "do not add this hop to the back-button
              history". */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* "*" means "any address we did not list above", so a typo in the
              URL lands on the login page instead of a blank screen. */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
