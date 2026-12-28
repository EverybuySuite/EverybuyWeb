# prompt.md — Everybuy Web Migration Session Prompts

> **HARD GATE:** Do **NOT** run any session below until `EverybuyServer` Task `S-23` is marked `completed` and the backend `docs/API_CONTRACT.md` is finalized.

Before running Session 1, **merge `web/AGENTS.md` into `EverybuyWeb/AGENTS.md`** (do NOT overwrite the existing file), and copy `web/progress.md` into `EverybuyWeb/progress.md`. Never create automated git commits or AI co-author trailers.

---

### Session 1 — Contract Gate, Bun 1.5.0 Toolchain & Better Auth Client (`W-01`, `W-02`, `W-03`)
```markdown
STOP FIRST: Confirm the user states `EverybuyServer` Task `S-23` is `completed` and provides/points to the finalized backend `docs/API_CONTRACT.md`. If backend is NOT done, stop immediately and report the gate.

Read `AGENTS.md`, `progress.md`, and the top 3 entries of `docs/CHANGELOG.md`.
Execute Tasks `W-01`, `W-02`, and `W-03`:
1. Update `W-01`–`W-03` to `working` in `progress.md`.
2. Sync `docs/API_CONTRACT.md` to match the finalized backend contract (routes, Better Auth `organization` endpoints, roles/permissions, error codes, 2-business & 2-owner caps).
3. Keep Vite for dev/build, but migrate lint/format/test from external `oxlint`/`prettier`/`vitest` to **Bun `1.5.0`** built-ins (`bun check`, `bun lint`, `bun fmt`, `bun test`) via `bunfig.toml`. Await all async assertions in tests.
4. Upgrade `better-auth` and any `@better-auth/*` client packages together to match backend `1.7.x` (min `1.7.32`; fix passkey transport types if needed) and configure `organizationClient` with matching `ac`/`roles` in `src/lib/auth-client.ts`. Do not upgrade unrelated packages.
5. Verify `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` pass with zero errors/warnings. Update `progress.md` and `docs/CHANGELOG.md`. No automated git commits or AI attribution.
```

---

### Session 2 — Signup, Email Verification Fix, Auth Context & Onboarding (`W-04`, `W-05`, `W-06`)
```markdown
Read `AGENTS.md`, `progress.md`, and the top 3 entries of `docs/CHANGELOG.md`. Confirm `W-03` is `completed`.
Execute Tasks `W-04`, `W-05`, and `W-06`:
1. Mark `W-04`–`W-06` as `working` in `progress.md`.
2. Add `SignUpPage.tsx` under `src/pages/auth/` linked from `SignInPage.tsx`. Verify email-verification resend actually triggers the backend verification POST (no silent fake success UI) and shows clear states.
3. Update `AuthProvider.tsx`, `auth-context.ts`, `RouteGuards.tsx`, and `src/lib/api/me.ts` to hold global `user` state, membership list, and tab-isolated active `businessId` (never colliding across open tabs).
4. Add the 'Create your first business' / business picker onboarding flow for zero-membership users (surfacing the 2-owned-business cap cleanly). Update `AcceptInvitePage.tsx` and `src/lib/invitations.ts` to use the finalized Better Auth `organization` invitation contract.
5. Preserve existing Manrope/Inter styling and light/dark themes. Pass `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` (zero errors/warnings). Update `progress.md` and `docs/CHANGELOG.md`. No automated git commits or AI attribution.
```

---

### Session 3 — API Choke Point, Business Switcher & TanStack Query Isolation (`W-07`, `W-08`, `W-09`)
```markdown
Read `AGENTS.md`, `progress.md`, and the top 3 entries of `docs/CHANGELOG.md`. Confirm `W-06` is `completed`.
Execute Tasks `W-07`, `W-08`, and `W-09`:
1. Mark `W-07`–`W-09` as `working` in `progress.md`.
2. Centralize `/api/v1/businesses/:businessId/...` path prefixing inside `src/lib/api/client.ts` (keeping `auth.ts`, `me.ts`, and `passkeys.ts` strictly global) and align `audit.ts`, `customers.ts`, `expenses.ts`, `products.ts`, `reports.ts`, `sales.ts`, `shop.ts`, `staff.ts`, `stock.ts`, and `stockTakes.ts` with `docs/API_CONTRACT.md`.
3. Add a clean business switcher showing the active business name in `AppHeader.tsx` / `DesktopSidebar.tsx` / `InventoryLayout.tsx` with a 'Create business' action.
4. Put `businessId` in **every** business-scoped TanStack Query key. On business switch: cancel in-flight requests and remove previous-business queries so zero Business A data flashes in Business B. On sign-out (`src/lib/hooks/useSignOut.ts`): call `queryClient.clear()` and clear stored `businessId`.
5. Pass `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` (zero errors/warnings). Update `progress.md` and `docs/CHANGELOG.md`. No automated git commits or AI attribution.
```

---

### Session 4 — Settings Split, Team/Roles UI & Multi-Business Verification (`W-10`, `W-11`, `W-12`)
```markdown
Read `AGENTS.md`, `progress.md`, and the top 3 entries of `docs/CHANGELOG.md`. Confirm `W-09` is `completed`.
Execute Tasks `W-10`, `W-11`, and `W-12`:
1. Mark `W-10`–`W-12` as `working` in `progress.md`.
2. Keep `SecuritySettingsPage.tsx`, `PasskeySettings.tsx`, and `TwoFactorSettings.tsx` strictly global; display clear messaging when account deletion is blocked for a sole owner of an active business. Scope `ShopSettingsSection.tsx` (plus owner-only close/archive) to active business & role.
3. Update `TeamSection.tsx` and `StaffAccountModal.tsx` to the finalized Better Auth `organization` API contract supporting `owner`, `admin`, `manager`, `staff`, invite resend/cancel, owner-only `admin` -> `owner` promotion (max 2 owners), and ownership transfer.
4. Verify multi-business switching, multi-tab isolation, signup/email-verification/invite flows, caps, sole-owner deletion block, and both light/dark themes.
5. Run final `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` (zero errors/warnings). Update `progress.md` and `docs/CHANGELOG.md`. No automated git commits or AI attribution.
```
