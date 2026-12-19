# Spec — Delivery (spec-delivery)

Packaging, deployment, release process, and the scaling boundary.

## 1. Packaging shape

| Aspect | Value |
|---|---|
| Distribution | source repository (clone & `npm ci`) — declared form |
| Entry point | `node server.js` (`npm start`); `npm run dev` uses `node --watch` |
| Artifacts | `server.js`, `public/index.html` — no build/transpile step |
| Dependencies | `express`, `ws` (runtime); lockfile committed |
| Node | 18 / 20 (CI matrix); `engines: >=18` |
| Test deps | none — `node:test` is built in ([spec-ci.md](spec-ci.md)) |

No bundler, no TypeScript, no Dockerfile — zero-build is a feature
([decisions.md](decisions.md) ADR-CDE-2).

## 2. Configuration

| Knob | How |
|---|---|
| Port | `PORT` env (default 3000; `0` = ephemeral) |
| Everything else | constants in `server.js` (caps, limits) — [spec-backend.md](spec-backend.md) §5 |

No secrets exist (no auth/DB) — the only operational variable is the port.

## 3. Deployment patterns

| Pattern | Fit | Notes |
|---|---|---|
| Laptop / dev (primary) | `npm start` | ws:// localhost |
| Homelab behind reverse proxy | supported shape | proxy must pass `Upgrade`/`Connection` headers (standard WS guidance — [research-log.md](research-log.md) R1); TLS at the proxy → client already speaks `wss:` on https pages |
| Multi-instance | **not supported** | rooms are process-local; requires sticky sessions + shared store — documented boundary ([plan.md](plan.md) §2) |
| Container | trivial (node slim + `npm ci --omit=dev`) | not shipped (scope) |

## 4. Scaling boundary (explicit)

The supported shape is **one process**. Consequences, documented not hidden:
- `activeRooms` in `/health` describes that process only.
- Two instances behind a load balancer split room populations silently.
- Memory ceiling ≈ rooms × (content ≤ 500 KB + socket overhead).

If multi-instance is ever wanted: sticky sessions *and* a shared room store
(Redis pub/sub or similar) — a plan-revision-sized change
([decisions.md](decisions.md) ADR-CDE-1 companion).

## 5. Backup / persistence

Nothing persists by design. Content export paths: the client's Copy/
Download buttons; operator-level snapshotting is the proposed roadmap item
([roadmap.md](roadmap.md) §5, ADR-CDE-3).

## 6. Release process & dependency policy

1. CI green (Node 18/20, `npm ci`, syntax, 8 tests) — [spec-ci.md](spec-ci.md)
2. [changelog.md](changelog.md) updated; version bumped in `package.json`.
3. Tag + GitHub release (`vX.Y.Z`) with changelog notes.
4. **Dependencies:** Dependabot is active (it produced the express 4→5
   lockfile bump). Policy: lockfile bumps run CI automatically; *range*
   changes in `package.json` are reconciled deliberately (the express
   4→5 range reconciliation is tracked on the [roadmap](roadmap.md)
   maintenance bucket).

## 7. Compatibility

- Node 18 floor (uses `node:test`, `structuredClone`-free code paths, nullish
  coalescing — all 18-safe).
- Protocol: adding message types is additive; changing `init`/`update` field
  semantics is breaking (older cached clients would misbehave) — a MAJOR
  event per [changelog.md](changelog.md) policy.

## 8. Teardown

Stop the process; delete the checkout. No databases, no system state, no
scheduled jobs exist.
