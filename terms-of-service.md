# Terms of Service

**Effective date:** 2026-12-19 · **Project:** Collaborative-Document-Editor-
RealTime- ("CollabDoc") · **Maintainer:** Arvind826688 (UnnatSystems)

These terms govern use of the CollabDoc **source code, releases, and
repository services** (issues, PRs, CI). By cloning, running, or contributing,
you agree to them. The code is MIT-licensed ([LICENSE](LICENSE)); these terms
add repository-usage expectations and do not narrow the license.

## 1. License grant

MIT: use, copy, modify, merge, publish, distribute, sublicense, and sell —
with the copyright/permission notice retained. Personal and commercial use
both permitted.

## 2. What this software is (and is not)

An **educational real-time collaboration demo**: unauthenticated rooms,
anonymous presence, in-memory storage, last-write-wins sync. It is not: a
secure messaging product, a durable document store, or a moderated platform.
Content lives until the server restarts and is readable by anyone with the
room URL ([security.md](security.md)) — the terms below follow from those
properties.

## 3. Acceptable use

For repository services (issues, PRs, Actions):

- Be civil; no harassment, hate, or abuse ([GitHub Community Guidelines](https://docs.github.com/en/site-policy/github-terms/github-community-guidelines) as baseline).
- No spam, advertising, or off-topic flooding; no malicious payloads in
  issues/PRs; no CI abuse (mining, fuzz-DoS).
- **Never publish real personal or regulated data** (of yourself or others)
  in issues, screenshots, or test fixtures.
- If you *operate* an instance for others: you set the rules for your
  instance; this repository's terms govern only the code and the repo
  services.

The maintainer may remove content or restrict repository features for
violations.

## 4. Contributions

- Welcome within the documented scope ([plan.md](plan.md) §2) — check
  [roadmap.md](roadmap.md) and [decisions.md](decisions.md) first; OT/CRDT,
  persistence, and auth each have a recorded stance.
- Contributions are licensed back under MIT (standard PR licensing).
- You confirm you have the rights to submit what you submit.
- Conventions: [commits.md](commits.md); protocol changes need a matching
  test in the same change; architectural proposals go through an ADR entry.

## 5. Warranty and liability

Per the MIT license: provided **"AS IS", WITHOUT WARRANTY OF ANY KIND**; the
authors are **not liable** for any claim or damages. For a collaboration tool
this concretely includes: **content loss on server restart** (in-memory by
design), **last-write-wins clobbering** of concurrent edits (documented sync
model), and **content visibility to anyone with the room URL**. If those
properties don't fit your use, don't use the software for it — the
documentation is explicit precisely so this decision is informed.

## 6. Availability

Best-effort, zero-SLA personal project. Tags/releases per
[spec-delivery.md](spec-delivery.md) §6; support via issues when the
maintainer has bandwidth.

## 7. Third-party services

- **GitHub** hosts the project under [GitHub's Terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service).
- The **client page** loads no third-party assets (no CDNs, no fonts) — the
  app is fully self-contained.
- The software makes no outbound network calls ([privacy-policy.md](privacy-policy.md) §2).

## 8. Changes to these terms

Changes land as commits to this file with a new effective date and a
[changelog.md](changelog.md) note. Continued use of repository services after
a change constitutes acceptance; downloaded code remains under the license
(and these terms as of your download).

## 9. Contact

Open an issue at
https://github.com/Arvind826688/Collaborative-Document-Editor-RealTime-/issues.
