# Decisions (Architecture Decision Records)

Significant decisions with lasting consequences, newest last. Format:
context → decision → consequences → status. Verified against the code and CI
history before recording.

---

## ADR-CDE-1: Full-document sync with last-write-wins; no OT/CRDT

- **Status:** Accepted (initial design; reaffirmed 2026-12-19 with research)
- **Context:** Real-time collaboration has three textbook sync models: OT,
  CRDTs, and LWW full-document sync. The first two preserve concurrent
  intent; all three converge. OT/CRDT add an algorithmic layer that would
  dwarf the rest of the codebase.
- **Decision:** Server-authoritative full-document sync with LWW; broadcast
  to *others* only; init-on-join; client echo suppression.
- **Consequences:** (+) ~40 lines of sync logic; trivially testable;
  guaranteed convergence. (−) Concurrent typing in the same window loses the
  earlier editor's keystrokes — documented plainly everywhere
  ([spec-engine.md](spec-engine.md) §2; [research-log.md](research-log.md) R2
  confirms this is the known, inherent cost). Take-turns usage (the product's
  shape) keeps the window rare.
- **Related:** [plan.md](plan.md) §2 fences merge engines as plan-revision
  territory.

## ADR-CDE-2: Zero-build client; two dependencies; silent-ignore protocol

- **Status:** Accepted (initial; reaffirmed)
- **Context:** Alternatives: a bundler/framework client, a message-schema
  library, explicit error frames.
- **Decision:** One hand-written HTML page (no build); `express` + `ws` as
  the only runtime deps; malformed protocol messages are dropped silently
  (no error frames).
- **Consequences:** (+) Clone-and-run; nothing to compile; the client is a
  single extraction unit for any future i18n; the server stays auditable in
  one file. (−) No schema validation library (shape checks are hand-rolled —
  sufficient for four message types); third-party clients get no error
  feedback (extension point documented in [spec-backend.md](spec-backend.md) §3).
- **Related:** [spec-errors.md](spec-errors.md) §3, [spec-i18n.md](spec-i18n.md) §1.

## ADR-CDE-3: Optional room persistence (PROPOSED)

- **Status:** Proposed (2026-12-19, documentation pass)
- **Context:** Rooms are memory-only; a server restart erases every document.
  The URL-as-handle contract makes that surprising in practice.
- **Proposal:** Opt-in per-room snapshots — write-behind throttled on update,
  loaded on first join, env-flag gated, default off. Storage: plain files
  under `instance/rooms/` (no DB).
- **Consequences:** (+) Restarts stop being destructive; still zero external
  services. (−) Content at rest → a **privacy re-review** is mandatory with
  it ([privacy-policy.md](privacy-policy.md) §7); new failure modes (disk
  full, partial writes); test matrix grows.
- **Decision needed from:** repo owner. No action taken in this docs pass.

## ADR-CDE-4: Bound-port logging (enabling ephemeral-port testing)

- **Status:** Accepted (v1.1.0)
- **Context:** Tests want a real server on `PORT=0`, but the startup line
  printed the configured port — the harness couldn't discover the bound one.
- **Decision:** Log `server.address().port` after `listen`.
- **Consequences:** (+) Ephemeral-port tests (no fixed-port conflicts in CI);
  operators see the truth with `PORT=0`. (−) None.
- **Related:** [spec-ci.md](spec-ci.md) §3 (harness design).

## ADR-CDE-5: Test harness with per-socket message queues

- **Status:** Accepted (v1.1.0 — after two race-class failures)
- **Context:** The server sends `init` immediately on connection; a test that
  attaches its listener after `open` resolves can miss it — intermittently.
  Two CI failures traced to exactly this.
- **Decision:** `openSocket()` attaches the message handler at creation and
  queues frames; `recv()` drains the queue or waits. No sleeps.
- **Consequences:** (+) Deterministic tests; the suite is the protocol's
  executable spec. (−) Slightly more harness code than naive
  `ws.once('message')` — worth it; the naive version produced the flakiness
  that motivated this ADR.
- **Related:** [spec-ci.md](spec-ci.md) §3, [commits.md](commits.md) §4.

## ADR-CDE-6: Anonymous presence (no identities)

- **Status:** Accepted (initial; reaffirmed)
- **Context:** Presence could carry names/colors/cursors.
- **Decision:** Presence is an integer count only; no identity, no cursors.
- **Consequences:** (+) Nothing personal to store or leak; privacy policy
  stays trivial; UI stays one pill. (−) Collaborators can't tell who's who —
  accepted for a scratchpad; adding identities later would make the privacy
  policy and CSWSH posture live issues (both flagged in the roadmap's
  corresponding items).
- **Related:** [security.md](security.md) §5, [privacy-policy.md](privacy-policy.md) §3.
