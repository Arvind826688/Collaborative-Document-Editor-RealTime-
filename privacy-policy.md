# Privacy Policy

**Effective date:** 2026-12-19 · **Project:** Collaborative-Document-Editor-
RealTime- ("CollabDoc") · **Maintainer:** Arvind826688 (UnnatSystems)

## 1. Scope

This policy covers the CollabDoc **software** (source, releases, docs) and
its **repository** on GitHub. The software is self-hosted: whoever runs it
operates it — which shapes everything below.

## 2. The short version

CollabDoc stores what you type **in the server's memory, on the machine
running the server** — nowhere else. There is **no telemetry, no analytics,
no crash reporting, no accounts, no cookies, no logs of content, and no
outbound calls** of any kind. Closing the server erases every room.

## 3. Data the software processes (all local, all ephemeral)

| Data | Where | Lifetime |
|---|---|---|
| Document content you type | server memory (per-room), mirrored in each connected browser | until the server restarts or the room is GC'd (empty + blank) |
| Room ids | in memory + in participants' URLs/browser history | same |
| Presence counts | in memory | same |
| Connection metadata (IP/headers) | handled by the WS stack during handshake; **not stored, not logged** | dropped after handshake |
| Nothing else | — | — |

**No accounts, no identities:** presence is an anonymous count ("N active").
There is nothing in the system that links content to a person — which is a
privacy *feature* for a scratchpad, and a limitation if you wanted audit
trails ([security.md](security.md) §2, repudiation row).

**Shared-by-design:** anyone with the room URL can read and edit the room's
content — treat it like a public whiteboard with an unguessable-ish name,
not a private vault ([security.md](security.md) §5). Don't paste credentials,
personal records, or regulated data into rooms.

## 4. Data the project's infrastructure processes (GitHub)

Repository interactions (clone, issues, PRs, releases) are governed by
[GitHub's Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement).
The CI pipeline checks out public source, installs the two public
dependencies, and runs tests that generate their own synthetic content —
it never touches user data and uses no secrets
(`permissions: contents: read`).

## 5. Your rights

- **App data:** you are the controller and processor. Inspect (it's on your
  screen / in your browser), export (Copy / Download buttons), erase (clear
  the room, or restart the server — memory is the only store). The software
  holds nothing you can't already see and delete.
- **Repository data:** for personal data in commits/issues you authored,
  open an issue and the maintainer will assist via GitHub's supported
  processes.
- The project performs no processing of personal data on behalf of its users
  ([research-log.md](research-log.md) R3 records the OSS-GDPR analysis).

## 6. Children

General-audience developer tool; no personal data is collected from anyone
by the project itself.

## 7. Changes

Material changes land as commits to this file with a new effective date and
a [changelog.md](changelog.md) note. If persistence, accounts, or telemetry
were ever proposed, each is out of scope today ([plan.md](plan.md) §2) and
would require a plan revision and ADR first (persistence already has a
proposed ADR — [decisions.md](decisions.md) ADR-CDE-3 — which would carry a
privacy re-review).

## 8. Contact

Open an issue at
https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/issues.
