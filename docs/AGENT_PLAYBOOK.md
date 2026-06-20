# WealthUp — Agent Playbook
## How to Use Claude to Build This App Phase by Phase

---

## The Most Important Thing

**Always start every Claude session with this:**

> "Read /finance-tracker-dashboard/CLAUDE.md completely before doing anything. Then read docs/phases/phase-N-name.md for the phase we're working on. Confirm you've read both before proceeding."

This single instruction loads the entire project context — tech stack, security rules, UI standards, architecture patterns, current build status, and the formula for everything from the Wealth Score to XP. Without it, Claude is working blind.

---

## How the System Works

```
CLAUDE.md                    ← Permanent project memory (always read first)
docs/phases/phase-N.md       ← Detailed spec for current phase
docs/AGENT_PLAYBOOK.md       ← This file — how to orchestrate Claude
```

Claude reads CLAUDE.md → gets all context → reads phase spec → builds exactly what's needed.

---

## The Four Agent Roles

Use these four role types in sequence for every phase:

### 1. 🏗 ARCHITECT AGENT
**Use first.** Plans before building. Prevents wasted effort.

**Prompt template:**
```
Read CLAUDE.md and docs/phases/[PHASE FILE].

You are acting as the Architect. Your only job right now is to:
1. Identify every component, hook, and utility file that needs to be created
2. Map all data flows (which hooks feed which components)
3. Identify any conflicts with existing code in src/
4. List any packages that need to be installed
5. Produce a numbered implementation checklist

DO NOT write any code. Only produce the plan document.
```

---

### 2. 🔨 BUILDER AGENT
**Use after Architect approves the plan.** Builds one section at a time.

**Prompt template:**
```
Read CLAUDE.md and docs/phases/[PHASE FILE].

You are acting as the Builder. The Architect's plan is approved.

Build ONLY: [specific section, e.g., "section 2.1 — the calculateWealthScore() pure function"]

Rules:
- Follow all patterns in CLAUDE.md exactly
- Dark mode required on every UI component
- Mobile responsive (375px minimum)
- Zero TypeScript 'any' types
- No hardcoded secrets
- Every component needs a loading state and error state

When done, list all files created/modified.
```

**Key: build one section at a time, not the whole phase at once.** This keeps context focused and errors small.

---

### 3. 🔒 SECURITY REVIEWER
**Run after each Builder session.** Non-negotiable.

**Prompt template:**
```
Read CLAUDE.md — specifically the Security Requirements section (10 rules).

You are acting as the Security Reviewer. Review these files: [list files just created]

For each file, check:
1. No hardcoded credentials, API keys, or secrets
2. All user data properly handled (no PII exposure)
3. All inputs sanitized and validated
4. No crypto private key fields anywhere
5. No raw financial data sent to AI APIs
6. Proper auth checks on all data access
7. Children's profiles (Junior) properly restricted
8. JWT tokens used correctly (not localStorage)

List every violation found. If none, explicitly confirm "Security review passed."
```

---

### 4. 🧪 TEST WRITER
**Run after Builder + Security Reviewer approve.** Locks in quality.

**Prompt template:**
```
Read CLAUDE.md and the following file(s): [list files to test]

You are acting as the Test Writer. Write Vitest + React Testing Library tests for these files.

Test coverage requirements:
- Happy path (normal use)
- Edge cases (empty data, zero values, maximum values)
- Error states (failed async, invalid input)
- Accessibility (interactive elements have proper labels)
- For pure functions: 100% branch coverage

Place tests in [ComponentName].test.tsx co-located with the component.
After writing tests, run: npm run build && npm run lint
Report the results.
```

---

## Phase Execution Sequence

For every phase, follow this exact order:

```
Step 1: ARCHITECT  →  Review plan, approve or revise
Step 2: BUILDER    →  Build section by section (not all at once)
Step 3: SECURITY   →  Review each section before moving to next
Step 4: TESTS      →  Write tests for completed sections
Step 5: INTEGRATE  →  Wire new components into App.tsx/navigation
Step 6: BUILD CHECK → Run npm run build && npm run lint (must pass)
Step 7: UPDATE CLAUDE.md → Mark phase complete in build status table
```

**Never skip a step. Never start the next phase until all steps are complete.**

---

## Starting a Phase — Exact Copy-Paste Prompts

### Starting Phase 0 (Security)
```
Read /finance-tracker-dashboard/CLAUDE.md completely.
Then read /finance-tracker-dashboard/docs/phases/phase-0-security.md.

We are starting Phase 0: Security Architecture.

Begin with the Architect role: map out all files to be created, identify
package installations needed, and flag any conflicts with existing code.
Do not write code yet.
```

### Starting Phase 1 (Profiles)
```
Read /finance-tracker-dashboard/CLAUDE.md completely.
Then read /finance-tracker-dashboard/docs/phases/phase-1-profiles.md.

Phase 0 (Security) is complete. We are starting Phase 1: Household Profiles.

Begin with the Architect role. The DB schema from Phase 0 is in place.
Map how ProfileContext will wrap the app and how all profile hooks will interact
with the database. Do not write code yet.
```

### Starting Phase 2 (Wealth Score)
```
Read /finance-tracker-dashboard/CLAUDE.md completely.
Then read /finance-tracker-dashboard/docs/phases/phase-2-wealth-score.md.

Phases 0 and 1 are complete. We are starting Phase 2: Wealth Score Engine.

Start with the Architect role. The calculateWealthScore() pure function in
section 2.1 is the most critical piece — plan it first. Then map all the
UI components that consume it. Do not write code yet.
```

### Building a Specific Component
```
Read /finance-tracker-dashboard/CLAUDE.md.

Build ONLY: [component name from phase spec]
Location: [file path]

Requirements from the phase spec:
[paste the relevant section from the phase doc]

Follow all CLAUDE.md standards. Dark mode required. Mobile responsive.
Zero TypeScript errors. When done, list files created.
```

### Running Security Review
```
Read /finance-tracker-dashboard/CLAUDE.md — Security Requirements section.

Security review these files:
[paste list of recently created files]

Report every violation. If none found, confirm "Security review passed."
```

### Fixing Build Errors
```
Read /finance-tracker-dashboard/CLAUDE.md.

Run: npm run build && npm run lint

Fix every error reported. Rules:
- Do NOT change any business logic
- Do NOT change component behavior
- Only fix TypeScript errors, missing imports, and lint warnings
- If a fix requires a logic change, stop and report it instead

After fixing, run the build again and confirm it passes.
```

---

## Common Mistakes to Avoid

| Mistake | How to Prevent |
|---|---|
| Claude doesn't know the project context | Always paste "Read CLAUDE.md first" at the start |
| Too much built at once, hard to review | Build one section per session |
| Security issues caught late | Run security reviewer after every Builder session |
| TypeScript errors pile up | Run `npm run build` after every file |
| Dark mode broken | Every UI component must have `dark:` variants |
| Mock data not replaced | Track "still using mock data" in phase spec |
| Tests never written | Make Test Writer a required step, not optional |

---

## Parallel Agent Strategy

Some work can run in parallel across separate Claude sessions:

**Can run in parallel:**
- Writing tests for Phase 2 components while building Phase 3 components
- Security reviewing Phase 2 while architecture planning Phase 3
- Building CSS/UI for a component while building the data hook for it

**Must run sequentially:**
- Phase N must complete before Phase N+1 starts
- Security review must pass before Test Writer runs
- Architect must approve plan before Builder starts
- Builder must complete before Integrator wires things up

---

## Updating CLAUDE.md After Each Phase

When a phase is complete, update the Build Status table in CLAUDE.md:

```
| Phase 0 — Security Architecture | ✅ COMPLETE | Completed March 2026 |
```

This keeps Claude oriented in every future session — it knows exactly what's built and what's not.

---

## The Goal

By following this playbook, each Claude session produces:
1. Clean, tested, security-reviewed code
2. No regressions in existing features
3. Clear record of what's built
4. A codebase that any future Claude session can pick up immediately

The CLAUDE.md + Phase Specs + this Playbook form a complete system for building WealthUp from zero to launch.
