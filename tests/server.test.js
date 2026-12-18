'use strict';
// Integration tests: spawn the real server, talk to it over HTTP and
// WebSocket exactly like the browser client does. Uses node:test only
// (no external test framework).

const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { before, after, test } = require('node:test');

const WebSocket = require('ws');

const SERVER_JS = path.join(__dirname, '..', 'server.js');
const MAX_CONTENT_LENGTH = 500_000;

let child = null;
let port = 0;
const openSockets = new Set();

function httpGet(pathname) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path: pathname }, (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => resolve({ status: res.statusCode, body }));
      })
      .on('error', reject);
  });
}

// Open a socket and start queueing inbound messages immediately, so a
// server frame sent right after the handshake (e.g. "init") is never
// missed regardless of when the test calls recv().
function openSocket(room) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/?room=${room}`);
    openSockets.add(ws);

    const queue = [];
    const waiters = [];
    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString());
      const waiter = waiters.shift();
      if (waiter) waiter(msg);
      else queue.push(msg);
    });
    ws.recv = () =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error('message timeout')),
          5000
        );
        if (queue.length) {
          clearTimeout(timer);
          resolve(queue.shift());
        } else {
          waiters.push((msg) => {
            clearTimeout(timer);
            resolve(msg);
          });
        }
      });

    ws.on('open', () => resolve(ws));
    ws.on('error', reject);
  });
}

function recv(ws) {
  return ws.recv();
}

before(async () => {
  child = spawn(process.execPath, [SERVER_JS], {
    env: { ...process.env, PORT: '0' }, // ephemeral port, parsed from stdout
    stdio: ['ignore', 'pipe', 'inherit'],
  });

  port = await new Promise((resolve, reject) => {
    let buffer = '';
    const onData = (chunk) => {
      buffer += chunk.toString();
      const match = buffer.match(/http:\/\/localhost:(\d+)/);
      if (match) {
        child.stdout.off('data', onData);
        resolve(Number(match[1]));
      }
    };
    child.stdout.on('data', onData);
    child.on('exit', (code) => reject(new Error(`server exited early: ${code}`)));
    setTimeout(() => reject(new Error('server did not report its port')), 10_000);
  });
});

after(async () => {
  for (const ws of openSockets) {
    try {
      ws.close();
    } catch {}
  }
  if (child) {
    child.kill('SIGTERM');
    await new Promise((resolve) => child.on('exit', resolve));
  }
});

test('GET /health reports ok status', async () => {
  const res = await httpGet('/health');
  assert.equal(res.status, 200);
  const json = JSON.parse(res.body);
  assert.equal(json.status, 'ok');
  assert.equal(typeof json.activeRooms, 'number');
});

test('static client page is served', async () => {
  const res = await httpGet('/');
  assert.equal(res.status, 200);
  assert.match(res.body, /CollabDoc/);
  assert.match(res.body, /<textarea/);
});

test('join sends init with room content and user count', async () => {
  const ws = await openSocket('audit-room');
  const init = await recv(ws);
  assert.equal(init.type, 'init');
  assert.equal(init.roomId, 'audit-room');
  assert.equal(init.users, 1);
  assert.equal(typeof init.content, 'string');
});

test('edits broadcast to other clients in the room', async () => {
  const a = await openSocket('broadcast-room');
  await recv(a); // a's own init

  const b = await openSocket('broadcast-room');
  const initB = await recv(b);
  assert.equal(initB.users, 2);

  const presenceA = await recv(a); // a learns b joined
  assert.equal(presenceA.type, 'presence');
  assert.equal(presenceA.users, 2);

  a.send(JSON.stringify({ type: 'update', content: 'hello from a' }));
  const update = await recv(b);
  assert.equal(update.type, 'update');
  assert.equal(update.content, 'hello from a');
});

test('late joiner receives the current document content', async () => {
  const a = await openSocket('late-room');
  await recv(a); // init

  const b = await openSocket('late-room');
  await recv(b); // init
  await recv(a); // presence

  a.send(JSON.stringify({ type: 'update', content: 'state before c joins' }));
  const update = await recv(b);
  assert.equal(update.content, 'state before c joins');

  const c = await openSocket('late-room');
  const init = await recv(c);
  assert.equal(init.type, 'init');
  assert.equal(init.content, 'state before c joins');
});

test('ping gets pong', async () => {
  const ws = await openSocket('ping-room');
  await recv(ws); // init
  ws.send(JSON.stringify({ type: 'ping' }));
  const pong = await recv(ws);
  assert.equal(pong.type, 'pong');
});

test('room ids are sanitized', async () => {
  const ws = await openSocket('Weird!!Room__Name%20x');
  const init = await recv(ws);
  assert.equal(init.roomId, 'weird-room__name-x');
});

test('oversized edits are truncated to the safety cap', async () => {
  const a = await openSocket('cap-room');
  const b = await openSocket('cap-room');
  await recv(b); // init
  await recv(a); // presence

  a.send(JSON.stringify({ type: 'update', content: 'x'.repeat(600_000) }));
  const update = await recv(b);
  assert.equal(update.content.length, MAX_CONTENT_LENGTH);
});
