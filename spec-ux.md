# Spec — UX (spec-ux)

Client experience: flows, controls, feedback, and the interaction contract of
the single-page editor.

## 1. Audience & product shape

One screen, one job: **shared scratch documents**. No accounts, no document
management UI — the URL (room id) *is* the document handle. Every control
exists to support that: join a room, see who's there, edit, take the text
away.

## 2. Screen anatomy (`public/index.html`)

| Region | Contents |
|---|---|
| Header | brand (CollabDoc) + status pill (connection dot + text) + presence pill ("N active") |
| Toolbar | room label + input + **Join** button + presets (`general`, `notes`, `brainstorm`) · actions: **Copy Text**, **Download .txt**, **Download .md** |
| Editor card | header (active room + sync status) · textarea · footer (word/char count · "Share URL with `?room=name`") |

Dark theme (slate palette), one accent; no framework — hand-written CSS with
CSS variables ([spec-visual.md](spec-visual.md) §1).

## 3. Interaction rules

### Connection & rooms
- **Joining:** `connect(room)` closes any existing socket, sanitizes the id,
  updates the URL (`history.replaceState` — the shareable link is always
  current), highlights the matching preset, and sets status "Connecting…".
- **Presets** are one-click room switches; **Join** uses the typed value;
  **Enter** in the input joins too.
- **Status pill** cycles: Connecting (amber) → Connected (green glow) →
  Disconnected (red) — pure connection state, never document state.
- **Reconnect:** on close, `Reconnecting...` in the sync line; exponential
  backoff `1s → ×1.5 → cap 10s`; resets to 1 s on successful open. Joins the
  *current* room, so a transient server restart returns you to your document
  (if the server kept it) or to a fresh blank room after a restart wiped it —
  the sync line tells you which via "Synced at/Updated at" timestamps.

### Editing
- Typing → stats update → `update` sent (full content) → sync line "Synced at
  HH:MM:SS".
- **Remote updates preserve your selection** (`applyRemoteContent` clamps
  selection offsets) — you can select-while-collaborating without losing
  your place.
- **Echo suppression:** while applying a remote update the input handler
  refrains from sending — no loops, no double-broadcasts.
- **Tab** inserts two spaces (and keeps the caret) instead of moving focus —
  the one custom keyboard behavior.
- Truncation: pasting beyond 500 KB is accepted but clipped server-side; the
  next broadcast makes the trim visible to everyone.

### Taking content out
- **Copy Text:** `navigator.clipboard` with a 1.2 s "Copied!" button label
  swap; falls back to `select + execCommand('copy')` on permission errors.
- **Downloads:** Blob + object URL → `{room}.txt` / `{room}.md` — the room
  name names the file (e.g. `notes.md`).

## 4. Feedback principles

1. **Connection truth:** the status pill shows only connection reality;
   the sync line shows document freshness — the two axes never blur.
2. **Presence is a number, not names** — anonymity is a feature
   ([security.md](security.md) §5); "N active" updates on join/leave.
3. **No modals, no alerts** — everything is inline pills/labels; the only
   blocking interaction is the browser's native download/copy permission flow.
4. **The URL is the share button** — no invite dialog; "Share URL with
   `?room=name`" is printed in the footer.

## 5. UX anti-goals (scope)

No cursors/avatars, no user names, no markdown preview/rendering, no
rich-text formatting, no undo history UI, no mobile-specific layout beyond
responsive Bootstrap-free CSS. Each would extend the declared product
([plan.md](plan.md) §2, [decisions.md](decisions.md) ADR-CDE-1).
