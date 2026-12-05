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
// When you later build a real backend, you only need to change THIS file.
// The pages never touch localStorage directly, they just call these functions.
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

// --- The four actions the pages need ----------------------------------------

// Creates a new account.
// Returns an error message as a string, or "" when everything worked.
export function signUp(name: string, email: string, password: string): string {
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
  return "";
}

// Checks the email and password.
// Returns an error message as a string, or "" when the login worked.
export function signIn(email: string, password: string): string {
  const user = findUser(email);

  // Deliberately the SAME message for both mistakes. If we said "that email
  // does not exist", a stranger could use the form to discover who has an
  // account here.
  if (!user || user.password !== password) {
    return "Incorrect email or password.";
  }

  localStorage.setItem(LOGGED_IN_KEY, user.email);
  return "";
}

// Forgets who is logged in.
export function signOut() {
  localStorage.removeItem(LOGGED_IN_KEY);
}

// Returns the account that is currently logged in, or null if nobody is.
// The pages use this to decide whether to show the dashboard.
export function getLoggedInUser(): User | null {
  const email = localStorage.getItem(LOGGED_IN_KEY);

  if (email === null) {
    return null;
  }

  return findUser(email) ?? null;
}

// Replaces someone's password. Used by the reset-password page.
// Returns an error message as a string, or "" when it worked.
export function changePassword(email: string, newPassword: string): string {
  const users = getUsers();
  const index = users.findIndex(
    (user) => user.email.toLowerCase() === email.trim().toLowerCase(),
  );

  if (index === -1) {
    return "We could not find an account with that email.";
  }

  users[index].password = newPassword;
  saveUsers(users);
  return "";
}

// --- A small helper used by several pages -----------------------------------

// A very simple email check: something, then @, then something, then a dot.
// Real email rules are much messier, so a real app lets the server decide.
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
