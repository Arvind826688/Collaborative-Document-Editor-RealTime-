# Spec — Getting Started (spec-start)

Zero to collaborating in two tabs, then zero to contributing.

## 1. Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 18 or 20 (CI-verified) | 18 is the `engines` floor |
| npm | bundled with Node | only for `npm ci`/`npm start` |
| Browser | any modern | WebSocket-capable; no build step, no framework |

## 2. Install & run

```bash
git clone https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-.git
cd Collaborative-Document-Editor-RealTime-
npm ci          # reproducible install from the lockfile
npm start       # node server.js
```

`CollabDoc server running at http://localhost:3000` — open it. To use another
port: `PORT=5000 npm start` (the startup line prints the actual bound port,
including ephemeral `PORT=0`).

## 3. First 5 minutes — collaborate with yourself

1. Open http://localhost:3000 → you join the **general** room (welcome
   content pre-loaded).
2. Type in the editor → the word/char counter updates; content broadcasts
   (nothing visible yet with one client).
3. Open the same URL in a **second tab** → the first tab's presence pill
   flips to "2 active"; both tabs show identical content.
4. Type in tab 2 → tab 1 updates live; your cursor position/selection in
   tab 1 is preserved.
5. In tab 1, click **notes** (room preset) → both tabs switch rooms via the
   URL (`?room=notes`), content becomes blank (new room).
6. Click **Download .md** → a file named `notes.md` lands in your downloads.
7. Kill the server (Ctrl-C) → both tabs show "Disconnected… Reconnecting";
   restart the server → they rejoin automatically (backoff up to 10 s).

## 4. Run the tests

```bash
npm test        # node --test tests/
```

8 integration tests: the harness spawns the real server (`PORT=0`), parses
the bound port from stdout, and drives real HTTP + WebSocket clients with
per-socket message queues (no sleeps in the happy paths). CI runs the same
suite plus `node --check server.js` on Node 18 & 20 ([spec-ci.md](spec-ci.md)).

## 5. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `EADDRINUSE` on start | port 3000 busy | `PORT=5000 npm start` |
| Tabs don't sync | server restarted → rooms were in-memory and cleared | re-join the room; see [spec-data.md](spec-data.md) §3 (persistence is out of scope/roadmap) |
| "Disconnected" flaps | server down or sleeping machine resumed | auto-reconnect every ~1–10 s; restart the server |
| Oversized paste truncated | 500 KB document cap | intentional ([spec-engine.md](spec-engine.md) §4); split the content |
| Room name looks mangled | sanitization (lowercase, `[^a-z0-9_-]` → `-`) | expected — ids are URL-safe by design |
| `npm ci` fails | lockfile out of sync (edited package.json by hand) | re-run `npm install` to refresh the lockfile, commit both |

## 6. Contributor quick-path

1. Read [plan.md](plan.md) §2 (scope) — LWW sync and in-memory rooms are the
   declared model; OT/CRDT/persistence need a plan revision
   ([decisions.md](decisions.md) ADR-CDE-1/3).
2. `npm test` green before and after your change; server protocol changes
   need a matching test in `tests/server.test.js`.
3. Follow [commits.md](commits.md); keep `node --check server.js` clean.
4. Security-relevant proposals (origin validation etc.) are pre-designed in
   [roadmap.md](roadmap.md) §1 and [security.md](security.md) §5.
