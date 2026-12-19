# Research Log

Sources consulted and findings applied during the documentation restoration
(2026-12-19). Format: what was researched → what was learned → where it
landed.

## R1 — WebSocket security (authoritative, fetched in full)

**Source:**
- [OWASP WebSocket Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html)

**Findings applied:**
- **CSWSH is the headline WebSocket risk** (browsers attach credentials to
  handshakes; Gitpod 2023 incident cited by OWASP). CollabDoc has no
  credentials today, so the risk is prospective — but the fix is designed
  now: Origin allowlist in the HTTP `upgrade` event (ws's documented
  pattern), not `verifyClient` → roadmap §1 with a test strategy.
- **`maxPayload` is the OWASP-recommended DoS bound** — the v1.1.0 addition
  matches the cheat sheet's exact recommendation; documented in
  [security.md](security.md) §3 with the OWASP framing.
- **`perMessageDeflate` compression** carries CRIME/BREACH-class risks —
  recorded as a one-liner hosting hardening item (no secrets exist today, so
  it's not urgent; [security.md](security.md) §6).
- **Heartbeat/pong reaping** is the OWASP-documented dead-connection control —
  roadmap §2 (the client already pings; the server doesn't yet reap).
- **Rate limiting (~100 msgs/min) and connection caps** are the stated
  baselines → roadmap §3–4.
- **Origin/upgrade placement for Node `ws`:** validate in the server's
  `upgrade` event, avoid `verifyClient` — exact implementation note recorded
  for whoever picks up roadmap §1.

## R2 — LWW vs OT vs CRDT (the sync-model decision)

**Sources:**
- [Taskade – OT vs CRDT in 2026](https://www.taskade.com/blog/ot-vs-crdt)
- [dev.to – OT and CRDTs for real-time collaboration](https://dev.to/arghya_majumder/operational-transformation-ot-and-crdts-real-time-collaboration-systems-kdd)
- [Big Iron – CRDT vs OT: how collaborative editing actually works](https://www.bigiron.cc/guides/crdt-vs-ot-how-real-time-collaborative-editing-actually-works)
- [Tom's site – Deciding between CRDTs and OT](https://thom.ee/blog/crdt-vs-operational-transformation/)

**Findings applied:**
- Every source converges: concurrent text edits resolved by LWW produce
  **lost keystrokes/garbled positions** — "last write wins is data loss".
- CollabDoc's model **is** LWW full-document sync; the docs therefore state
  it plainly, scope it (take-turns collaboration keeps the window rare), and
  fence OT/CRDT as plan-revision territory ([spec-engine.md](spec-engine.md)
  §2, [plan.md](plan.md) §2, [decisions.md](decisions.md) ADR-CDE-1).
- The mitigation trio already in the design (broadcast-to-others only,
  init-on-join, echo suppression) is documented as *reducing the window*,
  not eliminating it — honest framing.

## R3 — Privacy obligations for self-hosted/OSS

**Sources:**
- [TermsFeed – Will GDPR affect open-source projects?](https://www.termsfeed.com/blog/gdpr-open-source/)
- [GDPR.eu – privacy notice guidelines](https://gdpr.eu/privacy-notice/)

**Findings applied:**
- Processing-activities framing: an ephemeral, anonymous, no-logs tool gives
  users controller/processor status over their own content — the privacy
  policy's structure (app data vs. repository infrastructure; rights =
  inspect/export/erase on your own instance) follows it
  ([privacy-policy.md](privacy-policy.md) §3, §5).

## R4 — Project's own CI/test evidence (verified, not assumed)

**Sources:**
- Repo tree, `server.js`, `tests/server.test.js`, `.github/workflows/ci.yml`
  (fetched), run history.

**Findings applied:**
- Run history shows **Dependabot bumped express 4.22.3 → 5.3.0** with green
  CI, while `package.json` still declares `^4.21.2` — recorded as-is in the
  changelog with the reconciliation tracked on the roadmap; the changelog
  also notes *why* the bump is safe (static serving + one JSON route, no
  changed-API usage).
- Test-harness design (per-socket queues; PORT=0 parsing) verified from the
  test file and documented in [spec-ci.md](spec-ci.md) §3 — the two
  race-class fixes are part of the project's history ([commits.md](commits.md) §4).

## Accuracy checks performed during restoration

- Verified `sanitizeRoomId` behavior by reading the function (and the test
  asserting `weird-room__name-x`) before documenting examples — the doc's
  example is the test's literal case.
- Verified the room-GC condition (empty **and** blank) from source before
  describing lifecycle ([spec-data.md](spec-data.md) §2).
- Verified the client's reconnect/backoff constants (1 s → ×1.5 → 10 s cap)
  from `index.html` before quoting them ([spec-ux.md](spec-ux.md) §3).

## Open questions raised (tracked, not decided)

1. Origin allowlist default (same-origin only?) — affects embedding use
   cases; part of roadmap §1's implementation note.
2. Persistence (ADR-CDE-3) would trigger a privacy re-review (content at
   rest) — flagged in [privacy-policy.md](privacy-policy.md) §7.
