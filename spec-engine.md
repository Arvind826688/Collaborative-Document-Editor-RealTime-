# Spec — Engine (spec-engine)

The collaboration engine: sync semantics, the broadcast model, and the
reasoning behind last-write-wins.

## 1. Components

| Piece | File | Responsibility |
|---|---|---|
| HTTP + static | `server.js` | serves `public/`, `/health` |
| WS server | `server.js` | upgrade on the same HTTP server, `maxPayload` 1 MiB |
| Room store | `server.js` | `Map<roomId, {content, clients, updatedAt}>` |
| Client app | `public/index.html` | editor, connection lifecycle, remote-apply |

## 2. Sync semantics (the honest section)

**Model: server-authoritative full-document sync, last-write-wins (LWW).**

- Each `update` message carries the client's **entire document** (not a
  diff/operation).
- The server replaces its copy wholesale and broadcasts the new full document
  to every *other* client.
- Clients replace their textarea content with the broadcast (preserving
  selection), so convergence is guaranteed: every client ends at the server's
  latest copy.
- Two clients typing **at the same instant** → the later message wins; the
  other's keystrokes in that window are lost. This is the classic LWW
  trade-off: correctness of convergence over preservation of concurrent
  intent ([research-log.md](research-log.md) R2 — OT/CRDT are the
  alternatives, both out of scope).

**Why LWW is the right call for this scope:** the engine stays ~40 lines,
needs no position mapping or tombstones, and the demo's collaboration pattern
(take turns, share a link) keeps the clobber window rare. The plan declares
it; the roadmap keeps merge engines out unless the plan is revised
([plan.md](plan.md) §2, [decisions.md](decisions.md) ADR-CDE-1).

**What reduces the clobber window in practice:**
1. Broadcast goes to *others* (not the sender) — the sender's own buffer is
   never overwritten by its own edit.
2. New joiners get `init` (current content) — no stale startup state.
3. The client skips sending while applying remote updates
   (`isRemoteUpdate` guard) — no echo loops.

## 3. Message flow

```mermaid
sequenceDiagram
    participant A as Client A
    participant S as Server
    participant B as Client B
    A->>S: WS connect ?room=notes
    S-->>A: init {content, users:1, updatedAt}
    B->>S: WS connect ?room=notes
    S-->>B: init {content, users:2}
    S-->>A: presence {users:2}
    A->>S: update {content:"v2"}
    S-->>B: update {content:"v2"}
    Note over A,B: converged on server copy
    B->>S: ping
    S-->>B: pong
    A->>S: (disconnect)
    S-->>B: presence {users:1}
```

Sequence verified end-to-end by the integration suite
(`test_edits broadcast to other clients in the room`,
`test_late joiner receives the current document content`).

## 4. Resource controls

| Control | Value | Effect |
|---|---|---|
| `maxPayload` | 1 MiB | `ws` closes oversized frames (1009) before app code runs |
| `MAX_CONTENT_LENGTH` | 500 KB | app-layer truncation of accepted documents |
| Room GC | empty + blank | bounds map growth from drive-by joins |
| Connection caps | none (documented) | roadmap item |

## 5. Connection lifecycle

- **Join:** parse + sanitize room id → get/create room → add socket → `init`
  → broadcast `presence` to others.
- **Disconnect/error:** remove socket; if room is empty+blank, GC it;
  otherwise broadcast the new presence count. `close` and `error` share one
  handler (idempotent via the membership check).
- **Server shutdown:** `wss.close()` → `server.close()` → exit 0 on SIGINT/
  SIGTERM; in-flight sockets drop (clients reconnect when a new process
  arrives — by design, content is lost).

## 6. Complexity

| Path | Cost |
|---|---|
| update | O(content length) serialize + O(clients) sends |
| join | O(1) map + O(clients) presence broadcast |
| GC | O(1) |

Full-document sync means bandwidth scales with document size × clients per
edit — acceptable at the declared scale; a diff-based protocol is the first
step if that ever hurts (still not OT/CRDT), noted for the roadmap's
debounce item companion ([roadmap.md](roadmap.md) §6).
