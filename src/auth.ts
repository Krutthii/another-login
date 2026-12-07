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
  return "";
}

// --- A small helper used by several pages -----------------------------------

// A very simple email check: something, then @, then something, then a dot.
// Real email rules are much messier, so a real app lets the server decide.
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// --- Password rules ---------------------------------------------------------
//
// The rules live here, as data, rather than as a pile of `if` statements in
// the signup page. Three things fall out of that:
//
//   * signUp and changePassword below both enforce them, so a weak password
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
