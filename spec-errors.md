# Spec — Errors (spec-errors)

Error-handling model across the HTTP surface, the WebSocket protocol, and
the client.

## 1. Layered model

| Layer | Mechanism | User-visible result |
|---|---|---|
| HTTP routing | Express defaults | 404 for unknown paths |
| WS handshake | `ws` upgrade handling | normal close if server unavailable |
| WS frames | `maxPayload` | connection closed 1009 ("Message too big") |
| App protocol | silent-ignore contract | bad messages dropped, connection stays |
| Client UI | status pill + sync line | never a stack trace, never a modal |

## 2. HTTP errors

| Case | Response |
|---|---|
| Unknown path | Express 404 (default page) |
| Server down | browser shows its own error page; client app displays "Disconnected" + auto-reconnect |

`/health` cannot fail absent a process-level fault.

## 3. WS protocol error contract (silent-ignore)

Malformed input is **dropped, not acknowledged**:

| Case | Handling |
|---|---|
| Non-JSON frame | ignored (`JSON.parse` in try/catch) |
| JSON non-object (array/number) | ignored (`typeof message !== 'object'`) |
| Unknown `type` | ignored |
| `update` with missing/non-string `content` | ignored |
| Frame > 1 MiB | `ws` closes the connection (1009) — the one fatal frame error |

Rationale: clients are the project's own SPA; a vocabulary of "error frames"
would add surface without a consumer. Test-facing behaviors (caps,
sanitization) are asserted on their *effects*, not error replies
([decisions.md](decisions.md) ADR-CDE-2). If third-party clients ever become
a goal, an `error` message type is the extension point — noted in
[spec-backend.md](spec-backend.md) §3.

## 4. Connection lifecycle errors

| Case | Server behavior |
|---|---|
| Socket `error` event | same handler as `close`: remove from room, GC if empty+blank, broadcast presence |
| Duplicate disconnect (close + error both fire) | idempotent — membership check prevents double-processing |
| Broadcast to a half-open socket | `sendJson` checks `readyState === OPEN` first; a dead socket simply doesn't get the frame and is cleaned on its own close |
| Server shutdown | `wss.close()` completes; sockets receive a normal close → clients enter reconnect flow |

## 5. Client error behavior (UX contract)

| Case | User sees |
|---|---|
| Connection lost | status pill red "Disconnected"; sync line "Reconnecting..."; auto-retry 1 s→×1.5→10 s cap |
| Server restarted | reconnect joins the *current* room; fresh room if the server's memory was wiped — sync timestamps make the reset visible |
| Copy permission denied | falls back to legacy `select + execCommand('copy')` |
| Oversized paste | silently truncated on the server; the next broadcast shows everyone (including the paster) the trimmed text |
| Malformed room input | never an error — sanitized (`Weird!!` → `weird-`), fallback `general` |

Design rule: **the UI has no error states, only states** — connecting,
connected, disconnected, synced-at timestamps. For a zero-account scratchpad
tool this is honest and keeps the client logic tiny ([decisions.md](decisions.md) ADR-CDE-2).

## 6. Known gaps (documented, roadmap)

| Gap | Path |
|---|---|
| No user-facing message for rejected oversized *frames* (connection just closes 1009) | client reconnects; distinguishing close codes is a roadmap nicety |
| No server-side rate limiting feedback | ships with rate limiting ([roadmap.md](roadmap.md) §3) |
| No error frames in the protocol | extension point documented ([spec-backend.md](spec-backend.md) §3) |

## 7. Message/behavior change policy

The 8 integration tests pin the observable contract (init shape, broadcast
exclusion, cap exactness, sanitization). Changing any of these behaviors
without updating the asserting test in the same commit fails CI — same
discipline as the other projects in this org ([commits.md](commits.md) §4).
