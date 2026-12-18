# Real-Time Collaborative Document Editor

A lightweight real-time collaborative document editor built with Node.js, Express, and WebSockets (`ws`).

**Status:** Available — verified by CI (integration tests over real HTTP +
WebSockets on Node 18 & 20). Licensed under MIT.

## Key Capabilities

- **WebSocket Synchronization** (`server.js`): Broadcasts document edits in real time across connected browser clients using `ws`.
- **Static Web Client** (`public/index.html`): Served via Express for instant browser-based collaborative editing.
- **Rooms & Presence**: named rooms (`?room=...`), sanitized server-side, with live collaborator counts and auto-reconnect in the client.
- **Safety**: 500 KB per-document cap, 1 MB WebSocket message cap, graceful SIGINT/SIGTERM shutdown.

## Architecture

```mermaid
flowchart LR
    C1["Browser Client 1 (public/index.html)"] <-->|WebSocket (ws)| Server["Node.js + Express Server (server.js)"]
    C2["Browser Client 2 (public/index.html)"] <-->|WebSocket (ws)| Server
```

## Quick Start

### Prerequisites
- Node.js 18.0.0+

### Run
```bash
npm install
npm start
```

### Test
```bash
npm test
```

CI runs the integration test suite (real server, real sockets: init/presence/
broadcast/late-join semantics, room sanitization, ping/pong, size caps) plus a
syntax check on Node 18 and 20.

## Tech Stack
- Node.js 18+, Express 4.21, `ws` 8.18, HTML/CSS/JavaScript.

## License
MIT — see [LICENSE](LICENSE).
