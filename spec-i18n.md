# Spec — i18n (spec-i18n)

Internationalization, encoding, and localization posture.

## 1. Current state (and why)

- **UI language:** English only — the client page's labels ("Connecting…",
  "N active", "Copy Text", "Download .md", "Share URL with `?room=name`"),
  the seeded `general` room welcome text, and the server's console lines.
- **No i18n framework** — no gettext/ICU, no message catalogs. Deliberate:
  the client is a single hand-written HTML page; wiring a translation layer
  would outsize the app ([decisions.md](decisions.md) ADR-CDE-2 keeps the
  zero-build posture).

## 2. What is already locale/encoding-safe

| Aspect | State |
|---|---|
| Content | arbitrary Unicode text — WebSockets carry UTF-8 natively; `<textarea>` and JS strings are UTF-16 internally; round-trips byte-faithfully (integration tests pass arbitrary strings) |
| Wire protocol | JSON (UTF-8 text frames) — no binary, no encoding pitfalls |
| Room ids | constrained to `[a-z0-9_-]` by sanitization — URL-safe, locale-independent |
| Timestamps | epoch milliseconds on the wire; rendered via `toLocaleTimeString` **client-side** — the only locale-aware rendering, and it renders in the *viewer's* locale by design (correct behavior, not an accident) |
| Sorting/counts | no locale-dependent sorting anywhere |
| HTML | `<meta charset="utf-8">`; JS length counts UTF-16 code units (documented behavior of word/char stats) |

## 3. Boundaries (documented, accepted)

- **Word/char counts** count JS string units — emoji/grapheme clusters count
  as more than one "character". Cosmetic; documenting beats adding an ICU
  segmenter for a stats readout.
- **Welcome content** is English and server-provided; localized welcome
  content would be a content change, not a framework change.
- **No RTL-specific styling** — the layout is direction-agnostic flexbox;
  user *content* renders fine, UI labels are LTR English.

## 4. Rules for contributors

1. Keep UI strings as whole literals in the template/JS (no concatenation
   building sentences) — keeps future extraction mechanical.
2. Don't add server-generated user-facing strings — the protocol carries
   data, not prose ([spec-backend.md](spec-backend.md) §3).
3. New client text stays in `public/index.html` (the single extraction unit).
4. Any new displayed timestamp keeps `toLocaleTimeString` (viewer locale) —
   that one is intentional.

## 5. Revisit triggers

Open an ADR before localizing if: a second UI language is wanted; presence
identities (names) are added (user-generated text in UI chrome); or the
client grows beyond a single page. Estimated shape: runtime string table in
the page (no build step) or `Intl`-based formatting — consistent with the
zero-build posture ([spec-delivery.md](spec-delivery.md) §1).
