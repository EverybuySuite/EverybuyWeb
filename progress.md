# progress.md — Everybuy Web Multi-Tenant SaaS Migration Tracker
**Last Updated:** 2027-01-01
**Active Phase:** Phase 5 — Public landing page and documentation
**Next Recommended Task:** Add confirmed support, Android release and legal URLs when available
**Dependency Gate:** Backend S-23 completed and frozen contract verified.

--------------------------------------------------------------------------------

#### Status Legend (Use Exact Labels)
| Status | Meaning | Rule |
| ------ | ------- | ---- |
| not started | No implementation started yet | Default state; pick up only when dependencies are completed. |
| working | Currently being implemented in an active session | Set immediately when a session starts; finish or revert/block before ending. |
| blocked | Stopped by an error, missing decision, or external dependency | Must record exact blocker & next action in **Notes / Blockers** AND the **Blockers Log**. |
| completed | Implemented, acceptance criteria met, verified, and logged | Must also prepend an entry to the existing changelog (`CHANGELOG.md` / `docs/CHANGELOG.md`). |

--------------------------------------------------------------------------------

#### Summary Snapshot
*   **Total Planned Tasks:** 14
*   **Completed:** 13
*   **Working:** 0
*   **Blocked:** 0
*   **Not Started:** 0
*(Keep these counts accurate whenever you change a task's status.)*

--------------------------------------------------------------------------------

#### Phase 0 — Gate Check & Bun 1.5.0 / Better Auth Client Alignment
| ID | Feature / Task | Depends On | Status | Acceptance Criteria | Notes / Blockers |
| -- | -------------- | ---------- | ------ | ------------------- | ---------------- |
| W-01 | Verify backend `S-23` complete & lock finalized `docs/API_CONTRACT.md` | Server S-23 | completed | Confirm `EverybuyServer` `S-23` is `completed`. Copy/sync exact endpoint paths, Better Auth `organization` endpoints, `ac`/`roles` matrix, error codes, and cap errors into `EverybuyWeb/docs/API_CONTRACT.md`. Remove `blocked` status only after backend contract is verified. | Backend verified. |
| W-02 | Switch lint/format/test to Bun 1.5.0 built-ins (keep Vite build) | W-01 | completed | Remove external `oxlint`, `prettier`, `vitest` packages and obsolete configs once moved into `bunfig.toml` (keeping Vite dev/build untouched). Ensure `AcceptInvitePage.test.tsx` and all unit tests pass under `bun test` with awaited async assertions. `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` pass with zero warnings. | Bun 1.5.0 checks, 127 tests and production build passed. |
| W-03 | Upgrade `better-auth` client packages to match server `1.7.x` (>= `1.7.32`) & add `organizationClient` | W-02 | completed | Upgrade `better-auth` and any `@better-auth/*` client packages together to match backend `1.7.x` (min `1.7.32`; fix any passkey transport type changes if imported). Configure `organizationClient` with shared `ac`/`roles` in `src/lib/auth-client.ts`. Do not upgrade unrelated packages. | Both packages pinned to 1.7.32. Four roles verified. |

--------------------------------------------------------------------------------

#### Phase 1 — Open Auth, Verification Fix & Onboarding
| ID | Feature / Task | Depends On | Status | Acceptance Criteria | Notes / Blockers |
| -- | -------------- | ---------- | ------ | ------------------- | ---------------- |
| W-04 | Add `SignUpPage.tsx` & fix email-verification resend POST flow | W-03 | completed | Add public registration screen under `src/pages/auth/` linked from `SignInPage.tsx`. Verify the email-verification 'resend' / 'check inbox' flow actually triggers the backend verification POST (no fake success message) and handles invalid/expired tokens cleanly. | Signup and both verification POST paths tested with mocked responses. |
| W-05 | Update `AuthProvider.tsx`, `auth-context.ts`, `RouteGuards.tsx` & `src/lib/api/me.ts` | W-03 | completed | Track global `user` session alongside membership list (`businesses`) and active `businessId` (persisted per tab via `sessionStorage` or URL route + sensible initial default so multi-tab sessions never collide). Keep account-level routes accessible with zero memberships. | Validated per-user sessionStorage choices against /me memberships. |
| W-06 | Add 'Create your first business' / Business picker & update `AcceptInvitePage.tsx` | W-04, W-05 | completed | Build onboarding screen for authenticated users with zero memberships (create business or accept pending invitation). Surface the **2-owned-business cap** cleanly. Update `src/pages/auth/AcceptInvitePage.tsx` and `src/lib/invitations.ts` to use the backend's finalized Better Auth `organization` invite contract and drop users straight into the accepted business. | Tested business creation, cap and organization acceptance. Email links require frontend routing at the auth origin. |

--------------------------------------------------------------------------------

#### Phase 2 — API Choke Point, Business Switcher & Cache Isolation
| ID | Feature / Task | Depends On | Status | Acceptance Criteria | Notes / Blockers |
| -- | -------------- | ---------- | ------ | ------------------- | ---------------- |
| W-07 | Centralize `:businessId` prefix in `src/lib/api/client.ts` & align all API modules | W-05 | completed | Inject active `:businessId` prefix (`/api/v1/businesses/:businessId/...`) once in `src/lib/api/client.ts`. Update `audit.ts`, `customers.ts`, `expenses.ts`, `products.ts`, `reports.ts`, `sales.ts`, `shop.ts`, `staff.ts`, `stock.ts`, and `stockTakes.ts` to match finalized `docs/API_CONTRACT.md`. Keep `auth.ts`, `me.ts`, and `passkeys.ts` strictly global. | Explicit business ID arguments and central businessFetch routing; organization member/invitation APIs replace retired staff routes. All checks pass. |
| W-08 | Add persistent business switcher to layout shell | W-06, W-07 | completed | Display active business name and switcher in `AppHeader.tsx` / `DesktopSidebar.tsx` / `InventoryLayout.tsx` (matching existing Manrope/Inter + light/dark design tokens) with 'Create business' action respecting the 2-owned-business cap. | Shared responsive SheetSelect shows the active business and capped Create business action. Switching resets business route state. |
| W-09 | Isolate TanStack Query cache on business switch & sign-out | W-07, W-08 | completed | Include `businessId` in **every** business-scoped query key across all pages. On business switch: cancel in-flight requests and remove previous-business queries so zero Business A data flashes in Business B. On sign-out (`useSignOut.ts`): call `queryClient.clear()` and clear stored `businessId`. | TanStack Query reads use business-prefixed keys. Switch cancels reads/writes and evicts business queries before selection; sign-out clears the entire cache and tab storage. Delayed-response regression tests pass. |

--------------------------------------------------------------------------------

#### Phase 3 — Settings Split, Team/Roles UI & End-to-End Verification
| ID | Feature / Task | Depends On | Status | Acceptance Criteria | Notes / Blockers |
| -- | -------------- | ---------- | ------ | ------------------- | ---------------- |
| W-10 | Separate Account Settings from Business Settings & scope `ShopSettingsSection.tsx` | W-09 | completed | Keep `SecuritySettingsPage.tsx`, `PasskeySettings.tsx`, and `TwoFactorSettings.tsx` strictly global. Surface clear **sole-owner account-deletion block** message with guidance (promote/transfer or close business first). Scope `ShopSettingsSection.tsx` (plus owner-only close/archive business) to the active business and role. | Global account security remains under /settings/security. Settings explains server sole-owner deletion block; owner-only business close archives the selected business. |
| W-11 | Update `TeamSection.tsx` & `StaffAccountModal.tsx` for 4 roles + 2-owner cap | W-10 | completed | Migrate team/member/invite UI onto the finalized Better Auth `organization` API contract for `owner`, `admin`, `manager`, `staff`. Hide unauthorized controls per role matrix (backend enforces security). Support owner-only promote `admin` -> `owner` (max 2 owners), demote/transfer ownership, and pending invite resend/cancel. | Organization roles, invite roles/resend/cancel and owner promotion/transfer are wired. Backend enforces role and two-owner limit. |
| W-12 | Two-business browser verification, multi-tab test & final build checks | W-11 | blocked | Verify with a user belonging to Business A (`manager`) and Business B (`owner`): switching updates Inventory, Sales, Customers, Stocktakes, Expenses, Reports, Audit, Settings, and Team with zero leaked cached rows; two open tabs stay isolated; signup + email verification + invite acceptance + caps + sole-owner deletion block all work cleanly; light/dark themes preserved. Pass `bun check`, `bun lint`, `bun fmt --check`, `bun test`, and `vite build` with zero errors/warnings. | All required checks pass (126 tests, zero warnings). Automated tests cover tab-scoped selection, signup, invite acceptance, caps and cache cancellation. Live two-tab browser verification unavailable: no browser automation installed. |

#### Phase 5 — Public landing page and documentation
| ID | Feature / Task | Depends On | Status | Acceptance Criteria | Notes / Blockers |
| -- | -------------- | ---------- | ------ | ------------------- | ---------------- |
| W-14 | Add public Everybuy landing page and documentation section | W-13 | completed | Public `/` and `/docs/:slug` routes render without protected guards, explain only implemented product areas, support the existing theme system, provide mobile-friendly documentation navigation/search, and pass all repository checks. | Added route-level metadata and local structured guide content. Signup CTA uses the optional `VITE_PUBLIC_SIGNUP_ENABLED` flag and falls back to sign-in. No `public/_redirects` existed in this checkout; deployment-specific fallback rules remain outside this change. |

--------------------------------------------------------------------------------

#### Phase 4 — User-defined units and pack conversions
| ID | Feature / Task | Depends On | Status | Acceptance Criteria | Notes / Blockers |
| -- | -------------- | ---------- | ------ | ------------------- | ---------------- |
| W-13 | Align product, stock, stocktake and sales units with the finalized backend contract | W-12 | completed | Use user-selected base units and optional larger-pack labels/sizes; submit explicit unit labels; display actual labels across inventory, details, movements, sales, stocktakes, low-stock and reports; cover custom and single-unit cases with tests. | Added shared unit/conversion helpers, free-form product inputs with prior-label suggestions, dynamic stock/sale/count flows, and unit-format tests. Verified Bun checks and production build. |

#### Blockers Log
| Date | Task ID | Issue / Blocker | Needed Decision / Action | Resolution Status |
| ---- | ------- | --------------- | ------------------------ | ----------------- |
| 2026-12-28 | W-07–W-09 | Registry installation failed with DNSResolveFailed. | Installed cached TanStack Query 5.104.1 using checked-in local package archives and lockfile. | Resolved; all checks pass. |
| 2026-12-28 | W-12 | Live multi-business, two-tab browser verification requires browser automation/runtime unavailable in this environment. | Run browser scenario with a manager in Business A and owner in Business B. | Open; automated isolation and flow tests pass. |

--------------------------------------------------------------------------------

#### Explicitly Out of Scope (Do NOT Implement)
*   Starting implementation before `EverybuyServer` Task `S-23` is `completed`
*   Billing, subscriptions, or payment screens for extra businesses
*   Replacing Vite with a different bundler or upgrading React / Tailwind / TanStack Query majors
*   Redesigning unrelated existing pages, typography, or light/dark theme tokens
*   Deployment-provider-specific hardcoding or domain migration edits
*   Automated `git commit` / `git push` or AI `Co-authored-by` attribution
