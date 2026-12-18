const http = require('http');
const path = require('path');
const express = require('express');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = Number(process.env.PORT) || 3000;
const MAX_CONTENT_LENGTH = 500_000; // 500 KB safety cap per document

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    activeRooms: rooms.size,
  });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, maxPayload: 1024 * 1024 });

/**
 * In-memory room store:
 * roomId -> { content: string, clients: Set<WebSocket>, updatedAt: number }
 */
const rooms = new Map();

function sanitizeRoomId(raw) {
  const cleaned = String(raw || 'general')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return cleaned || 'general';
}

function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) {
    const initialContent =
      roomId === 'general'
        ? '# Welcome to CollabDoc\n\nStart typing here — anyone in the "general" room will see your edits in real time.\n\nTry opening this page in another tab or sharing ?room=your-room-name!'
        : '';
    rooms.set(roomId, {
      content: initialContent,
      clients: new Set(),
      updatedAt: Date.now(),
    });
  }
  return rooms.get(roomId);
}

function sendJson(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room, payload, excludeClient = null) {
  const serialized = JSON.stringify(payload);
  for (const client of room.clients) {
    if (client !== excludeClient && client.readyState === WebSocket.OPEN) {
      client.send(serialized);
    }
  }
}

wss.on('connection', (ws, req) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const roomId = sanitizeRoomId(requestUrl.searchParams.get('room'));
  const room = getOrCreateRoom(roomId);

  room.clients.add(ws);

  // Send initial document state and current user count to the joining client
  sendJson(ws, {
    type: 'init',
    roomId,
    content: room.content,
    users: room.clients.size,
    updatedAt: room.updatedAt,
  });

  // Notify other clients in the room about the updated collaborator count
  broadcastRoom(
    room,
    {
      type: 'presence',
      roomId,
      users: room.clients.size,
    },
    ws
  );

  ws.on('message', (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (!message || typeof message !== 'object') return;

    if (message.type === 'ping') {
      sendJson(ws, { type: 'pong' });
      return;
    }

    if (message.type === 'update' && typeof message.content === 'string') {
      const nextContent =
        message.content.length > MAX_CONTENT_LENGTH
          ? message.content.slice(0, MAX_CONTENT_LENGTH)
          : message.content;

      room.content = nextContent;
      room.updatedAt = Date.now();

      broadcastRoom(
        room,
        {
          type: 'update',
          roomId,
          content: room.content,
          updatedAt: room.updatedAt,
        },
        ws
      );
    }
  });

  const handleDisconnect = () => {
    if (!room.clients.has(ws)) return;
    room.clients.delete(ws);

    if (room.clients.size === 0 && room.content === '') {
      rooms.delete(roomId);
      return;
    }

    broadcastRoom(room, {
      type: 'presence',
      roomId,
      users: room.clients.size,
    });
  };

  ws.on('close', handleDisconnect);
  ws.on('error', handleDisconnect);
});

server.listen(PORT, () => {
  const address = server.address();
  const boundPort = typeof address === 'object' && address ? address.port : PORT;
  console.log(`CollabDoc server running at http://localhost:${boundPort}`);
});

function shutdown() {
  console.log('\nShutting down server...');
  wss.close(() => {
    server.close(() => process.exit(0));
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
