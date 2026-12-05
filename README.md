# another-login

A small practice project: sign up, sign in, sign out, and reset a password.
Built with **React**, **TypeScript**, **React Router** and **Tailwind CSS**.

Every file is commented. Read them in the order given below and you will see
how the whole thing fits together.

---

## Run it

```bash
npm install     # download the libraries (only needed once)
npm run dev     # start the site, then open the address it prints
```

Other commands:

```bash
npm run build   # check the types and make the production files
npm run lint    # look for common mistakes
```

---

## The files, in reading order

| # | File | What it does |
|---|------|--------------|
| 1 | `index.html` | The real web page. It holds one empty `<div id="root">`. |
| 2 | `src/main.tsx` | Finds that div and tells React to draw the app inside it. |
| 3 | `src/App.tsx` | The map: which address shows which page. |
| 4 | `src/auth.ts` | A pretend backend. Saves accounts in the browser. |
| 5 | `src/components/Login.tsx` | The sign-in form. **Start here for the page code.** |
| 6 | `src/components/Signup.tsx` | The create-account form. |
| 7 | `src/components/ForgotPassword.tsx` | Asks for your email. |
| 8 | `src/components/ResetPassword.tsx` | Sets the new password. |
| 9 | `src/components/Dashboard.tsx` | The page you see once signed in. |

All five pages are built the same way, so once `Login.tsx` makes sense the
other four are mostly repetition.

---

## The addresses

| Address | Page |
|---------|------|
| `/login` | Sign in |
| `/signup` | Create an account |
| `/forgot-password` | Ask for a reset link |
| `/reset-password?email=...` | Choose a new password |
| `/dashboard` | Signed in (redirects to `/login` if you are not) |

`/` and any unknown address send you to `/login`.

---

## How one page works

Every page follows these four steps:

**1. State — one variable per input box**

```tsx
const [email, setEmail] = useState("");
```

`useState` hands back the current value and a function to change it. When you
call `setEmail("...")`, React redraws the page with the new value.

**2. The box is tied to that state**

```tsx
<input value={email} onChange={(event) => setEmail(event.target.value)} />
```

`value` makes React the source of truth. `onChange` fires on every keystroke
and saves what was typed. This pairing is called a *controlled input*.

**3. Submitting runs one function**

```tsx
function handleSubmit(event: SyntheticEvent) {
  event.preventDefault();   // stop the browser reloading the page
  ...                       // check the fields, then call auth.ts
  navigate("/dashboard");   // move to another page
}
```

**4. Errors are just another piece of state**

```tsx
{error && <div className="...">{error}</div>}
```

`condition && <thing/>` means "draw this only when the condition is true".
No error, nothing shows.

---

## How the data is stored

There is no server. `src/auth.ts` keeps everything in **localStorage**, a small
box of storage the browser gives each website. It survives refreshes, and it
can only hold text — which is why the code keeps calling `JSON.stringify` to
save and `JSON.parse` to read back.

Two things are stored:

- `users` — the list of every account created
- `loggedInEmail` — the email of whoever is signed in right now

To watch it happen: open your browser's developer tools (F12) →
**Application** tab → **Local Storage**. Sign up and watch the values appear.
To wipe everything and start over, delete them there.

---

## About Tailwind CSS

Tailwind gives you one tiny class per styling rule, which you combine on the
element instead of writing a separate `.css` file:

```tsx
<div className="rounded-xl bg-white p-8 shadow-md">
```

- `rounded-xl` — rounded corners
- `bg-white` — white background
- `p-8` — padding on all sides
- `shadow-md` — a soft drop shadow

Numbers are in units of `0.25rem`, so `p-8` is `2rem` of padding. Prefixes
change *when* a rule applies: `hover:bg-indigo-700` only on mouse-over,
`sm:flex` only on screens above the small breakpoint.

The entire setup is the one `@import "tailwindcss";` line in `src/index.css`
plus the `tailwindcss()` plugin in `vite.config.ts`.

---

## This is a learning project, not a real login

Three things here would be serious bugs in a real site:

1. **Passwords are saved as plain readable text.** A real site stores a
   *hash* — a scrambled version that cannot be turned back into the password.
2. **The dashboard guard is decoration.** Anyone can open developer tools and
   edit localStorage to let themselves in. Real protection must run on a
   server, which the browser cannot edit.
3. **The reset link trusts the address bar.** `?email=someone@else.com` would
   let you change another person's password. Real resets email a long random
   secret that only the server can check.

When you are ready to add a real backend, `src/auth.ts` is the only file that
has to change. The pages never touch localStorage directly — they just call
`signIn`, `signUp`, `signOut`, `getLoggedInUser` and `changePassword`.

---

## Things to try next

- Make the password box on the signup page have a "show password" checkbox,
  the way `Login.tsx` does.
- Add a "Remember me" checkbox that uses `sessionStorage` (cleared when the
  tab closes) instead of `localStorage`.
- Show a red border on just the box that failed, instead of one message at
  the top.
- Pull the repeated `<input>` markup out into a shared component and use it on
  every page.
