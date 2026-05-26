# Tickets

In-repo issue tracker for SpanishClass dev work. Single user. No infra.

See `docs/superpowers/specs/2026-05-26-in-repo-ticketing-design.md` for the full rationale.

## Layout

```
tickets/
├── open/           # not started
├── in-progress/    # actively being worked on
└── done/           # closed
```

**The folder is the status.** Move a file between folders to change status.

## Filename

`SPA-NNN-kebab-slug.md`

- `SPA-NNN` is a zero-padded sequential ID (`SPA-001`, `SPA-002`, ...).
- The slug is a short kebab-case version of the title for at-a-glance scanning.
- ID never changes once assigned. Slug may be updated if the title changes substantially.

## Frontmatter

Every ticket starts with YAML frontmatter:

```markdown
---
id: SPA-001
title: Fix streak counter resets on midnight UTC
priority: high
created: 2026-05-26
---
```

Required fields:

| Field | Type | Values |
|---|---|---|
| `id` | string | `SPA-NNN` (matches filename prefix) |
| `title` | string | Short description |
| `priority` | enum | `high` \| `med` \| `low` |
| `created` | date | `YYYY-MM-DD` |

There is no `status` field — the folder is the status.

## Body

Free-form markdown. Reference other tickets by ID (`see SPA-004`). Reference code by repo-relative path (`backend/internal/progress/streak.go:42`). Add `## Repro`, `## Acceptance`, `## Notes` sections only when the ticket is big enough to warrant structure — skip them for one-liners.

## Workflow

| Action | Command |
|---|---|
| New ticket (next ID) | Scan `tickets/**/*.md` for the highest ID, add 1, create file in `tickets/open/` |
| Start work | `mv tickets/open/SPA-NNN-*.md tickets/in-progress/` |
| Close | `mv tickets/in-progress/SPA-NNN-*.md tickets/done/` |
| Reopen | `mv tickets/done/SPA-NNN-*.md tickets/open/` |
| List open | `ls tickets/open/` |
| Search | `grep -r "term" tickets/` |

## Asking Claude

> "new ticket: pin arm64 postgres image, low priority"

Claude will pick the next ID, create the file, and confirm.

## What this system intentionally doesn't have

No CLI, no DB, no web UI. No labels, assignees, due dates, or milestones. No automatic archiving. If the simple system stops being enough, see the spec for the order in which to grow it.
