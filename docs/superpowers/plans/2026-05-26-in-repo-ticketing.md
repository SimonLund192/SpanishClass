# In-Repo Ticketing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the minimal markdown-file ticketing system described in `docs/superpowers/specs/2026-05-26-in-repo-ticketing-design.md` — three status folders, a conventions README, and one seed ticket — so dev work can be tracked inside the SpanishClass repo without Linear.

**Architecture:** Pure filesystem. `tickets/` directory at repo root with `open/`, `in-progress/`, `done/` subfolders. Each ticket is a `.md` file with minimal YAML frontmatter. `.gitkeep` files preserve empty status folders. No code, no scripts, no DB.

**Tech Stack:** Filesystem + git only.

**Note on TDD:** This plan creates documentation and directory structure rather than executable code, so the per-task "verify" steps inspect the resulting filesystem state instead of running a test framework.

---

## Pre-flight

These are already done in the current session; verify before starting:

- Repo is git-initialized on branch `main` with at least one commit (`git log --oneline` shows `cdb310a Initial commit`).
- The design spec exists at `docs/superpowers/specs/2026-05-26-in-repo-ticketing-design.md`.
- Working tree is clean (`git status` reports nothing to commit).

If any of those is false, stop and resolve before starting Task 1.

---

## File Structure

| Path | Purpose |
|---|---|
| `tickets/README.md` | Conventions doc — the source of truth a fresh reader (Simon or Claude) consults to use the system. |
| `tickets/open/.gitkeep` | Keeps `open/` tracked in git even when temporarily empty. |
| `tickets/in-progress/.gitkeep` | Keeps `in-progress/` tracked in git. |
| `tickets/done/.gitkeep` | Keeps `done/` tracked in git. |
| `tickets/open/SPA-001-pin-arm64-postgres-image.md` | Seed ticket — demonstrates the format using a real low-priority issue surfaced during dev environment setup. |

No changes to backend, frontend, or existing docs.

---

## Task 1: Scaffold the `tickets/` directory tree

**Files:**
- Create: `tickets/open/.gitkeep`
- Create: `tickets/in-progress/.gitkeep`
- Create: `tickets/done/.gitkeep`

- [ ] **Step 1: Create the three status directories**

Run from repo root (`/Users/simonlund/PersonalCode/SpanishClass`):
```bash
mkdir -p tickets/open tickets/in-progress tickets/done
```

- [ ] **Step 2: Add `.gitkeep` to each so git tracks the empty folders**

```bash
touch tickets/open/.gitkeep tickets/in-progress/.gitkeep tickets/done/.gitkeep
```

- [ ] **Step 3: Verify the structure**

```bash
find tickets -type f -o -type d | sort
```

Expected output:
```
tickets
tickets/done
tickets/done/.gitkeep
tickets/in-progress
tickets/in-progress/.gitkeep
tickets/open
tickets/open/.gitkeep
```

- [ ] **Step 4: Stage and commit**

```bash
git add tickets/
git status -s
```

Expected: three `A  tickets/<status>/.gitkeep` lines.

```bash
git commit -m "Scaffold tickets/ directory with status folders"
```

Verify with `git log --oneline | head -2` — the new commit should sit on top of `Initial commit`.

---

## Task 2: Write `tickets/README.md` (conventions doc)

**Files:**
- Create: `tickets/README.md`

- [ ] **Step 1: Write the file with the exact content below**

````markdown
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
````

- [ ] **Step 2: Verify the file exists and is well-formed**

```bash
ls -la tickets/README.md
head -5 tickets/README.md
```

Expected: file is ~50 lines, first line is `# Tickets`.

- [ ] **Step 3: Stage and commit**

```bash
git add tickets/README.md
git commit -m "Add tickets/README.md conventions doc"
```

---

## Task 3: Seed `SPA-001` example ticket

**Files:**
- Create: `tickets/open/SPA-001-pin-arm64-postgres-image.md`

This ticket is a real low-priority follow-up from getting the dev environment running on Apple Silicon — `postgres:16-alpine` is pulled as `linux/amd64` and runs under Rosetta. It demonstrates the ticket format using an actual item rather than a made-up example.

- [ ] **Step 1: Write the seed ticket with the exact content below**

````markdown
---
id: SPA-001
title: Pin arm64-compatible postgres image
priority: low
created: 2026-05-26
---

`docker compose up -d` works, but Docker warns:

```
The requested image's platform (linux/amd64) does not match
the detected host platform (linux/arm64/v8) and no specific
platform was requested
```

`postgres:16-alpine` resolves to a `linux/amd64` build on this Mac
(Apple Silicon), so the container runs under Rosetta. Functionally
fine for local dev, slightly slower than native arm64.

To silence the warning and run native, update `docker-compose.yml`
to use a multi-arch tag or explicit arm64 image. Verify with:

```
docker inspect postgres:<tag> | grep Architecture
```

Not urgent — Postgres performance is not a bottleneck for local dev.
````

- [ ] **Step 2: Verify the file**

```bash
ls tickets/open/
cat tickets/open/SPA-001-pin-arm64-postgres-image.md | head -10
```

Expected: file appears in `tickets/open/`, frontmatter block shows `id: SPA-001`, `priority: low`, `created: 2026-05-26`.

- [ ] **Step 3: Stage and commit**

```bash
git add tickets/open/SPA-001-pin-arm64-postgres-image.md
git commit -m "Seed SPA-001: pin arm64-compatible postgres image"
```

---

## Task 4: Final verification

- [ ] **Step 1: Confirm the whole tree looks right**

```bash
find tickets -type f | sort
```

Expected:
```
tickets/README.md
tickets/done/.gitkeep
tickets/in-progress/.gitkeep
tickets/open/.gitkeep
tickets/open/SPA-001-pin-arm64-postgres-image.md
```

- [ ] **Step 2: Confirm git history**

```bash
git log --oneline | head -5
```

Expected (newest first):
```
<hash> Seed SPA-001: pin arm64-compatible postgres image
<hash> Add tickets/README.md conventions doc
<hash> Scaffold tickets/ directory with status folders
cdb310a Initial commit
```

- [ ] **Step 3: Confirm working tree is clean**

```bash
git status
```

Expected: `nothing to commit, working tree clean`.

- [ ] **Step 4: Smoke-test the workflow (no commit needed)**

Pretend SPA-001 is now being worked on:

```bash
mv tickets/open/SPA-001-pin-arm64-postgres-image.md tickets/in-progress/
ls tickets/in-progress/
```

Expected: `SPA-001-pin-arm64-postgres-image.md` listed.

Then move it back to `open/` since it's not actually being worked on:

```bash
mv tickets/in-progress/SPA-001-pin-arm64-postgres-image.md tickets/open/
git status
```

Expected: clean working tree.

---

## Success Criteria

- `tickets/{open,in-progress,done}/` all exist and are tracked in git.
- `tickets/README.md` documents the conventions in under 60 lines.
- `tickets/open/SPA-001-pin-arm64-postgres-image.md` exists and matches the spec's frontmatter shape.
- Three new commits sit on top of the initial commit.
- A new ticket can be filed by hand or by asking Claude in under 30 seconds.
