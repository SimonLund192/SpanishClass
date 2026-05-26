# In-Repo Ticketing — Design Spec

**Date:** 2026-05-26
**Goal:** Replace Linear for SpanishClass dev-work tracking with a markdown-file ticketing system that lives inside the repo. Single user (Simon). Zero infrastructure, zero scripts.

---

## Context

Linear access for the SpanishClass workspace requires a separate MCP server and a separate personal API key per workspace. Adding that overhead for a solo project doesn't pull its weight. Tickets that live next to the code can be edited in the same editor, referenced in commit messages, and read by Claude in any session without extra auth.

The system is intentionally minimal: enough structure to be useful, not enough to be a burden when filing a one-line ticket.

---

## Layout

```
SpanishClass/
└── tickets/
    ├── README.md              # conventions doc
    ├── open/
    │   ├── SPA-002-add-audio-controls.md
    │   └── SPA-005-conversation-streaming-lag.md
    ├── in-progress/
    │   └── SPA-003-fix-streak-counter.md
    └── done/
        ├── SPA-001-bootstrap-project.md
        └── SPA-004-jwt-refresh.md
```

- **Status = parent folder.** Three states: `open`, `in-progress`, `done`.
- **Filename pattern:** `SPA-NNN-kebab-slug.md` where `NNN` is a zero-padded sequential integer and the slug is a short kebab-case version of the title.
- **No nesting beyond status folders.** No per-area subfolders, no per-quarter archives.

---

## Ticket format

Every ticket is a markdown file with YAML frontmatter and a free-form body.

```markdown
---
id: SPA-001
title: Fix streak counter resets on midnight UTC
priority: high
created: 2026-05-26
---

Free-form body. Notes, repro steps, references to files
(backend/internal/progress/streak.go), references to other
tickets (see SPA-004), whatever's useful.
```

### Required frontmatter fields

| Field | Type | Notes |
|---|---|---|
| `id` | string | `SPA-NNN`, zero-padded to 3 digits (overflow to 4 if it ever happens). Must match filename prefix. |
| `title` | string | Imperative-ish, matches what a human would say the ticket is about. |
| `priority` | enum | `high` \| `med` \| `low`. |
| `created` | date | `YYYY-MM-DD`. |

### Deliberately absent

- No `status` field — the folder is the status. Single source of truth.
- No `labels` — not worth the taxonomy overhead at one user.
- No `assignee` — single user.
- No `closed` / `closed_at` — file mtime in `done/` is good enough; if a precise close date matters later, add it manually.
- No acceptance-criteria template — use a `## Acceptance` section in the body for tickets large enough to warrant it; skip it for one-liners.

### Body conventions

- Free-form markdown.
- Reference other tickets by ID inline (`see SPA-004`); plain text grep is enough to find back-references.
- Reference code by repo-relative path (`backend/internal/progress/streak.go:42`).
- Use level-2 headings (`## Repro`, `## Acceptance`, `## Notes`) only when the ticket is big enough to warrant structure.

---

## Workflow

| Action | How |
|---|---|
| **New ticket** | Ask Claude *"new ticket: fix streak counter, high priority"*. Claude scans `tickets/**/*.md`, picks max-ID + 1, writes the file under `tickets/open/`. Or do it manually with an editor. |
| **Start work** | `mv tickets/open/SPA-003-*.md tickets/in-progress/` |
| **Close** | `mv tickets/in-progress/SPA-003-*.md tickets/done/` |
| **Reopen** | `mv tickets/done/SPA-NNN-*.md tickets/open/` |
| **List open** | `ls tickets/open/` |
| **Search** | `grep -r "streak" tickets/` |
| **Edit** | Open the `.md` file in any editor. |

### ID assignment rule

When creating a new ticket, scan **all** of `tickets/` (across `open/`, `in-progress/`, `done/`) for the largest existing numeric ID and add 1. This means IDs are stable once assigned — moving a ticket between folders does not change its ID or filename.

### Renaming on title change

If a ticket's title changes substantially, rename the file's slug portion to match (`mv tickets/open/SPA-003-fix-streak-counter.md tickets/open/SPA-003-fix-streak-timezone-bug.md`). The ID portion never changes.

---

## The `tickets/README.md`

A short conventions doc lives at `tickets/README.md` so future-Simon (and Claude in a fresh session) can re-derive the rules without reading this spec. Approximate contents:

- One-paragraph summary of the system.
- The three status folders.
- The filename pattern and required frontmatter fields.
- The workflow table from the section above.
- A pointer to this spec for the full rationale.

---

## Validation / quality

No automated validation. The conventions are simple enough to follow by hand, and the cost of an occasional mistake (a ticket with a typo'd frontmatter key) is trivial. If consistency becomes a problem, the first thing to add is a tiny shell or Go validator that checks every ticket file for required frontmatter — not now.

---

## Out of scope (explicit non-goals)

- **No CLI**, no helper script, no `tickets new` command.
- **No database** — no Postgres table, no SQLite.
- **No web UI** — tickets are not surfaced inside the SpanishClass app.
- **No multi-user features** — no assignees, no notifications, no permissions.
- **No labels, milestones, or epics.**
- **No `icebox`/backlog folder** beyond `open/` — use `priority: low` for not-now items.
- **No automatic archiving** of `done/`.

Each of these can be added later if the simple system stops being enough. The cost of adding them later is low; the cost of building them now and not needing them is real.

---

## Implementation scope

The actual work to set this up:

1. Create the `tickets/` directory and the three status subfolders.
2. Write `tickets/README.md` with the conventions.
3. Optionally seed one example `SPA-001` ticket to demonstrate the format (e.g., one of the open follow-ups from getting the dev environment running).
4. Optionally `git init` the repo so tickets are version-controlled alongside the code. (The repo is not currently a git repository.)

No code changes to the Go backend or Next.js frontend.

---

## Success criteria

- A new ticket can be filed (manually or via Claude) in under 30 seconds.
- Status of all open work is visible with one `ls`.
- Six months from now, Simon (or Claude in a fresh session) can read `tickets/README.md` and immediately understand how the system works without consulting this spec.
- Zero ongoing maintenance burden — no scripts to update, no schemas to migrate.
