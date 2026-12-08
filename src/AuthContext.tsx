// ============================================================================
// AuthContext.tsx — one answer to "who is signed in?", shared by every page.
//
// Before this file existed, Dashboard.tsx asked auth.ts directly, during its
// own render. That has two problems:
//
//   * NOTHING RE-RENDERS WHEN IT CHANGES. localStorage does not tell React
//     anything. Sign out in a second tab and the first tab happily carries on
//     showing the dashboard until something unrelated makes it redraw.
//   * EVERY PAGE WOULD REPEAT THE GUARD. Four lines of "is there a user, if
//     not redirect" copied into every protected page is four places to get it
//     wrong.
//
// A context solves the second problem; subscribing to auth.ts solves the
// first. The pages end up with one line: `const { user } = useAuth()`.
// ============================================================================

import { createContext, use, useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import {
  changePassword as backendChangePassword,
  findUser,
  getSessionEmail,
  restoreSession,
  signIn as backendSignIn,
  signOut as backendSignOut,
  signUp as backendSignUp,
  subscribe,
} from "./auth";
import type { User } from "./auth";

// What any component can pull out of the context. The four actions are the
// same ones auth.ts exports, handed through here so a page never has to
// import the storage layer at all.
type AuthValue = {
  // The signed-in account, or null when nobody is.
  user: User | null;

  // False until the startup session check has finished. Routes wait for this
  // rather than guessing, because guessing means either a flash of the login
  // page for someone who is signed in, or a flash of the dashboard for
  // someone who is not.
  ready: boolean;

  signIn: (email: string, password: string) => Promise<string>;
  signUp: (name: string, email: string, password: string) => Promise<string>;
  signOut: () => Promise<void>;
  changePassword: (email: string, newPassword: string) => Promise<string>;
};

// `null` as the default is deliberate: it is how useAuth below can tell that
// a component is being used outside the provider and say so clearly, instead
// of handing back a fake empty user and failing somewhere far away.
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // --- Reading the session ---------------------------------------------------
  //
  // useSyncExternalStore is React's official way to read a value that lives
  // outside React. You give it two functions:
  //
  //   subscribe(cb)   — call cb whenever the value might have changed
  //   getSessionEmail — return the value right now
  //
  // React then keeps this component in step with it, and gets the awkward
  // cases right (two updates in the same tick, a change between render and
  // paint) that a useState + useEffect pair gets subtly wrong.
  //
  // The snapshot is the email STRING rather than the user object, and that is
  // not an accident: React compares snapshots with Object.is, so returning a
  // freshly built object each time would look like a change on every single
  // render and loop for ever.
  const email = useSyncExternalStore(subscribe, getSessionEmail, () => null);

  // Turning the email into the full account is a plain lookup during render.
  // No memo: the React Compiler (switched on in vite.config.ts) handles that,
  // and this component only re-renders when the session actually changes.
  const user = email === null ? null : (findUser(email) ?? null);

  // --- The startup check -----------------------------------------------------
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    restoreSession().then(() => {
      // The guard matters in React's StrictMode, which mounts every component
      // twice in development to flush out exactly this kind of bug: without
      // it, the first (thrown-away) copy of this effect would still be
      // setting state on a component that no longer exists.
      if (!cancelled) {
        setReady(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // --- The actions -----------------------------------------------------------
  //
  // Thin wrappers. They exist so that pages import from here and never from
  // auth.ts — the day this app grows a real backend, nothing in components/
  // has to know. Each one returns whatever the backend said: "" for success,
  // or a message to show the user.
  //
  // There is no try/catch and no `loading` flag in here on purpose. Which
  // button should look busy is a question about one screen, so each page
  // answers it for itself with its own piece of state.
  const value: AuthValue = {
    user,
    ready,
    signIn: backendSignIn,
    signUp: backendSignUp,
    signOut: backendSignOut,
    changePassword: backendChangePassword,
  };

  // React 19 lets you render the context itself as the provider.
  // <AuthContext.Provider value={...}> still works and means the same thing.
  return <AuthContext value={value}>{children}</AuthContext>;
}

// The hook every component uses. Calling it anywhere inside <AuthProvider>
// gives the value above.
//
// `use` is React 19's replacement for useContext. It reads the same contexts
// and behaves the same way here.
export function useAuth(): AuthValue {
  const value = use(AuthContext);

  // This fires the moment someone renders a page outside the provider, with
  // a sentence that says what to do about it — rather than a null-property
  // crash three components deeper.
  if (value === null) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }

  return value;
}
