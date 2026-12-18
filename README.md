# CollabDoc — Real-Time Collaborative Document Editor

A lightweight, self-contained real-time collaborative document editor built with **Node.js**, **Express**, and **WebSockets (`ws`)**.

## Features

- **Real-Time Sync**: Edits broadcast immediately to all connected collaborators in the same room via WebSockets.
- **Room-Based Collaboration**: Switch between preset rooms (`general`, `notes`, `brainstorm`) or create any custom room and share `?room=your-room` links.
- **Live Presence & Status**: Displays WebSocket connection state, active collaborator count per room, word/character count, and last sync timestamp.
- **Export & Copy**: One-click copy to clipboard and download as `.txt` or `.md`.
- **Auto-Reconnect**: Automatically reconnects with backoff if the WebSocket connection drops.

## Project Structure

```text
.
├── package.json        # Dependencies (express, ws) & npm scripts
├── server.js           # Express static server + WebSocket room & broadcast server
├── public/
│   └── index.html      # Single-page collaborative editor UI
├── .gitignore
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) **v18+**

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in two or more browser tabs (or share the URL with `?room=my-doc`) to test real-time collaboration.

To run on a custom port:

```bash
PORT=8080 npm start
```

## WebSocket Protocol

Clients connect to `ws://<host>/?room=<roomId>`.

- **Server -> Client (`init`)**: `{ type: "init", roomId, content, users, updatedAt }`
- **Server -> Client (`update`)**: `{ type: "update", roomId, content, updatedAt }`
- **Server -> Client (`presence`)**: `{ type: "presence", roomId, users }`
- **Client -> Server (`update`)**: `{ type: "update", content }`
