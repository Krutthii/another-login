// ============================================================================
// App.tsx — the map of the whole site.
//
// This file says: "when the address bar shows THIS, draw THAT page."
// It has no design of its own.
// ============================================================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./components/Login";
import Signup from "./components/Signup";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Dashboard from "./components/Dashboard";

function App() {
  return (
    // BrowserRouter switches on react-router for everything inside it.
    <BrowserRouter>
      <Routes>
        {/* `path` is what you type in the address bar.
            `element` is the page to draw for it. */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Dashboard checks for a signed-in user itself, at the top of
            Dashboard.tsx, and redirects if there is none. */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* The home page just forwards to /login.
            `replace` means "do not add this hop to the back-button history". */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* "*" means "any address we did not list above", so a typo in the
            URL lands on the login page instead of a blank screen. */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
