# CDE — Project Plan

**Collaborative-Document-Editor-RealTime-** ("CollabDoc") — a lightweight
real-time collaborative document editor built with Node.js, Express, and
WebSockets (`ws`).

> Status: **Implemented & verified** — 8 integration tests over real
> HTTP+WebSockets green on Node 18 & 20, CI passing on every push. See
> [roadmap.md](roadmap.md) for future work and [decisions.md](decisions.md)
> for architectural reasoning.

---

## 1. Objectives

1. **Demonstrate real-time collaboration over raw WebSockets** — rooms,
   presence, and content sync implemented from first principles (no collab
   framework), small enough to read end-to-end.
2. **Make the collaboration semantics explicit and honest**: the sync model
   is server-authoritative full-document broadcast with last-write-wins on
   concurrent edits — documented as such, including what that means for
   simultaneous typing ([spec-engine.md](spec-engine.md) §2).
3. **Ship a working product surface**: a polished single-page client
   (rooms, presence, stats, downloads, reconnect) against a small server.

## 2. Scope

### In scope
- Server: in-memory room store, room-id sanitization, `init`/`presence`/
  `update`/`ping-pong` JSON protocol, per-document 500 KB cap, WebSocket
  `maxPayload` 1 MiB, room GC (empty + blank), graceful shutdown, `/health`.
- Client (static SPA): textarea editor, room join/presets, live presence
  count, word/char stats, copy/download (txt/md), auto-reconnect with
  backoff, selection-preserving remote updates, Tab indentation.
- Tests: 8 integration cases spawning the real server over real sockets.
- CI: `npm ci` + syntax check + tests on Node 18/20.

### Out of scope (explicitly)
- **Operational Transformation / CRDT** merge algorithms — concurrent edits
  resolve last-write-wins (documented; [decisions.md](decisions.md)
  ADR-CDE-1).
- **Persistence** — rooms live in memory; content is gone on restart.
- **Authentication/authorization, private rooms, TLS** — anyone with the
  room name can join ([security.md](security.md)).
- **Presence identities** (names/colors/cursors), comments, version history.
- **Horizontal scaling** — single process; rooms are process-local.

## 3. Functional requirements (as implemented)

| # | Requirement | Status | Verified by |
|---|---|---|---|
| FR-1 | HTTP health endpoint reports status + active room count | Implemented | `tests/server.test.js::test_GET /health reports ok status` |
| FR-2 | Static client page served with the editor UI | Implemented | `test_static client page is served` |
| FR-3 | Joining a room sends `init` (content, users, updatedAt) | Implemented | `test_join sends init...` |
| FR-4 | Edits broadcast to other clients in the room (not to sender) | Implemented | `test_edits broadcast...` |
| FR-5 | Presence updates on join (others' user count) | Implemented | same test (`presenceA` assertion) |
| FR-6 | Late joiner receives current document content | Implemented | `test_late joiner receives...` |
| FR-7 | `ping` → `pong` | Implemented | `test_ping gets pong` |
| FR-8 | Room ids sanitized (lowercase, charset-collapsed, ≤48) | Implemented | `test_room ids are sanitized` |
| FR-9 | Oversized edits truncated to 500 KB | Implemented | `test_oversized edits are truncated...` |
| FR-10 | Client auto-reconnects with backoff; URL reflects room | Implemented | client code (`connect()`/`close` handler; [spec-ux.md](spec-ux.md) §3) |

## 4. Non-functional requirements

| # | Requirement | Approach |
|---|---|---|
| NFR-1 | Small and readable | one server file (~165 lines), one client page |
| NFR-2 | Bounded resources | 500 KB/doc, 1 MiB WS frame cap, in-memory rooms only |
| NFR-3 | Deterministic, socket-real tests | per-socket message queues; server on ephemeral port; no sleeps in happy paths |
| NFR-4 | Reproducible installs | committed `package-lock.json`; CI uses `npm ci` |
| NFR-5 | CI-verified on Node 18 & 20 | matrix, fail-fast off |

## 5. Architecture at a glance

```mermaid
flowchart LR
    B1["Browser 1 (public/index.html)"] <-->|WS JSON| S["Node server (server.js)"]
    B2["Browser 2 (public/index.html)"] <-->|WS JSON| S
    S --> R[("In-memory rooms Map")]
    S --> H["GET /health"]
```

Details: [spec-backend.md](spec-backend.md) (protocol), [spec-data.md](spec-data.md)
(room store), [spec-engine.md](spec-engine.md) (sync semantics).

## 6. Milestones

| Milestone | Status |
|---|---|
| M1 — Server: rooms, protocol, caps, GC, shutdown | Done (initial) |
| M2 — Client SPA: editor, rooms, presence, stats, downloads, reconnect | Done (initial) |
| M3 — Hardening: `maxPayload`, bound-port logging, LICENSE, lockfile, npm test | Done (stabilization) |
| M4 — Integration test suite (8 cases) + CI on Node 18/20 | Done (stabilization) |
| M5 — Test-harness race fixes (per-socket message queues) | Done (stabilization) |
| M6 — Sticky sessions / horizontal scale story | Planned — [roadmap.md](roadmap.md) (documented boundary) |
| M7 — Optional persistence layer | Proposed (ADR-CDE-3) |

## 7. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Concurrent edits clobber (LWW) | documented semantics ([spec-engine.md](spec-engine.md) §2); init-on-join + broadcast-only-to-others reduce the window; OT/CRDT explicitly out of scope |
| Memory growth from abandoned rooms | GC: room deleted when last client leaves *and* content is blank; non-blank rooms intentionally persist (in-memory anyway) |
| Oversized frames exhausting memory | `maxPayload` 1 MiB at the WS layer + 500 KB app-layer cap |
| Test flakiness from message races | harness queues messages per socket (init never lost) — [commits.md](commits.md) §4 |
| Express major bump (4→5 via Dependabot) | tracked: lockfile updated, CI green; package.json range noted in [spec-delivery.md](spec-delivery.md) §6 |
