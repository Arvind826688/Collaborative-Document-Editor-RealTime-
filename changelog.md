# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] — 2026-12-18

### Added
- **Integration test suite** — 8 `node:test` cases over the real server and
  real WebSockets (no mocks): health endpoint, static client serving,
  init/presence semantics, edit broadcast, late-joiner state, ping/pong, room
  sanitization, 500 KB cap. Harness queues messages per socket so the
  server's immediate `init` frame is never missed.
- **WebSocket `maxPayload` cap (1 MiB)** — bounds memory from oversized
  frames at the protocol layer (`ws` option), complementing the 500 KB
  app-layer document cap.
- **Bound-port logging** — server prints its actual bound port, enabling
  `PORT=0` (ephemeral) usage; the test harness relies on it.
- **`npm test` script** (`node --test tests/`).
- **`package-lock.json`** — reproducible installs; CI switched to `npm ci`.
- **LICENSE** — MIT file at the root (matches the package metadata).
- Documentation system (22 files) and CI badge.

### Fixed
- **`PORT=0` misreported** — server logged the configured port rather than
  the bound one; now reads `server.address().port`.

### Changed
- README: testing instructions, capability notes (rooms/presence/reconnect,
  safety caps), documentation index.
- CI: matrix on Node 18 & 20, `npm ci`, syntax check, full suite
  ([50316140806](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/runs/50316140806) green).

### Dependency events (recorded as-is)
- Dependabot bumped **express 4.22.3 → 5.3.0** in the lockfile (run
  [50316492835](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/runs/50316492835)
  green). `package.json` still declares `^4.21.2` — reconciling the range is
  tracked on the [roadmap](roadmap.md) maintenance bucket; no code relied on
  Express APIs that changed in 5.x (static file serving + one JSON route).

## [1.0.0] — 2026-12-18 (initial implementation)

### Added
- Server: in-memory room store; room-id sanitization (charset, length,
  fallback `general`); `init`/`presence`/`update`/`ping-pong` JSON protocol;
  500 KB per-document cap; room GC when last client leaves with blank
  content; graceful SIGINT/SIGTERM shutdown; `/health`.
- Client SPA (`public/index.html`): dark-theme editor, room join + presets
  (general/notes/brainstorm), live presence count, word/char stats, copy +
  download (txt/md), auto-reconnect with exponential backoff (1 s → 10 s cap),
  selection-preserving remote updates, Tab-to-indent, room in URL.
- Static serving via Express; WebSocket upgrade on the same HTTP server.

[1.1.0]: https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/releases/tag/v1.0.0
