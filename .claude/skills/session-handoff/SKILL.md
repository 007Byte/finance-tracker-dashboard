---
name: session-handoff
description: "Run an end-of-session handoff for WealthUp development. Use this skill at the end of any development session, when wrapping up work, when the user says 'wrap up', 'end session', 'handoff', 'save progress', 'session summary', 'update status', 'what did we do', 'log this session', or when it's clear the conversation is ending. Also use when the user wants to prepare context for the next session or says 'prepare for next session'. This skill updates CLAUDE.md status tables, writes a session log entry, and identifies the next 3 priority actions so the next Claude session can pick up seamlessly."
---

# Session Handoff — WealthUp Development Continuity

Claude sessions are stateless — each new session starts with no memory of previous work. This skill ensures zero-loss continuity between sessions by updating the project's source of truth (CLAUDE.md) and writing a structured session log.

## Why This Matters

WealthUp is a multi-phase project spanning web and mobile platforms. Without disciplined handoffs, new sessions waste time re-discovering project state, repeat work that was already done, or miss context that leads to regressions. A good handoff takes 2 minutes and saves 20 minutes in the next session.

## Handoff Process

### Step 1: Summarize What Was Done

Review the conversation and list every concrete change made during this session:

- Files created or modified (with paths)
- Features implemented or bugs fixed
- Tests added or updated
- Dependencies installed or removed
- Configuration changes
- Documentation updates

Be specific — "fixed auth bug" is useless. "Fixed circular reference crash in src/services/logger.ts redactContext() by adding WeakSet cycle detection" is useful.

### Step 2: Run Quick Health Check

Before updating status, verify the codebase is healthy:

```bash
# Quick type check
npx tsc --noEmit 2>&1 | tail -5

# Test suite (just count, don't show all output)
npm test -- --run 2>&1 | tail -3

# Build check
npm run build 2>&1 | tail -3
```

If any of these fail, note it in the handoff — the next session needs to fix it before doing anything else.

### Step 3: Update CLAUDE.md

Update these sections in CLAUDE.md:

1. **Build Status Table** — Mark completed phases, update notes
2. **Security Sign-Off Table** — If security work was done
3. **Last Updated line** — Update date and brief note at the bottom

For the "Last updated" line at the bottom of CLAUDE.md, use this format:
```
*Last updated: YYYY-MM-DD — [brief description of session work]*
```

### Step 4: Write Session Log

Append an entry to `docs/sessions/session-log.md` (create the file if it doesn't exist):

```markdown
## Session: YYYY-MM-DD [HH:MM] — [Session Title]

### What Was Done
- [Specific change 1]
- [Specific change 2]
- [Specific change 3]

### Build Health
| Check | Status |
|-------|--------|
| TypeScript | PASS/FAIL (X errors) |
| Tests | X/Y passing |
| Build | PASS/FAIL |

### Files Changed
- `path/to/file1.ts` — [what changed]
- `path/to/file2.tsx` — [what changed]

### Next 3 Priority Actions
1. **[Action]** — [Why it's next] — [Which files to look at]
2. **[Action]** — [Why it's next] — [Which files to look at]
3. **[Action]** — [Why it's next] — [Which files to look at]

### Context for Next Session
[Any important context that isn't captured in CLAUDE.md — decisions made,
approaches rejected, gotchas discovered, things the next session should
know but wouldn't find from just reading the code]

---
```

### Step 5: Verify CLAUDE.md Is Accurate

Read back the key sections of CLAUDE.md to make sure they reflect reality:
- Is the build status table accurate?
- Are all completed phases marked?
- Is the tech stack section up to date?
- Are there any new security findings to track?

## Session Kickoff (For the NEXT Session)

When starting a new session, the first thing the new Claude instance should do is:

1. Read CLAUDE.md completely
2. Read the latest entry in `docs/sessions/session-log.md`
3. Pick up the first item from "Next 3 Priority Actions"
4. Begin work without asking questions (unless the action is ambiguous)

This is why the handoff needs to be specific — vague next actions like "continue mobile work" waste the next session's time with clarifying questions.

## What NOT To Include

- Don't include conversation-specific context that isn't useful (greetings, tangents)
- Don't include file contents — just paths and what changed
- Don't include full error logs — just the summary (X errors of type Y)
- Don't speculate about future phases — stick to the next 3 concrete actions
