// ============================================================================
// auth.ts
//
// This file pretends to be a server. There is no real backend here — every
// account is saved inside the browser using `localStorage`.
//
// localStorage is a tiny box of storage the browser gives every website.
// It survives page refreshes, and it can ONLY hold strings. That is why we
// keep converting back and forth with JSON:
//
//   JSON.stringify(value)  ->  turns an object/array into a string
//   JSON.parse(text)       ->  turns that string back into an object/array
//
// Two things make this file behave like a server rather than like a variable:
//
//   1. THE ACTIONS ARE ASYNC. signIn, signUp, signOut and changePassword all
//      return a Promise and take a moment to finish, because a real one would
//      be a network request. localStorage itself is instant, so the pause is
//      faked — but it is the honest shape, and it is what forces the pages to
//      have a "working on it" state. Swapping in a real `fetch` later becomes
//      a change inside these four functions and nowhere else.
//
//   2. IT ANNOUNCES CHANGES. Anything that changes who is signed in calls
//      `notify`, and AuthContext.tsx listens. No component reads localStorage
//      directly, so nothing can go stale.
// ============================================================================

// A "type" describes the shape of an object. It is only a note for TypeScript,
// it does not exist when the code actually runs.
export type User = {
  name: string;
  email: string;
  password: string;
};

// The names of the two boxes we store things in. Using constants means a typo
// shows up as an error instead of silently reading the wrong box.
const USERS_KEY = "users";
const LOGGED_IN_KEY = "loggedInEmail";

// --- Pretending to be a network ---------------------------------------------

// How long a "request" takes. One number, so the whole app can be sped up or
// slowed down from here while you are working on the loading states.
const REQUEST_MS = 450;

// Checking an existing session is quicker than a round trip: the browser
// usually has the answer already. Short, but not free — see restoreSession.
const SESSION_MS = 180;

// Returns a Promise that finishes after `ms` milliseconds, so `await wait(500)`
// reads as "pause here for half a second".
//
// This is the ONLY reason the functions below are async. Delete these calls
// and everything still works — it just stops being honest about being a
// server, and the loading states in the pages would never be seen.
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// --- Telling the app that something changed ---------------------------------
//
// A Set of functions to call whenever the signed-in user changes. React
// subscribes to this in AuthContext.tsx through useSyncExternalStore, which is
// the official way to read a value that lives outside React.
//
// Why not let components read localStorage themselves? Because localStorage
// never tells anyone when it changes. A component that read it during render
// would show whatever happened to be true the last time it re-rendered.

type Listener = () => void;

const listeners = new Set<Listener>();

// Call this to be told about future changes. It hands back a function that
// cancels the subscription — the shape React's useSyncExternalStore expects.
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);

  // The `storage` event fires when ANOTHER tab of this site writes to
  // localStorage. Listening to it is what makes signing out in one tab sign
  // you out in the others. It deliberately does not fire in the tab that did
  // the writing, which is exactly why `notify` below exists as well.
  function onStorage(event: StorageEvent) {
    if (event.key === LOGGED_IN_KEY || event.key === USERS_KEY) {
      listener();
    }
  }

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

// Tell every subscriber to take another look.
function notify() {
  for (const listener of listeners) {
    listener();
  }
}

// --- Reading and writing the list of accounts -------------------------------

// Returns every account that has been created so far.
export function getUsers(): User[] {
  const text = localStorage.getItem(USERS_KEY);

  // Nothing saved yet? Then there are no users, so return an empty list.
  if (text === null) {
    return [];
  }

  return JSON.parse(text);
}

// Saves the whole list back into the browser.
function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Finds one account by email, or returns undefined if there is no match.
// Emails are compared in lowercase so "ADA@x.com" and "ada@x.com" are the same.
export function findUser(email: string): User | undefined {
  return getUsers().find(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase(),
  );
}

// --- The current session ----------------------------------------------------

// The email of whoever is signed in, or null. This is the "snapshot" React
// reads on every render, so it has to be cheap, and it has to return the SAME
// value when nothing has changed. A string does; an object built fresh on
// every call would look new each time and re-render for ever.
export function getSessionEmail(): string | null {
  return localStorage.getItem(LOGGED_IN_KEY);
}

// Checks, once on startup, whether the saved session is still usable.
//
// A real app cannot know whether it is signed in without asking the server:
// the cookie may have expired, or the account may have been deleted since.
// That question takes time, and that gap is why real apps show a spinner
// before choosing between the dashboard and the login page. AuthProvider
// waits for this before it renders any route.
export async function restoreSession(): Promise<void> {
  await wait(SESSION_MS);

  const email = getSessionEmail();

  // A session pointing at an account that no longer exists is not a session.
  if (email !== null && !findUser(email)) {
    localStorage.removeItem(LOGGED_IN_KEY);
  }

  notify();
}

// --- The four actions the pages need ----------------------------------------

// Creates a new account.
// Returns an error message as a string, or "" when everything worked.
export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<string> {
  await wait(REQUEST_MS);

  // Checked here as well as on the page. This stands in for the server, and
  // a rule enforced only in the form is no rule at all — see the notes by
  // passwordRules at the bottom of this file.
  const weak = validatePassword(password);
  if (weak !== "") {
    return weak;
  }

  if (findUser(email)) {
    return "An account with that email already exists.";
  }

  const users = getUsers();
  users.push({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: password,
  });
  saveUsers(users);

  // Signing up also signs you in.
  localStorage.setItem(LOGGED_IN_KEY, email.trim().toLowerCase());
  notify();
  return "";
}

// Checks the email and password.
// Returns an error message as a string, or "" when the login worked.
export async function signIn(email: string, password: string): Promise<string> {
  await wait(REQUEST_MS);

  const user = findUser(email);

  // Deliberately the SAME message for both mistakes. If we said "that email
  // does not exist", a stranger could use the form to discover who has an
  // account here.
  if (!user || user.password !== password) {
    return "Incorrect email or password.";
  }

  localStorage.setItem(LOGGED_IN_KEY, user.email);
  notify();
  return "";
}

// Forgets who is logged in.
//
// Async like the others: a real sign-out asks the server to throw the session
// away, and until it answers the button should look busy.
export async function signOut(): Promise<void> {
  await wait(REQUEST_MS);
  localStorage.removeItem(LOGGED_IN_KEY);
  notify();
}

// Replaces someone's password. Used by the reset-password page.
// Returns an error message as a string, or "" when it worked.
export async function changePassword(
  email: string,
  newPassword: string,
): Promise<string> {
  await wait(REQUEST_MS);

  // Same rules as signing up: resetting a password must not be a way around
  // them.
  const weak = validatePassword(newPassword);
  if (weak !== "") {
    return weak;
  }

  const users = getUsers();
  const index = users.findIndex(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase(),
  );

  if (index === -1) {
    return "We could not find an account with that email.";
  }

  users[index].password = newPassword;
  saveUsers(users);
  notify();
  return "";
}

// --- A small helper used by several pages -----------------------------------

// A very simple email check: something, then @, then something, then a dot.
// Real email rules are much messier, so a real app lets the server decide.
//
// Still synchronous, and it should be: it asks the "server" nothing, so
// turning it into a Promise would only make the pages that call it noisier.
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// --- Password rules ---------------------------------------------------------
//
// The rules live here, as data, rather than as a pile of `if` statements in
// the signup page. Three things fall out of that:
//
//   * signUp and changePassword above both enforce them, so a weak password
//     cannot sneak in through the reset page. In a real app this file is the
//     server, and the server is the only place a rule actually counts: a
//     check in the browser is a courtesy to the user, not a defence.
//   * The pages can show a live checklist by mapping over the same list, so
//     what the user is told and what is enforced cannot drift apart.
//   * Adding a rule is one entry here and nothing else.

export type PasswordRule = {
  // Used as the React key in the checklist.
  id: string;
  // How the rule reads in the checklist, e.g. "A capital letter".
  label: string;
  // How it reads inside a sentence, e.g. "...still needs a capital letter".
  phrase: string;
  // Returns true when the password satisfies this rule.
  test: (password: string) => boolean;
};

export const passwordRules: PasswordRule[] = [
  {
    id: "length",
    label: "8 characters or more",
    phrase: "8 characters or more",
    test: (password) => password.length >= 8,
  },
  {
    id: "capital",
    label: "A capital letter",
    phrase: "a capital letter",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "number",
    label: "A number",
    phrase: "a number",
    test: (password) => /[0-9]/.test(password),
  },
  {
    id: "symbol",
    label: "A symbol, like ! ? @ #",
    phrase: "a symbol",
    // Anything that is not a letter, a number or a space. Spaces are
    // excluded deliberately: a password of "Passwor d1" should not count as
    // having a symbol just because it contains a gap.
    test: (password) => /[^A-Za-z0-9\s]/.test(password),
  },
];

// Which rules a given password passes. The checklist under the password box
// renders straight from this.
export function checkPassword(password: string) {
  return passwordRules.map((rule) => ({
    ...rule,
    met: rule.test(password),
  }));
}

// Returns "" when the password is strong enough, or a sentence naming only
// what is still missing — telling someone "8 characters, a capital, a number
// and a symbol" when all they forgot was the symbol is needless work for them.
export function validatePassword(password: string): string {
  const missing = passwordRules.filter((rule) => !rule.test(password));

  if (missing.length === 0) {
    return "";
  }

  const phrases = missing.map((rule) => rule.phrase);

  // "a" / "a and b" / "a, b and c" — join all but the last with commas, then
  // put "and" before the final one.
  const list =
    phrases.length === 1
      ? phrases[0]
      : phrases.slice(0, -1).join(", ") + " and " + phrases[phrases.length - 1];

  return "Your password still needs " + list + ".";
}
