# README — Real-Time Collaborative Document Editor

[![CI](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-18%20%7C%2020-blue)
![License](https://img.shields.io/badge/license-MIT-green)

A lightweight real-time collaborative document editor built with Node.js,
Express, and WebSockets (`ws`).

**Status:** Available — verified by CI (integration tests over real HTTP +
WebSockets on Node 18 & 20). Licensed under MIT.

## Key Capabilities

- **WebSocket Synchronization** (`server.js`): broadcasts document edits in
  real time across connected browser clients using `ws`.
- **Rooms & Presence**: named rooms (`?room=...`), sanitized server-side,
  with live collaborator counts and auto-reconnect in the client.
- **Static Web Client** (`public/index.html`): served via Express — dark
  theme editor, word/char stats, copy to clipboard, download as `.txt`/`.md`.
- **Safety caps**: 500 KB per document, 1 MiB WebSocket frame limit.
- **Graceful lifecycle**: SIGINT/SIGTERM shutdown; empty blank rooms are
  garbage-collected.

Collaboration semantics: server-authoritative **full-document sync with
last-write-wins** on concurrent edits — deliberate and documented
([spec-engine.md](spec-engine.md) §2).

## Architecture

```mermaid
flowchart LR
    B1["Browser Client 1"] <-->|WS JSON| S["Node.js + Express server"]
    B2["Browser Client 2"] <-->|WS JSON| S
    S --> R[("In-memory rooms")]
```

## Quick Start

### Prerequisites
- Node.js 18.0.0+

### Run
```bash
npm install
npm start
```

Open http://localhost:3000 — the `general` room welcomes you. Share the URL
with `?room=your-room-name` to collaborate.

### Test
```bash
npm test
```

The suite (8 tests) spawns the real server on an ephemeral port and talks
real HTTP + WebSockets. CI runs the same suite plus a syntax check on Node 18
and 20 — [spec-ci.md](spec-ci.md).

## Wire protocol (summary)

| Direction | Message | Meaning |
|---|---|---|
| → server | `{"type":"update","content":"…"}` | replace the room document |
| ← client | `{"type":"init","content","users","updatedAt"}` | sent on join |
| ← clients | `{"type":"update","content","updatedAt"}` | broadcast of edits |
| ← clients | `{"type":"presence","users"}` | collaborator count changed |
| → server | `{"type":"ping"}` | liveness check |
| ← server | `{"type":"pong"}` | reply |

Full message semantics: [spec-backend.md](spec-backend.md) §3.

## Project Documentation

| Document | Purpose |
|---|---|
| [plan.md](plan.md) | Objectives, scope, requirements, milestones |
| [roadmap.md](roadmap.md) | Future work, in scope |
| [changelog.md](changelog.md) | Version history (Keep a Changelog) |
| [spec-backend.md](spec-backend.md) | Server routes, WS protocol, config |
| [spec-data.md](spec-data.md) | Room store & data lifecycle |
| [spec-engine.md](spec-engine.md) | Sync semantics (LWW) & broadcast model |
| [spec-ux.md](spec-ux.md) | Client UI flows & interaction design |
| [spec-visual.md](spec-visual.md) | Presentation standards |
| [spec-delivery.md](spec-delivery.md) | Packaging, deployment, scaling boundary |
| [spec-ci.md](spec-ci.md) | CI pipeline design |
| [spec-errors.md](spec-errors.md) | Error handling model |
| [spec-i18n.md](spec-i18n.md) | Localization posture |
| [spec-start.md](spec-start.md) | Getting-started guide |
| [security.md](security.md) | Threat model & WebSocket hardening |
| [privacy-policy.md](privacy-policy.md) | Data handling & privacy |
| [terms-of-service.md](terms-of-service.md) | Usage terms |
| [research-log.md](research-log.md) | Research sources & findings |
| [glossary.md](glossary.md) | Terminology |
| [decisions.md](decisions.md) | Architecture decision records |
| [commits.md](commits.md) | Commit conventions & history |
| [play-listing.md](play-listing.md) | Hands-on scenarios |

## Tech Stack

Node.js 18+, Express 4, `ws` 8.18, vanilla HTML/CSS/JavaScript (no build
step).

## License

MIT — see [LICENSE](LICENSE).
