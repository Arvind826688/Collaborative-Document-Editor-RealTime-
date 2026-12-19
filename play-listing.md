# Play Listing — Hands-on Scenarios

Guided, self-verifying scenarios for CollabDoc. Each play: goal, steps,
expected outcome, and the test that automates the same behavior.

## Play 1 — Two tabs, one document (the core demo)

- **Goal:** see real-time collaboration work.
- **Steps:** `npm ci && npm start` → open localhost:3000 in two tabs.
- **Expected:** both tabs show the `general` welcome text; presence pills
  read "2 active" in both; typing in one appears in the other within a
  keystroke; the connection dots are green.
- **Automated by:** `test_edits broadcast to other clients in the room`.

## Play 2 — Late joiner gets the state

- **Goal:** prove the server holds authoritative content.
- **Steps:** type "meeting notes: budget review" in tab 1 → open a **third**
  tab with the same URL.
- **Expected:** tab 3 opens with "meeting notes: budget review" already in
  the textarea (not blank) — `init` carried the current content.
- **Automated by:** `test_late joiner receives the current document content`.

## Play 3 — Rooms are URL-addressable

- **Goal:** separate documents via presets and URLs.
- **Steps:** click the **notes** preset → note the URL changed to
  `?room=notes` → copy that URL into a fourth tab.
- **Expected:** tab 4 joins `notes` (blank, distinct from `general`);
  editing there never appears in `general` tabs; presence counts are per
  room.
- **Mechanics:** sanitization + `history.replaceState`
  ([spec-ux.md](spec-ux.md) §3).

## Play 4 — Sanitization is the bouncer

- **Goal:** room ids stay URL-safe no matter what you type.
- **Steps:** join room `Weird!!Room__Name%20x` via the input.
- **Expected:** active-room label and URL show `weird-room__name-x`.
- **Automated by:** `test_room ids are sanitized`.

## Play 5 — Ping, pong, and presence math

- **Goal:** observe the liveness and presence protocol.
- **Steps:** DevTools → Network → WS frames on one tab; close another tab.
- **Expected:** frames in order: `init`, `presence` (on the *other* tabs),
  `update` per edit; closing a tab produces a `presence` frame with the
  decremented count on survivors; sending `{"type":"ping"}` from the DevTools
  console returns `{"type":"pong"}`.
- **Automated by:** `test_ping gets pong`, presence assertions in the
  broadcast test.

## Play 6 — The 500 KB cap (deliberate truncation)

- **Goal:** watch the safety cap work.
- **Steps:** paste ~600,000 characters into a room → observe.
- **Expected:** content accepted but clipped to 500,000 chars — visible in
  the char counter and to every other client on the next broadcast.
- **Automated by:** `test_oversized edits are truncated to the safety cap`.

## Play 7 — Restart amnesia (the in-memory contract)

- **Goal:** understand exactly what persists.
- **Steps:** type content → stop the server (Ctrl-C) → restart → reload both
  tabs.
- **Expected:** rooms are blank and presence resets — the restart wiped
  memory. (Clients auto-rejoin the same room id.)
- **Why documented:** this is the declared in-memory model
  ([spec-data.md](spec-data.md) §2); the optional snapshot layer is proposed,
  not shipped ([decisions.md](decisions.md) ADR-CDE-3).

## Play 8 — Reconnect resilience

- **Goal:** the client heals without user action.
- **Steps:** with two tabs connected, stop the server → watch both tabs flip
  to red "Disconnected" → restart the server → wait.
- **Expected:** tabs return to green "Connected" on their own (1 s → ×1.5 →
  10 s backoff), rejoining the current room; sync line resumes "Synced at…".
- **Mechanics:** reconnect loop ([spec-ux.md](spec-ux.md) §3).

## Play 9 — Take the content with you

- **Goal:** export paths.
- **Steps:** in any room: Copy Text → paste anywhere; Download .md → check
  the filename.
- **Expected:** clipboard/file contains the room's exact content; the file is
  named after the room (`notes.md`).
- **Note:** these buttons are the product's export story — persistence is
  out of scope ([spec-delivery.md](spec-delivery.md) §5).

## Play 10 — Health check for operators

- **Goal:** supervision hook.
- **Steps:** `curl http://localhost:3000/health` before and after opening
  rooms.
- **Expected:** `{"status":"ok","activeRooms":N}` — N grows as rooms are
  created; blank empty rooms disappear from the count (GC).
- **Automated by:** `test_GET /health reports ok status`.

## Play 11 — Contributor onboarding path

- **Goal:** clone → green → first change.
- **Steps:**
  1. Plays 1–7. 2. `npm test` (8 pass) + `node --check server.js`.
  3. Read [plan.md](plan.md) §2 (LWW + in-memory are declared) and
     [decisions.md](decisions.md) (ADR-CDE-1/3 before touching sync or
     persistence).
  4. Take a [roadmap.md](roadmap.md) item (origin validation has a ready
     design); protocol changes need a test in the same change
     ([commits.md](commits.md)).
- **Exit:** CI green on your branch ([spec-ci.md](spec-ci.md)).
