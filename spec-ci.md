# Spec — CI (spec-ci)

Continuous integration design and the definition of green.

## 1. Pipeline (`.github/workflows/ci.yml`)

```yaml
triggers:  push → main, pull_request → main, workflow_dispatch
permissions: contents: read

jobs:
  test (matrix: node 18, 20, fail-fast: false)
    - checkout
    - setup-node
    - npm ci                # reproducible install from the lockfile
    - node --check server.js   # syntax gate
    - npm test              # node --test tests/ — 8 integration tests
```

Green run: [50316140806](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/runs/50316140806)
(both matrix jobs), plus Dependabot-driven runs also green (express bump).

## 2. Gates and why each exists

| Gate | Catches | Local equivalent |
|---|---|---|
| `npm ci` | lockfile/manifest drift | same |
| `node --check` | syntax errors that tests could miss if a file isn't imported | same |
| integration tests ×{18, 20} | protocol regressions; Node-version differences in `ws`/`http` behavior | `npm test` |

## 3. Test portfolio (8 tests, real sockets)

| Test | Asserts |
|---|---|
| `/health` | 200, `status: ok`, numeric `activeRooms` |
| static client | 200, contains "CollabDoc" + `<textarea` |
| join → init | `type/roomId/users/content` shape, users=1 |
| edit broadcast | sender excluded; other client receives exact content; presence count 2 on both sides |
| late joiner | receives current content (server state, not fresh) |
| ping/pong | round trip |
| room sanitization | `Weird!!Room__Name%20x` → `weird-room__name-x` |
| 500 KB cap | 600 KB update arrives truncated to exactly 500,000 chars |

Harness properties ([commits.md](commits.md) §4 lessons):
- Server spawned with `PORT=0`; bound port parsed from the startup line.
- **Per-socket message queues** — `recv()` never misses the immediate `init`
  frame (two race-class bugs were fixed this way).
- No sleeps in happy paths; bounded 5 s recv timeouts; server killed on
  teardown.

## 4. CI design decisions

- **Real server, no mocks** — the value is in the upgrade handshake, static
  serving, and broadcast semantics; mocking any of it would test the mock.
- **fail-fast: false** — both Node versions always report.
- **No deployment job** — tags/releases are manual ([spec-delivery.md](spec-delivery.md) §6).
- **No secrets** — `permissions: contents: read`; nothing to leak.

## 5. Hygiene rules

1. Main stays green; docs-only pushes included (the suite is the
   no-regression guard).
2. Protocol changes land with a matching test in the same batch
   ([commits.md](commits.md)).
3. Dependabot lockfile bumps: auto-merged only if CI is green (current
   practice: run observed green).

## 6. Extending CI (proposed, not promised)

| Candidate | Value | Cost |
|---|---|---|
| Node 22 matrix arm | forward-compat signal | trivial |
| Origin-validation tests | ship with roadmap §1 | small |
| Load smoke (N=50 clients) | catch broadcast hot spots | custom harness |

Tracked on the [roadmap](roadmap.md) maintenance bucket.
