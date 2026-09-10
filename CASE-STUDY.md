# Six bugs, six fixes

Every entry below follows the same four steps, because that is the order I work in:

**Symptom** — what the client actually says, not what the stack trace says.
**Reproduce** — until it can be reproduced on demand, nothing else is worth doing.
**Root cause** — the thing that is wrong, not the line that happens to throw.
**Fix & prevention** — the change, and what stops it coming back.

```bash
git show fix/1     # the diff for any single fix
git checkout bug/2 # a broken state you can reproduce yourself
git checkout main  # back to green
```

---

## 1 · Hydration mismatch in the header clock

**Symptom** — "The page flashes when it loads and the console is full of red."

**Reproduce** — Load any page. React reports that the server HTML did not match the client render.

**Root cause** — `useState(new Date().toLocaleTimeString())`. The initial value is computed *during the
first render*, and in a server-rendered app the first render happens twice: once on the server, once in
the browser. The two never read the same millisecond, so the HTML React finds is not the HTML it
expected. Anything non-deterministic in a first render does this — `Date.now()`, `Math.random()`,
`localStorage`, `window.innerWidth`, a locale-dependent format.

**Fix** — `fix/1`. Start from a value that both sides can agree on (`null`, rendered as `--:--:--`) and
set the real time in a `useEffect`. Effects never run on the server, so the first paint is identical on
both sides and the real value appears immediately after mount.

**Prevention** — Treat the first render as a pure function of props. If a value cannot be known on the
server, it does not belong in the first render.

---

## 2 · Search shows the results of a previous query

**Symptom** — "If I type fast the list shows the wrong people. Then it corrects itself. Sometimes it
doesn't."

**Reproduce** — Type `ada` quickly into the members search. Three requests go out — `q=a`, `q=ad`,
`q=ada` — and the list ends up showing all ten members instead of Ada. In this repo `/api/members`
answers one-character queries in 1200ms and longer ones in 120ms, on purpose, so the race loses the
same way on every machine.

**Root cause** — Not the delay. The bug is that **nothing cancels the previous request**. Four requests
in flight, four `setState` calls, and the one that resolves last wins regardless of whether it is still
relevant. Under a fast connection the window is a few milliseconds, which is exactly why it reaches
production and then only reproduces for the client on hotel Wi-Fi.

**Fix** — `fix/2`. An `AbortController` per effect run, aborted in the cleanup function. React runs
cleanup before the next effect, so the stale request is cancelled the instant the query changes.
`AbortError` is swallowed because it is the expected outcome; anything else still throws.

The response carries the query it answers, which lets "loading" be *derived* — we are loading whenever
the results on screen belong to a different query than the one in the box — rather than stored in a
second piece of state that can fall out of sync with the first.

**Prevention** — Any `fetch` inside a `useEffect` with a dependency needs a cancellation path. Debouncing
reduces the number of requests, it does not make the last-one-wins problem go away.

---

## 3 · The refresh rate selector does nothing

**Symptom** — "I set it to every 2 seconds and the number still updates every 5."

**Reproduce** — On the dashboard, change the queue refresh rate and watch the counter. It keeps the rate
it started with.

**Root cause** — The effect that creates the interval had `[]` as its dependency array, so it ran once at
mount and captured `intervalMs` as it was then. Changing the state updated the `<select>` and nothing
else: the timer is never torn down and never recreated. The `bug/3` commit also carries the tell —
`// eslint-disable-next-line react-hooks/exhaustive-deps`. The linter had caught it and someone silenced
it to make the warning go away.

**Fix** — `fix/3`. Put `intervalMs` in the dependency array and define the fetch *inside* the effect, so
each run owns its own timer and its own cancellation flag. React now clears the old interval and starts a
new one whenever the rate changes.

**Prevention** — Do not silence `exhaustive-deps`. When it complains, either the dependency belongs in
the array or the value belongs in a ref — the warning is nearly always correct.

---

## 4 · Profile renders for a second, then goes blank

**Symptom** — "The profile page shows the loading bars, then the whole page goes white.
`TypeError: Cannot read properties of undefined`."

**Reproduce** — Open `/profile` at `bug/4` and wait one second.

**Root cause** — The endpoint had been changed to return the user's fields at the top level, while the
page still read `session.user.name`. The first render is fine — the `null` guard covers it — so the page
looks healthy for ~900ms. The crash arrives with the response. TypeScript could not help: `response.json()`
returns `any`, and `any` assigned to a typed variable is not checked.

**Fix** — `fix/4`, in two parts, and the second is the important one:

1. the endpoint returns `{ user: { … } }` again, which is what every caller already assumed
2. the page **validates the shape before trusting it**, and renders a clear message if it does not match

Casting the response to the type you wish it had is not a fix. It moves the crash further away from its
cause and makes the next person's job harder.

**Prevention** — Every network boundary is an `any` boundary. Validate once, at the edge, where the
error message can still name the endpoint that misbehaved.

---

## 5 · Webhook reports "not configured" although it is

**Symptom** — "The variable is set in production, I checked twice, and Settings still says not
configured."

**Reproduce** — Put `INTEGRATIONS_WEBHOOK_URL=https://example.com/hook` in `.env.local`, restart, open
`/settings` at `bug/5`. Still amber.

**Root cause** — The panel was a Client Component reading `process.env.INTEGRATIONS_WEBHOOK_URL`. Next.js
inlines only variables prefixed `NEXT_PUBLIC_` into the browser bundle; everything else becomes
`undefined` there. No error, no warning, just a confidently wrong answer — and only in the browser, which
is why "it works on my machine" while a server-rendered check would have passed.

**Fix** — `fix/5`. The settings page — a Server Component — reads the variable and passes
`configured: boolean` down. The secret never leaves the server and the UI still knows what it needs.

**The fix I did not make**: renaming it `NEXT_PUBLIC_INTEGRATIONS_WEBHOOK_URL`. That turns the amber dot
green and ships your webhook URL to every visitor. If a rename makes a secret work in the browser, the
bug was never the name.

**Prevention** — Secrets are read on the server and crossed as booleans or as already-computed results,
never as values.

---

## 6 · `next build` fails and the deploy is blocked

**Symptom** — "I changed nothing and the deploy stopped working. I need to ship today."

**Reproduce** — `git checkout bug/6 && npm run build`:

```
Error: You're importing a module that depends on `useState` into a React Server
Component module. This API is only available in Client Components. To fix, mark
the file (or its parent) with the `"use client"` directive.
```

**Root cause** — `InviteForm.tsx` lost its `"use client"` directive — a merge, a formatter, a
copy-paste. It holds state, so the App Router refuses to compile it as a Server Component.

**Fix** — `fix/6`. One line restored. The value here is not the fix, it is reading the error message
literally: it names the API, the constraint and the remedy. Next.js build errors are unusually good and
are still routinely skimmed.

**Prevention** — Run `npm run build` in CI, not just `npm run dev`. Development is more forgiving than
the production build, which is why this class of error is almost always found by a pipeline rather than
by the person who caused it.

---

## What these six have in common

Four of them — 1, 2, 3, 5 — produce **no error at all** in normal development. They are silent,
environment-dependent or timing-dependent, and they surface as "sometimes", "only in production", "only
for one client". That is the category worth being methodical about, because guessing does not converge.

Two of them are one-line changes. Finding out *which* line is the work.
