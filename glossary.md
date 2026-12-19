# Glossary

Terms as used in this project's documentation.

## Real-time & collaboration

**WebSocket (WS)** — bidirectional, persistent TCP-based protocol (RFC 6455)
carrying the app's JSON messages; upgraded from the same HTTP server/port.

**Room** — a named, in-memory document plus the set of connected clients;
identified by a sanitized id and shared via URL (`?room=name`).

**Presence** — the live collaborator count broadcast on join/leave
(anonymous — no identities by design).

**Last-write-wins (LWW)** — the sync model: a full-document update replaces
the server copy; concurrent edits resolve to the latest message, losing the
earlier one ([spec-engine.md](spec-engine.md) §2; OT/CRDT are the
alternatives, out of scope).

**Full-document sync** — every update carries the entire document (not a
diff); simple, bandwidth-heavier, always convergent.

**Server-authoritative** — the server's copy is the single source of truth;
broadcasts carry that copy.

**Echo suppression** — the client's `isRemoteUpdate` guard: updates applied
from the server are not re-sent.

**Late joiner** — a client connecting after edits happened; receives the
current content in `init` (tested).

**Backpressure** — flow control so fast producers can't exhaust server
memory; partially addressed by frame caps, further by roadmap rate limits.

## Protocol

**`init`** — server→client on join: `{roomId, content, users, updatedAt}`.

**`update`** — client→server (full content) and server→clients (broadcast).

**`presence`** — server→clients: `{roomId, users}` on membership changes.

**`ping` / `pong`** — client→server liveness probe and its reply.

**`maxPayload`** — `ws` option capping frame size (1 MiB); oversized frames
are rejected with close code 1009.

**Close code 1008 / 1009** — policy violation / message-too-big WebSocket
close codes (1009 is what `ws` emits on `maxPayload` breach; 1008 is the
conventional policy code the roadmap's limits would use).

**Silent-ignore contract** — malformed protocol messages are dropped without
error frames ([spec-errors.md](spec-errors.md) §3).

**Room sanitization** — trim → lowercase → `[^a-z0-9_-]`→`-` → collapse →
trim dashes → clamp 48 → fallback `general`.

**Room GC** — deleting a room when its last client leaves *and* its content
is blank.

## Infrastructure

**App factory / SPA** — here: the client is a single hand-written HTML page
("single-page application") with inline CSS/JS — no build step.

**`npm ci`** — reproducible install strictly from `package-lock.json` (CI
uses it; `npm install` refreshes the lockfile).

**`node --test`** — Node's built-in test runner (no test dependency).

**Message queue (test harness)** — per-socket inbound buffer so `recv()`
never misses a frame the server sent before the test listened
([spec-ci.md](spec-ci.md) §3).

**CSWSH** — Cross-Site WebSocket Hijacking: a malicious site opening a WS to
your server riding the victim's credentials; blocked by Origin allowlists
([security.md](security.md) §2, roadmap §1).

**Origin allowlist** — checking the handshake's `Origin` header against
trusted values in the `upgrade` event (OWASP's recommended pattern).

**Sticky sessions** — load-balancer affinity required for multi-instance WS
deployments; absent here, single-process is the supported shape
([spec-delivery.md](spec-delivery.md) §4).

**ADR** — architecture decision record ([decisions.md](decisions.md)).
