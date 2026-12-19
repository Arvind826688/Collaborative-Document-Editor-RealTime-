# Spec — Backend Services & APIs (spec-backend)

Server surfaces: HTTP routes, the WebSocket protocol, configuration, and
environment.

## 1. Process model

Single Node process (`node server.js`): an `http.Server` carrying
- Express `app` (static files + `/health`), and
- a `ws` `WebSocketServer` in `server` mode (same port, upgrade handshake).

`PORT` env var (default 3000; `0` = ephemeral — startup logs the bound port).
`NODE_ENV` is not consulted; there is exactly one mode.

## 2. HTTP surface

| Route | Response |
|---|---|
| `GET /…` (static) | `public/index.html` + assets (Express static middleware) |
| `GET /health` | `{"status":"ok","activeRooms":<count>}` — room count = live rooms in the Map |

No other HTTP endpoints; there is no REST API for room content by design
(WebSockets are the only content path — keeps one authoritative channel).

## 3. WebSocket protocol

Transport: JSON text frames on `ws://…/?room=<id>`.

### Client → Server
| `type` | Fields | Semantics |
|---|---|---|
| `update` | `content: string` (required) | replace the room document; truncated to 500 KB; broadcast to others |
| `ping` | — | server replies `pong` |

Invalid JSON, non-object payloads, unknown types, and `update` without a
string `content` are **silently ignored** (no error frame — the client can't
do anything with them; keeps the protocol minimal). Documented as the
error-handling contract in [spec-errors.md](spec-errors.md) §3.

### Server → Client
| `type` | Fields | When |
|---|---|---|
| `init` | `roomId, content, users, updatedAt` | immediately on connect (before any broadcast) |
| `update` | `roomId, content, updatedAt` | on every accepted edit (to others) |
| `presence` | `roomId, users` | on join (to others) and on disconnect (to remaining) |
| `pong` | — | reply to `ping` |

Frames larger than 1 MiB are rejected by `ws` (`maxPayload`) with close code
1009 — the app layer never sees them.

## 4. Room-id sanitization (server + client implement the identical function)

```
raw → trim → lowercase → [^a-z0-9_-] → '-' → collapse '-' runs
    → strip leading/trailing '-' → clamp 48 chars → fallback 'general'
```

Examples: `"Weird!!Room__Name%20x"` → `weird-room__name-x`; `"///"` →
`general`. The room id is URL-safe by construction and tested
(`test_room ids are sanitized`).

## 5. Configuration

| Knob | Source | Default |
|---|---|---|
| Port | `PORT` env | 3000 |
| Doc cap | `MAX_CONTENT_LENGTH` constant | 500,000 chars |
| WS frame cap | `maxPayload` option | 1 MiB |
| Room-id length | constant in `sanitizeRoomId` | 48 |
| Welcome content | constant for the `general` room | markdown welcome text |

No secrets, no external services, no config files
([decisions.md](decisions.md) ADR-CDE-2).

## 6. Dependencies

| Package | Declared | Role |
|---|---|---|
| `express` | `^4.21.2` (lockfile bumped to 5.3.0 by Dependabot — see [changelog.md](changelog.md)) | static serving |
| `ws` | `^8.18.0` | WebSocket server + client (tests) |

`ws` is used per the OWASP Node.js guidance surface (`maxPayload`; origin
validation belongs in the `upgrade` event when added — [roadmap.md](roadmap.md) §1).

## 7. Observability & lifecycle

- **Logs:** startup line only (with bound port) + shutdown line. No
  per-message logging — privacy by omission ([privacy-policy.md](privacy-policy.md) §3).
- **Health:** `GET /health` for process supervision; WS liveness via client
  `ping` (server-side reaping is a roadmap item).
- **Shutdown:** SIGINT/SIGTERM → `wss.close()` → `server.close()` → exit 0.
  Clients experience a normal close and auto-reconnect when a server returns.
