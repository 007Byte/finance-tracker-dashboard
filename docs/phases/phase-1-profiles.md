# Phase 1 — Household Profile System

**Status:** ❌ NOT STARTED
**Priority:** HIGH — Every feature depends on household/profile structure
**Estimated time:** Weeks 2–5
**Depends on:** Phase 0 complete (auth + DB schema in place)

---

## Objective

Build the full household and profile management system. Every user is part of a household. Every household has profiles. Profiles have roles. Junior profiles are parent-managed. Grandparent profiles have read/contribution access only.

---

## Components to Build

### 1.1 — Household Setup Wizard
Multi-step onboarding flow for new households.

`src/components/onboarding/HouseholdWizard.tsx`

Steps:
1. **Household Type** — Single / Couple / Family with Kids / Multi-Generational / Business Owner
2. **Admin Profile Setup** — display name, avatar character selection, profile type
3. **Invite Members** (optional) — add partner, children, grandparents by email or share link
4. **Account Quick-Add** — add at least one financial account to get started
5. **First Score Preview** — show a placeholder Wealth Score to create the hook

### 1.2 — Profile Management Screen
`src/components/profiles/ProfileManager.tsx`

- List all household profiles with avatar, name, role, and mini wealth score
- Add new profile button (opens AddProfileModal)
- Edit/remove profile
- Role badge: Admin, Viewer, Contributor, Junior

### 1.3 — Add Profile Modal
`src/components/profiles/AddProfileModal.tsx`

Fields:
- Profile type: Adult / Child / Grandparent
- Display name (not real name — explain this)
- Role assignment (admin can only assign up to their own role)
- Avatar character selection (basic set — full cosmetics in Phase 4)
- For children: set age range (affects Junior Profile UI)

### 1.4 — Junior Profile View
`src/components/profiles/JuniorDashboard.tsx`

- Simple, colorful, age-appropriate UI
- Piggy bank animation showing savings progress
- Big goal progress bar (one primary goal)
- Allowance tracker: show when next allowance arrives
- Chore checklist with reward amounts
- Junior Wealth Score shown as star rating (1–5 stars)
- Parent approval required to change any settings

### 1.5 — Grandparent Profile View
`src/components/profiles/GrandparentDashboard.tsx`

- Clean, high-contrast, large-text option
- Read-only view of grandchildren's progress
- Contribution panel: contribute to any grandchild's 529, savings goal, or birthday fund
- Legacy goal tracker: see their legacy amount target and current trajectory

### 1.6 — Family Dashboard
`src/components/profiles/FamilyDashboard.tsx`

- Household combined net worth
- Family Wealth Score (aggregate of all adult scores)
- Member cards (mini snapshot per profile)
- Shared goals section
- Family XP and level progress bar
- "Family of the Week" potential (community integration hook)

### 1.7 — Profile Context & Switching
`src/context/ProfileContext.tsx`

- Track `activeProfile` — which household member is currently being viewed
- Profile switcher in the Header (dropdown showing all household members with avatars)
- All data views filter to the active profile
- Some views (Family Dashboard) show aggregated household data

### 1.8 — Permissions Enforcement
`src/hooks/usePermissions.ts`

```typescript
// Returns what the current profile can do
interface Permissions {
  canViewAllProfiles: boolean      // admin only
  canEditProfiles: boolean         // admin only
  canViewFinancials: boolean       // admin + contributor
  canAddTransactions: boolean      // admin + contributor
  canViewCommunity: boolean        // adults only (not juniors)
  canMakeContributions: boolean    // grandparent-specific
}
```

---

## Data Hooks to Create

- `src/hooks/useHousehold.ts` — load/update household data
- `src/hooks/useProfiles.ts` — list/add/update/remove profiles
- `src/hooks/useProfile.ts` — single profile data
- `src/hooks/usePermissions.ts` — current profile's permissions

---

## Acceptance Criteria

- [ ] New users see the Household Wizard on first launch
- [ ] Household type selection changes which profile types are available
- [ ] Junior profiles show age-appropriate UI, not the full adult app
- [ ] Grandparent profiles have contribution access but cannot edit financial data
- [ ] Profile switcher in header correctly scopes all data to selected profile
- [ ] Admin cannot be removed if they are the only admin
- [ ] Permissions hook correctly restricts UI elements based on role
- [ ] Family Dashboard shows combined household metrics
- [ ] `npm run build` passes with zero errors

---

## UI/UX Notes

- Profile avatars at this stage use a simple colored circle with initials — full avatar cosmetics come in Phase 4
- The Junior Dashboard should feel noticeably different (more playful, more colorful) than the adult app
- Grandparent view should have a "Large Text Mode" toggle
- Profile switching should have a smooth animation

---

## Agent Prompts for This Phase

**Architect Agent:**
> "Read CLAUDE.md and docs/phases/phase-1-profiles.md. The Phase 0 database and auth are complete. Plan the implementation of the Household Profile System. Map out all Context providers, hooks, and components. Identify where ProfileContext needs to wrap the app in App.tsx. Produce a plan — no code yet."

**Builder Agent (Context + Hooks):**
> "Read CLAUDE.md and docs/phases/phase-1-profiles.md. Implement section 1.7 (ProfileContext) and section 1.8 (usePermissions hook) first. These are required by all other components in this phase."

**Builder Agent (Wizard + Manager):**
> "Read CLAUDE.md, phase-1-profiles.md, and the ProfileContext implementation. Build sections 1.1 (HouseholdWizard) and 1.2 (ProfileManager). Use the existing Card component from src/components/ui/Card.tsx. Follow all UI standards in CLAUDE.md."

**Builder Agent (Junior + Grandparent):**
> "Read CLAUDE.md and phase-1-profiles.md. Build sections 1.4 (JuniorDashboard) and 1.5 (GrandparentDashboard). The Junior Dashboard must be clearly distinct from the adult UI — more colorful, simpler, with a star rating score instead of numeric score."

**Integrator Agent:**
> "Read CLAUDE.md, App.tsx, Header.tsx, and Sidebar.tsx. The Profile system is now built. Add the profile switcher to Header.tsx. Wire up the HouseholdWizard to show on first launch (check auth context for isNewHousehold). Add FamilyDashboard to the navigation."

---

## PM Requirements (Added from PM Audit — March 2026)

> *These sections were added during the PM Plugin Audit to address gaps in user stories, success metrics, non-goals, and open questions.*

### A. Non-Goals

- **Non-Goal:** Real profile photos or avatars uploaded from camera/gallery. **Reason:** Phase 1 uses avatar selection from a predefined character set. Custom cosmetics (full avatar system) come in Phase 4 (Gamification).
- **Non-Goal:** Plaid account linking or bank connection in this phase. **Reason:** Phase 1 focuses on profile structure; manual account entry establishes the baseline. Plaid integration is Phase 4–5 (data import).
- **Non-Goal:** Social invites or email-based household member invitations. **Reason:** Phase 1 is manual household setup only (admin adds members by name). Email invites and SSO sharing come in Phase 7 (AI Coach + Sharing).
- **Non-Goal:** In-app messaging or chat between household members. **Reason:** Out of scope for Phase 1. Collaboration tools are post-MVP features.

### B. User Stories

**Story 1:** As a **household admin (Solo or Couple, 28–35)**, I want to set up a household and add an admin profile during the setup wizard so that I can immediately start tracking my household's finances.
- **Acceptance:** HouseholdWizard guides admin through 5 steps: (1) household type selection, (2) admin profile creation, (3) optional member invite, (4) quick-add account, (5) score preview. Household and profile are persisted to DB.
- **Edge case:** User exits wizard at step 3. On app restart, wizard resumes at step 3 (not reset). Admin can skip adding members and finish setup alone.

**Story 2:** As a **parent (Hustle Parent, 32–45, household type: Family)**, I want to add my child as a Junior Profile with age-appropriate UI so that my child learns about money without seeing adult complexity.
- **Acceptance:** ProfileManager shows "Add Profile" button. Modal opens, parent selects "Child" profile type and enters age (e.g., 12). JuniorDashboard is rendered with piggy bank, goal tracker, allowance timer — noticeably different from adult UI. Parent retains control.
- **Edge case:** Parent adds a 17-year-old child. JuniorDashboard shows slightly more advanced features (e.g., investment basics) than for a 10-year-old. Age controls the UI complexity.

**Story 3:** As a **grandparent (Multi-Gen coordinator, 65+)**, I want to see my grandchildren's financial progress with a contribution panel so that I can support their goals (529, savings, etc.) without editing their accounts.
- **Acceptance:** GrandparentDashboard shows read-only view of all grandchildren's wealth scores, savings goals, and 529 balances. A "Contribute" panel allows grandparent to add funds to a child's 529 or savings goal. Contribution shows in transaction log as "Contribution from Grandpa John."
- **Edge case:** Grandparent tries to edit a grandchild's income pillar or account. Edit button is disabled, tooltip explains "You can contribute but not edit."

**Story 4:** As a **couple (DINK Couple, 30–40)**, I want to see both my individual Wealth Score and a combined Household Score so that I can track progress both independently and together.
- **Acceptance:** After one partner switches profiles using the profile switcher, each sees their own score. When viewing FamilyDashboard, both scores appear side by side, and a combined "Family Wealth Score" is shown as an average. Both partners can see this; non-admins see read-only.
- **Edge case:** One partner has a score of 650 (Gold), the other 420 (Silver). Family Wealth Score displays as 535 (Silver) with a note: "Your household is pulling toward Gold together."

**Story 5:** As a **household admin**, I want to prevent accidental removal of myself if I'm the only admin so that the household never becomes orphaned without an administrator.
- **Acceptance:** In ProfileManager, if admin tries to remove the only admin profile, a confirmation dialog appears: "You are the only admin. If you remove yourself, nobody can manage this household." Button is disabled; user must explicitly confirm they understand.
- **Edge case:** Admin adds a second admin, then tries to remove the first admin. Removal succeeds because a second admin now exists. Confirmation is skipped.

**Story 6:** As a **young adult (Young Adult, 22–27, just graduated, setting up first household)**, I want to see that my profile is configured as a separate entity so that my parents or roommates don't accidentally see my student loan data or paycheck amounts.
- **Acceptance:** Profile switching in Header shows "Your Profile" clearly. When switched, only that profile's data (accounts, transactions, income pillars) is visible. Other profiles' data is hidden unless I'm an admin viewing a report.
- **Edge case:** Two young adults share a household but want separate financial views. Each has a profile. When one switches profiles, the other's accounts are not visible. Both are non-admin "Contributors."

### C. Success Metrics

| Metric | Definition | Baseline | Target (90 days post-launch) | Data Source |
|---|---|---|---|---|
| Household Setup Completion Rate | % of new users who complete HouseholdWizard to step 5 | 0 | ≥ 80% completion within first session | Auth logs + wizard completion events |
| Multi-Profile Adoption | % of households with ≥ 2 profiles (e.g., couple, family) | 0 | ≥ 40% of households (varied household types) | DB query: households with profile_count ≥ 2 |
| Profile Switcher Usage | Average number of profile switches per session for multi-profile households | 0 | ≥ 2 switches per session (indicates active cross-profile viewing) | Analytics: profile_switched events |
| Family Dashboard Adoption | % of households viewing FamilyDashboard at least once | 0 | ≥ 30% of multi-profile households (indicating awareness) | Analytics: family_dashboard viewed |
| Junior Profile Engagement | % of junior profiles with ≥ 1 goal set and ≥ 2 piggy bank interactions | 0 | ≥ 45% of junior profiles (indicating parental setup + child use) | DB query + analytics: junior profile events |

### D. Open Questions

| Question | Impact if Wrong | Owner | Status |
|---|---|---|---|
| Can a couple both be individual Wealth Score holders AND have a joint Family Wealth Score? | If no: we show only individual scores (simpler, but couples may want joint accountability). If yes: adds complexity to score formula but aligns with couples' mental models. | Product | OPEN |
| Can a grandparent profile be added to TWO different households (e.g., maternal grandparent and paternal grandparent in separate households)? | If yes: complex multi-household management, potential data leakage. If no: grandparent must choose one household (friction). | Engineering + Security | OPEN |
| Can household type change after creation (e.g., Single → Couple after marriage)? | If yes: need migration logic for profile structure and inheritance permissions. If no: user must create new household (friction). | Product | OPEN |
| What happens to profiles and data if a household is deleted? | If hard-delete: all profile data, transactions, goals are lost (irreversible). If soft-delete: data persists but hidden (safer, uses storage). | Product + Security | OPEN |
| Should we enforce unique display names within a household, or allow duplicates? | If unique: prevents confusion (Alice, Bob only) but friction if siblings have same name. If duplicates allowed: easier setup but UI confusion ("which Alice?"). | Product | OPEN |

### E. Competitive Framing

Monarch Money offers partner/couple views, but **WealthUp is the only wealth platform that fully supports multi-generational households** (grandparents, parents, grandchildren in one unified family dashboard). This unlocks a major market: families managing wealth across 3+ generations. Additionally, our **Junior Dashboard for <18 is purpose-built for financial literacy**, not just a restricted view of the adult app. Competitors (YNAB, Empower, Rocket Money) either ignore kids or provide barebones parental controls; WealthUp's colorful, age-appropriate UI + allowance tracking + goal gamification makes it a natural platform for teaching money to the next generation. This positions WealthUp uniquely as a **family-first platform**, not just a personal finance app.
