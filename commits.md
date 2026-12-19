# Commits — Convention & History

Commit conventions plus the verified development history grounding
[changelog.md](changelog.md).

## 1. Convention

Conventional Commits style: `type: imperative summary` (lowercase, no
trailing period, ≤72 chars). Types: `feat`, `fix`, `test`, `ci`, `docs`,
`chore` (dependency-bump commits arrive via Dependabot with its own style,
e.g. `build(deps): bump express …` — recorded as-is).

## 2. Remote-first workflow note

Changes land via the GitHub Contents API (file-by-file commits); each push
triggers CI. The gate is the **final commit of a batch**; intermediate runs
reflect partial states. Same practice across this org's repos.

## 3. Verified history (v1.0.0 → v1.1.0)

### v1.0.0 — initial implementation (2026-12-18)
Server (rooms, protocol, caps, GC, shutdown), client SPA, no tests, CI =
syntax check only.

### v1.1.0 — tests, hardening, CI (2026-12-18)
| Commit | Message | Evidence |
|---|---|---|
| (batch) | fix: repair startup-breaking bugs… *(that batch was PFT; CollabDoc's batch below)* | — |
| (batch) | test: real-server integration suite (8 tests); harden ws maxPayload; report bound port; MIT LICENSE; README + npm test script | `5f0a9ea` `269546e` `dc129a0` `130cc34` `e6f73e5` |
| (batch) | chore: add package-lock.json for reproducible npm ci installs | `330b1dc` |
| (batch) | ci: run integration test suite + npm ci on Node 18 and 20 | `d817610` → intermediate failures while files landed (runs 50310801078/50310854559), **run [50316140806](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/runs/50316140806): success** |

Two CI failures during the batch were diagnosed and fixed within the batch:
the tests' `MISSING LOCAL` file-mapping issues and the harness race (init
frame missed before listeners attached) — resolved by the per-socket queue
design ([decisions.md](decisions.md) ADR-CDE-5).

### Post-release dependency event (2026-12-18)
| Commit | Message | Evidence |
|---|---|---|
| (Dependabot) | build(deps): bump express from 4.22.3 to 5.3.0 | **run [50316492835](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/runs/50316492835): success** — lockfile now at express 5.3.0; range reconciliation tracked ([changelog.md](changelog.md) §Changed) |

### Documentation restoration (2026-12-19)
`docs:` batch adding the 22-file documentation system with README
cross-links. Gate: CI (npm ci + syntax + 8 tests) must stay green after the
push.

## 4. Lessons encoded

1. **Real-server tests catch integration lies** — mocks would never have
   exercised the upgrade handshake, static serving, or init-immediately
   semantics; every protocol behavior in the docs has a live test.
2. **Fix harness races structurally, not with sleeps** — the per-socket
   queue (ADR-CDE-5) removed an entire flake class; `sleep()`-based
   synchronization was rejected for exactly this reason.
3. **Lockfile + `npm ci` = reproducible CI** — added in the same batch as the
   tests so the matrix measures the same tree Dependabot bumps.
4. **Dependency bumps run the full suite** — the express 5 lockfile bump was
   validated by CI before landing; range reconciliation is deliberately
   separated from the bump ([spec-delivery.md](spec-delivery.md) §6).

## 5. Documentation commits

Docs land as `docs:` commits. Docs-only batches must not touch `server.js`,
`public/`, `tests/`, or `package.json` — CI (8 tests + syntax) is the
no-regression guard on every docs push ([spec-ci.md](spec-ci.md)).
