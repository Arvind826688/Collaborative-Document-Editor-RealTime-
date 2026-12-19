# Spec — Visual (spec-visual)

Presentation standards for the client UI, protocol displays, and docs.

## 1. Design tokens (hand-written CSS, no framework)

| Token | Value | Usage |
|---|---|---|
| --bg | `#0f172a` | page background |
| --surface | `#1e293b` | header, toolbar, editor card |
| --surface-alt | `#0b1220` | pills, inputs, editor header/footer |
| --border | `#334155` | borders throughout |
| --text / --muted | `#f1f5f9` / `#94a3b8` | primary / secondary text |
| --accent | `#6366f1` (hover `#4f46e5`) | primary buttons, focus, active presets |
| --green / --amber / --red | `#22c55e` / `#f59e0b` / `#ef4444` | connected / connecting / disconnected dots |
| --radius | `10px` | cards |

Typography: system font stack for UI; monospace stack for the editor
textarea (14.5px / 1.65 line height / tab-size 2).

## 2. Status visuals (the semantic layer)

| State | Dot | Label |
|---|---|---|
| Connected | green + glow | "Connected" |
| Connecting | amber | "Connecting..." |
| Disconnected | red | "Disconnected" |

Colors never carry meaning alone — every state has a text label beside the
dot ([spec-ux.md](spec-ux.md) §4).

## 3. Layout system

- `body` = flex column; `main` = max-width 1040px, centered, 20px padding.
- Editor card = flex column, `min-height: 460px`, textarea `flex: 1` — the
  editor grows to fill the viewport.
- Toolbar/footer wrap on narrow screens (`flex-wrap`).
- Responsive without media-query forks: the flex/grid defaults handle phone
  widths; nothing is phone-specific (honest scope note).

## 4. Wire-protocol rendering (docs + logs)

- Message examples always shown as one-line JSON:
  `{"type":"update","content":"…"}`.
- Sequence diagrams (Mermaid) for join/update/disconnect flows
  ([spec-engine.md](spec-engine.md) §3).
- Protocol tables list direction arrows explicitly (→ server / ← client).

## 5. Documentation voice & structure

- Present tense, direct; product name "CollabDoc" used for the app, repo
  name for the project.
- Tables for protocol messages, routes, knobs — never prose paragraphs.
- Every doc cross-links the index in [README.md](README.md).
- Statuses exactly: **Implemented**, **Planned**, **Proposed**, **Out of
  scope** ([plan.md](plan.md), [decisions.md](decisions.md)).

## 6. Naming conventions

| Kind | Convention | Examples |
|---|---|---|
| JS files | camelCase | `server.js`, `index.html` |
| Message types | lowercase single words | `init`, `update`, `presence`, `ping`, `pong` |
| Fields | camelCase | `roomId`, `updatedAt`, `maxPayload` |
| CSS | custom properties + kebab classes | `--surface-alt`, `.room-controls`, `.pill` |
| Docs | kebab-case files | `spec-engine.md`, `play-listing.md` |

## 7. Demo content

The `general` room seeds a markdown-ish welcome message — plain text by
design (the editor is a textarea, not a renderer; [spec-ux.md](spec-ux.md) §5).
