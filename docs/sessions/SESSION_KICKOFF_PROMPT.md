# WealthUp Session Kickoff Prompt

> **Copy and paste this prompt at the start of every new Claude session.**
> It bootstraps the new session with full project context and picks up where the last session left off.

---

## The Prompt

```
You are continuing development on WealthUp, a gamified wealth management platform. This is a multi-phase project with web and mobile (React Native) targets.

**Step 1 — Load project context (do all of these before writing any code):**
1. Read `CLAUDE.md` completely — this is the single source of truth for the project
2. Read the latest entry in `docs/sessions/session-log.md` — this is what the last session accomplished and what to do next
3. Note the "Next 3 Priority Actions" from the session log — start with #1 unless I say otherwise

**Step 2 — Verify build health:**
Run these quick checks before starting work:
```bash
npx tsc --noEmit 2>&1 | tail -5
npm test -- --run 2>&1 | tail -3
npm run build 2>&1 | tail -3
```
If any fail, fix them before starting new work.

**Step 3 — Begin work:**
Pick up the first priority action from the session log and start building. Follow all patterns and standards in CLAUDE.md. Use the custom skills in `.claude/skills/` when applicable:
- `phase-gate` — Run at phase boundaries to verify build/test/security
- `mobile-screen-builder` — Use when building React Native screens
- `security-scanner` — Run security audits on new/modified files
- `session-handoff` — Run at end of session to update CLAUDE.md and write session log

**Step 4 — End of session:**
Before we wrap up, run the session-handoff skill to:
- Update CLAUDE.md status tables
- Write a new entry in docs/sessions/session-log.md
- Identify the next 3 priority actions

Security-first: every file must pass SAST checks. No hardcoded secrets, no PII in AI prompts, no `any` types, no console.log in production code.
```

---

## When to Customize

Modify the prompt above if:

- **You want to override the next action**: Add "Start with [specific task] instead of the session log priorities" after Step 3
- **You want to skip build verification**: Remove Step 2 (not recommended)
- **You're starting a new phase**: Add "We are beginning Phase [X]. Read `docs/phases/phase-X-name.md` before starting"
- **You need a specific skill**: Add "Use the `mobile-screen-builder` skill for this session" to focus Claude's approach

## Example Customizations

### Start a specific task instead of session log priorities
```
[paste base prompt above]

Override: Instead of the session log priorities, start with implementing the Redis rate limiter (M-2 finding). Look at src/middleware/ and src/config/ for the current in-memory implementation.
```

### Begin a new mobile phase
```
[paste base prompt above]

Override: We are beginning Phase M-1 (Auth + Profile). Read the React Native Migration Plan (WealthUp_React_Native_Migration_Plan.docx) Section 10 for phase details. Use the mobile-screen-builder skill for all new screens.
```

### Security-focused session
```
[paste base prompt above]

Override: This is a security hardening session. Run the security-scanner skill on all files in src/middleware/, src/auth/, and supabase/functions/. Fix all findings before doing anything else.
```

### Bug fix session
```
[paste base prompt above]

Override: There is a bug in [describe bug]. Focus exclusively on diagnosing and fixing this. Don't start session log priorities.
```
