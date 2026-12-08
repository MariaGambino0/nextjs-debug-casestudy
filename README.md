# Team Console — a Next.js debugging case study

[![build](https://github.com/MariaGambino0/nextjs-debug-casestudy/actions/workflows/build.yml/badge.svg)](https://github.com/MariaGambino0/nextjs-debug-casestudy/actions/workflows/build.yml)

**[Try it live →](https://nextjs-debug-casestudy.vercel.app)** — `main`, with all six fixes applied.

A small but complete Next.js 16 app (App Router, React 19, TypeScript, Tailwind 4) that exists for one
reason: to show **how I diagnose and fix real bugs**, not just that I can.

Six bugs are planted in it — the six I actually get asked to fix most often. Each one has:

- a commit that **introduces** it, so you can reproduce it
- a commit that **fixes** it, so you can read the diff
- an entry in **[`CASE-STUDY.md`](./CASE-STUDY.md)** with the symptom, the root cause and the fix

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # every fix keeps the build green
```

No API keys, no external services, no database. It runs offline — and it is also
deployed, so you can click through it before cloning anything.

![Dashboard](./docs/case-study-1-dashboard.png)

## The six bugs

| # | Symptom the client reports | What it actually is |
|---|---|---|
| 1 | "The page flickers and the console is full of red on load" | Hydration mismatch — the clock renders a different time on server and client |
| 2 | "Sometimes the search shows the wrong results" | Race condition — a slow answer to an old query overwrites the current one |
| 3 | "The refresh rate setting does nothing" | Stale closure — the interval keeps the value it was created with |
| 4 | "The profile page crashes for about a second, then works" | Reading `session.user` before the session has resolved |
| 5 | "Our webhook says 'not configured' even though it is" | A server-only env var read inside a Client Component |
| 6 | "The deploy fails and I can't ship" | `useState` in a Server Component — `next build` refuses |

## How to read the history

```bash
git log --oneline
```

The log is the story: `feat` → `bug(1)` → `fix(1)` → `bug(2)` → `fix(2)` → …

To see any single fix on its own:

```bash
git show fix/1        # or fix/2 … fix/6
```

Each bug is also tagged, so you can check out a broken state and reproduce it yourself:

```bash
git checkout bug/2    # then npm run dev and type "ada" quickly in the search box
```

## Why the API routes are artificially slow

`/api/members` answers one-character queries in 1200ms and longer ones in 120ms. That is deliberate: it
makes bug #2 reproducible on a fast local machine instead of only on a bad connection. Timing bugs that
you cannot reproduce on demand are the ones that stay in production for months.

## The app

| | |
|---|---|
| ![Members](./docs/case-study-2-members.png) | ![Profile](./docs/case-study-3-profile.png) |
| Members — search, where bug #2 lives | Profile — session-dependent, bug #4 |

![Settings](./docs/case-study-4-settings.png)

Settings — the webhook status (bug #5) and the invite form (bug #6).

## Verified, not assumed

Every claim in `CASE-STUDY.md` was checked against the running app, not reasoned about:

- **bug/2** — typing `a`, `d`, `a` shows `ada` in the box and all **10** members in the list. On `main`,
  the same keystrokes show **1**.
- **bug/5** — with `INTEGRATIONS_WEBHOOK_URL` set, the panel still reads *Not configured*. On `main`,
  the same variable turns it green.
- **bug/4** — `/profile` renders, then dies with `TypeError: Cannot read properties of undefined
  (reading 'name')`.
- **bug/6** — `npm run build` exits non-zero with the Server Component error.
- **main** — `npm run build` and `npm run lint` are both clean, and the console is silent on every page.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · no runtime dependencies beyond those.

## License

MIT — see [LICENSE](LICENSE). Read it, run it, reuse it.
