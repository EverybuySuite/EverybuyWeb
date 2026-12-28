# AGENTS.md — Merge Addendum for `EverybuyWeb` (Multi-Tenant SaaS Migration)

> **IMPORTANT — MERGE, DO NOT REPLACE:** `EverybuyWeb` already contains an `AGENTS.md` file. **Merge the sections below into the existing `EverybuyWeb/AGENTS.md`** while preserving all existing UI, design-system, routing, accessibility, and repo conventions that do not conflict with this addendum.
>
> **HARD GATE — DO NOT START UNTIL BACKEND IS DONE:** Do **not** begin implementing multi-tenant web changes until `EverybuyServer` Task `S-23` is `completed` and the backend `docs/API_CONTRACT.md` is finalized.

---

## Addendum 1. Toolchain & Dependency Rules

- **Runtime & Built-In Toolchain (Bun `1.5.0`):**
  - Keep **Vite** for dev server and production bundling (`vite.config.ts`).
  - Replace external lint, format, and test tools (`oxlint`, `prettier`, `vitest`, ESLint, and obsolete configs such as `.oxlintrc.json`) with **Bun `1.5.0` built-ins**: `bun check`, `bun lint`, `bun fmt`, and `bun test` (with DOM testing configured cleanly if React Testing Library tests need `jsdom`/`happy-dom` — verify existing `AcceptInvitePage.test.tsx` works).
  - Run `bun check --no-script` / `bun lint --no-script` / `bun fmt --no-script` if `package.json` defines scripts with those names.
  - Remember async `.resolves` / `.rejects` / `toThrow()` assertions in `bun test` **must** be awaited, and `bun check` enforces TypeScript 7.1 behavior.
- **Better Auth Client Upgrade (REQUIRED):** Upgrade `better-auth` (and any `@better-auth/*` client packages used, e.g., passkey/2FA plugins) together to match the backend's latest `1.7.x` stable version (minimum `1.7.32`). Review `1.7.30+` passkey transport type notes if `@better-auth/passkey` is imported.
- **Freeze Other Dependencies:** Do **not** upgrade React, Vite, Tailwind CSS, TanStack Query, or other unrelated packages during this migration.
- **Deployment Agnostic:** Do not assume or hardcode any specific hosting vendor or domain migration. Read the API base URL strictly from environment config.

---

## Addendum 2. Multi-Tenant Auth & Better Auth Organization Client Rules

- **Single Source of Truth:** Use **`organizationClient`** from `better-auth/client/plugins` (with shared `ac` and `roles` matching the backend `createAccessControl` from `better-auth/plugins/access`) inside `src/lib/auth-client.ts`. Do **not** invent a parallel client-side membership/role store.
- **Global vs. Business-Scoped Separation:**
  - **Global (Account-scoped — leave untouched where already working):** `src/pages/settings/SecuritySettingsPage.tsx`, `src/components/settings/PasskeySettings.tsx`, `src/components/settings/TwoFactorSettings.tsx`, `src/pages/auth/ForgotPasswordPage.tsx`, `src/pages/auth/ResetPasswordPage.tsx`, `src/lib/api/auth.ts`, `src/lib/api/me.ts`, `src/lib/api/passkeys.ts`.
  - **Business-scoped (route via `/api/v1/businesses/:businessId/...`):** `audit.ts`, `customers.ts`, `expenses.ts`, `products.ts`, `reports.ts`, `sales.ts`, `shop.ts` (align with backend `settings`/`businesses`), `staff.ts` (align with Better Auth `organization` member/invitation APIs per `docs/API_CONTRACT.md`), `stock.ts`, `stockTakes.ts`.
- **Single Request Choke Point:** Centralize `:businessId` path prefixing in `src/lib/api/client.ts` rather than duplicating plumbing across API modules. Never silently fall back to a stale business ID if none is selected.
- **Do Not Rely Solely on `activeOrganizationId`:** Always pass the active tab's explicit `businessId` on every business-scoped API call (so two open browser tabs viewing Business A and Business B never leak or cross-write data).
- **TanStack Query Cache Isolation (Non-Negotiable):**
  - Include `businessId` (and `userId` where appropriate) in **every** business-scoped query key (e.g., `['products', businessId, filters]`, `['sales', businessId, range]`).
  - On **business switch**: cancel in-flight queries (`queryClient.cancelQueries()`), drop previous-business cached queries (`queryClient.removeQueries()`), and navigate/refetch cleanly with zero flash of Business A rows inside Business B.
  - On **sign-out** (`src/lib/hooks/useSignOut.ts`): call `queryClient.clear()` and wipe persisted active `businessId`.
- **Roles & Caps in UI (Server Remains the Real Gate):**
  - Mirror `owner`, `admin`, `manager`, and `staff` permissions from the finalized backend `docs/API_CONTRACT.md` to show/hide controls cleanly (including owner-only actions: promote/demote `admin`/`owner`, max 2 owners, ownership transfer, close/delete business).
  - Show clear user-friendly messaging when hitting the **2-owned-business cap** or **sole-owner account-deletion block**.
- **Pending Auth Flows Tracked Here:**
  - Confirm email-verification resend actually fires the backend verification POST rather than only displaying a "check inbox" message.
  - Confirm public sign-up (`SignUpPage.tsx`) lands verified users with zero memberships on a clean **Create your first business** / **Accept invitation** onboarding screen.

---

## Addendum 3. Hygiene, Docs & Git Rules

- **Zero Problems / Warnings:** Every touched file must pass `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` with **zero errors and zero warnings**.
- **Leave Unrelated Code & UI Untouched:** Preserve existing typography (Manrope/Inter), light/dark themes, component styling, and working flows outside the active Task ID(s).
- **Tracking & Changelog:** Update `progress.md` and prepend completed milestones to the existing `docs/CHANGELOG.md` (do not delete past entries or create a duplicate changelog). Keep `docs/API_CONTRACT.md` aligned with the backend's finalized contract.
- **Git & Attribution:** **Do NOT run automated `git commit` or `git push` commands**, and **do NOT add AI tool names, `Co-authored-by` trailers, or AI contributor attribution** anywhere.
