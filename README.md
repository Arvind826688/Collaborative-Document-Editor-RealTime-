# Real-Time Collaborative Document Editor

A lightweight real-time collaborative document editor built with Node.js, Express, and WebSockets (`ws`).

**Status:** Available (Node.js 18+ local server)

## Key Capabilities

- **WebSocket Synchronization** (`server.js`): Broadcasts document edits in real time across connected browser clients using `ws`.
- **Static Web Client** (`public/index.html`): Served via Express for instant browser-based collaborative editing.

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

## Tech Stack
- Node.js 18+, Express 4.21, `ws` 8.18, HTML/CSS/JavaScript.

## License
No `LICENSE` file is present at the repository root (note: `package.json` declares `"license": "MIT"`).