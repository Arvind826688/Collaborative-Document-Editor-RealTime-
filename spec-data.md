# Spec — Data (spec-data)

The in-memory room store: what exists, how long it lives, and its limits.

## 1. Data model

```js
// server.js
const rooms = new Map();  // roomId -> room

room = {
  content: string,      // full document text (server-authoritative)
  clients: Set<ws>,     // live connections in the room
  updatedAt: number,    // Date.now() of the last accepted update
}
```

- **Keyed by sanitized room id** (≤48 chars, `[a-z0-9_-]`, fallback
  `general`) — sanitization happens once at connection time; the client
  applies the identical function so URLs match ([spec-backend.md](spec-backend.md) §4).
- One special case: the `general` room is seeded with welcome content on
  first creation; every other room starts blank.

## 2. Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Active: first client joins (getOrCreateRoom)
    Active --> Active: updates (content/updatedAt refresh)
    Active --> GC: last client leaves AND content === ""
    Active --> [*]: process exit (everything lost)
    GC --> [*]: rooms.delete(roomId)
```

- **Creation:** implicit on first join.
- **Deletion (GC):** only when the room is simultaneously empty *and* blank —
  a room with any content survives (it's still reachable by URL), by design:
  the URL is the persistence contract within a server lifetime.
- **Process exit:** everything is lost — in-memory is the declared model
  ([plan.md](plan.md) §2); restart wipes all rooms ([decisions.md](decisions.md)
  ADR-CDE-1). The optional snapshot layer is a proposed roadmap item
  ([roadmap.md](roadmap.md) §5, ADR-CDE-3).

## 3. Document constraints

| Constraint | Value | Layer |
|---|---|---|
| Max document size | 500,000 chars | app (`MAX_CONTENT_LENGTH`, longer updates truncated) |
| Max WS frame | 1 MiB | `ws` `maxPayload` (oversized → connection closed by `ws` with 1009) |
| Max rooms / clients per room | unbounded | documented scaling boundary ([spec-delivery.md](spec-delivery.md) §4); per-room cap on the roadmap |
| Content type | plain text (string) | the client renders it in a `<textarea>`; no rich text in scope |

## 4. Data flow (authoritative copy)

1. Client sends `update {content}` → server truncates to the cap →
   `room.content = nextContent`, `room.updatedAt = now`.
2. Server broadcasts the **new authoritative content** to every other client.
3. Clients apply via `applyRemoteContent` (selection-preserving) — the
   server's copy is the single source of truth.
4. A joining client receives the authoritative copy in `init`.

Consequence (documented): two clients editing simultaneously produce
last-write-wins — the loser's keystrokes vanish from the shared copy
([spec-engine.md](spec-engine.md) §2). The init-on-join + broadcast-to-others
design keeps the window small in normal use.

## 5. Sensitive-data posture

- Content is **never logged** (server logs only the startup line and shutdown).
- Nothing leaves the process: no DB, no external calls, no telemetry
  ([privacy-policy.md](privacy-policy.md) §3).
- Room ids are user-visible in URLs — don't treat them as secrets
  ([security.md](security.md) §5).

## 6. Backup / export

- **By design:** the client's Copy / Download .txt / Download .md buttons are
  the export path ([spec-ux.md](spec-ux.md) §3).
- Operator-level: none shipped (in-memory); the roadmap's snapshot option is
  the persistence path if wanted.
