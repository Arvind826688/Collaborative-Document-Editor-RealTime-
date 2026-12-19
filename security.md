# Security (security.md)

Threat model and hardening for CollabDoc — an **unauthenticated,
unencrypted, multi-user real-time service**. Posture: safe for personal/
trusted use on localhost or a private network; every exposure beyond that is
a deliberate risk decision documented here.

## 1. Security stance (plain statement)

Anyone who can reach the server can join **any room by name** and read/write
its content. There are no accounts, no private rooms, no TLS, no rate
limits, and no origin checks today. This is the declared scope
([plan.md](plan.md) §2): the project demonstrates rooms/presence/sync, not
access control. The implemented controls below are real; the accepted gaps
(§6) are the ones that matter when exposing it.

## 2. Threat model (STRIDE-lite, WebSocket-aware)

Per the [OWASP WebSocket Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html)
([research-log.md](research-log.md) R1):

| Threat | Vector | Status |
|---|---|---|
| **Cross-Site WebSocket Hijacking (CSWSH)** | malicious page opens `ws://yourserver/?room=x`; browser sends credentials automatically (none here — but any future cookie/auth makes this live) | **Accepted today; top roadmap item** — Origin allowlist in the `upgrade` path ([roadmap.md](roadmap.md) §1) |
| Spoofing | no identity — "users" are anonymous sockets | **Accepted** (scope) |
| Tampering | any client overwrites the shared document (LWW) | **Accepted** — that *is* the collaboration model ([spec-engine.md](spec-engine.md) §2) |
| Information disclosure | room content readable by anyone with the room id; plaintext `ws://` (client upgrades to `wss:` automatically on https pages) | **Accepted** for trusted networks; TLS via reverse proxy when hosted ([spec-delivery.md](spec-delivery.md) §3) |
| DoS | frame floods, oversized frames, connection exhaustion, room sprawl | **Partially mitigated** — `maxPayload` 1 MiB, 500 KB doc cap; rate/occupancy limits are roadmap items |
| Elevation of privilege | no roles | n/a |

## 3. Implemented controls (verified)

| Control | Implementation | Verification |
|---|---|---|
| Frame-size bound | `ws` `maxPayload: 1 MiB` — oversized frames closed (1009) before app code | option in `server.js`; cap behavior tested at app layer |
| Document cap | 500 KB truncation on accepted updates | `test_oversized edits are truncated to the safety cap` |
| Input shape validation | JSON.parse + object check + type/field checks; malformed → ignored | protocol contract ([spec-errors.md](spec-errors.md) §3) |
| Safe JSON parsing | `JSON.parse` only — never `eval` | code audit surface: 1 server file |
| Room-id sanitization | charset/length/normalization — room ids can't carry path/URL tricks into logs or the Map keys | `test_room ids are sanitized` |
| Bounded broadcast | sends only to `readyState === OPEN` peers; no fan-out to dead sockets | broadcast helper |
| No persistence of user content | memory only — nothing written to disk, nothing logged | [spec-data.md](spec-data.md) §5 |
| Static-only HTTP surface | Express serves `public/` + `/health`; no user-content-bearing HTTP routes | route map ([spec-backend.md](spec-backend.md) §2) |

## 4. XSS analysis (client)

Document content renders **only** inside a `<textarea>` `value` — the one
HTML context where text cannot execute. The page sets no `innerHTML` from
content; downloads are Blob URLs of the raw text. Room ids are sanitized to
`[a-z0-9_-]` before use in any string. The main remaining client surface is
future features — any new DOM insertion of content must keep the textarea-
value discipline (noted in [spec-ux.md](spec-ux.md) §5).

## 5. Privacy-adjacent security notes

- No logs of content or room ids (server logs two lines total).
- Room ids appear in URLs — shareable by design, **not secrets**; anyone with
  the URL has edit access.
- `/health` discloses only a room *count*; a room-name listing would be
  disclosure and is gated behind an opt-in flag proposal
  ([roadmap.md](roadmap.md) §7).

## 6. Accepted gaps (explicit, roadmap-linked)

| Gap | Why accepted | Path |
|---|---|---|
| No Origin validation (CSWSH) | no credentials exist to hijack *today*; becomes critical the moment auth/cookies are added | [roadmap.md](roadmap.md) §1 (design ready) |
| No rate limiting / occupancy caps | trusted-network posture | roadmap §3–4 |
| No server-side dead-connection reaping | relies on TCP/WS error events | roadmap §2 |
| No TLS in-app | proxy pattern documented | [spec-delivery.md](spec-delivery.md) §3 |
| No `perMessageDeflate: false` | compression-CRIME-class risk applies to secrets; none exist here | one-liner when hosted (OWASP §Framework guidance) |
| Unbounded rooms/clients | single-process, educational scale | roadmap §4 |

## 7. Supply chain

Two runtime deps (express, ws), lockfile committed, CI installs via `npm ci`,
Dependabot active (express bump ran green). `ws` historically had DoS/RCE
advisories — keeping it current is the OWASP-documented control, and
Dependabot covers it ([research-log.md](research-log.md) R1).

## 8. Reporting

Personal educational project — no bounty/SLA. Open an issue at
https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/issues;
for anything sensitive, say so in the issue and the maintainer will follow
up. "Anyone with the URL can read and write a room" is a documented property
(§2), not a disclosure-worthy bug.
