# Roadmap

Future work for **CollabDoc**, strictly within the declared scope: a
lightweight real-time collaborative editor with rooms, presence, and
full-document sync. Items close gaps within that scope; anything that turns
it into a production collaboration platform (OT/CRDT, persistence backends,
auth systems) is a plan revision, not an addition.

Legend: 🔎 researched (see [research-log.md](research-log.md)) · 🧪 test strategy known · 📄 spec exists

## Next (v1.1.0) — operational hardening

### 1. Origin validation (CSWSH defense) 🔎🧪📄
OWASP's WebSocket cheat sheet flags Cross-Site WebSocket Hijacking as the
top WebSocket risk: browsers attach cookies to handshakes, and this server
currently accepts any Origin. Add an allowlist check in the HTTP `upgrade`
path (`ws`'s recommended pattern — validate in the `upgrade` event, not
`verifyClient`), defaulting to same-origin.
- Tests: connection from a spoofed foreign Origin rejected (1008); same-
  origin/absent-origin accepted.
- Keeps the app usable from other tabs while blocking cross-site hijacks.
- Rationale + sources: [research-log.md](research-log.md) R1.

### 2. Heartbeat/keepalive (dead-connection reaping) 🔎🧪
The client pings; the server answers pong — but the server never checks for
silence, so dead TCP peers linger until they error. Add server-side liveness:
ping clients on an interval, terminate on missed pong/timeout.
- Tests: simulated dead socket reaped; presence count drops.
- OWASP frames this as DoS hygiene (§ DoS Protection).

### 3. Rate limiting on updates 🧪
Flood protection: per-connection message budget (e.g. 100 msgs/min, excess →
close 1008). Cheap in-process counter; pairs with the existing frame cap.
- Tests: burst beyond budget closes the socket.

### 4. Room occupancy limit 🧪
Cap clients per room (e.g. 16) with a clear close reason — protects memory
and keeps presence counts meaningful. Configurable constant.
- Tests: 17th joiner rejected with close code.

## Later (v1.2.0) — collaboration quality (still full-doc sync)

### 5. Persistence option (ADR-CDE-3, proposed) 📄
Optional on-disk snapshot per room (write-behind on update throttle, load on
first join) — makes restarts non-destructive without adopting a database.
Behind an env flag; default off preserves current behavior.

### 6. Editor niceties 🧪
- Debounced sends (e.g. 150 ms) to cut update volume on fast typists — pure
  client change; protocol unchanged.
- "Saved remotely" indicator using `updatedAt` deltas already in the
  protocol.

### 7. Room listing on `/health` (opt-in) 📄
`?verbose=1` returning room ids + user counts, for operators — behind a
flag since it discloses room names ([security.md](security.md) §5).

## Explicitly out of scope (do not add without a plan revision)

OT/CRDT merge engines · user accounts/identity in rooms · cursors & live
presence avatars · version history/diffs · TLS termination in-app (use a
proxy) · horizontal scaling/sharded rooms · mobile clients.

Scaling note (documented boundary): multi-instance deployment requires
sticky sessions **and** a shared room store — neither exists, so
[spec-delivery.md](spec-delivery.md) §4 documents single-process as the
supported shape.

## Release checklist (every version)

1. CI green (`npm ci`, syntax, 8 tests on Node 18/20) — [spec-ci.md](spec-ci.md)
2. [changelog.md](changelog.md) updated (Keep a Changelog)
3. Version bumped in `package.json`; README status line refreshed
4. [commits.md](commits.md) convention respected; docs cross-links intact
