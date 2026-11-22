# Codeint Refactoring Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Reduce production erosion and duplication without changing observable behavior.

**Architecture:** Extract shared elevation SVG rendering and typed admin editor controls. Consolidate authentication state and request handlers in a shared hook while keeping page/modal completion callbacks distinct.

**Tech Stack:** React, TypeScript, Node test runner, Playwright, codeint 0.4.0.

**Spec:** docs/superpowers/specs/2026-11-22-codeint-refactor-design.md

## Global Constraints

Work directly on main. Preserve portfolio mode, visual differences and user-owned codeint.json. No dependencies, commits or external publication.

## Review Focus

- Desktop/mobile elevation SVG coordinates and waypoint labels retain parity.
- Admin preset buttons never submit forms; numeric coordinate fields preserve existing updates.
- Authentication trims email/name but preserves password bytes and rememberMe.
- Authentication validation errors and loading cleanup remain consistent.
- Page navigation and modal closure remain distinct after authentication success.

### Task 1: Shared elevation chart

**Files:** Create Frontend/src/components/TrailElevationChart.tsx; modify InteractiveMap.tsx; add Frontend/test/trail-elevation.test.ts.

**Interface:** TrailElevationChart({ trail: HikingTrail }) renders the existing SVG; responsive wrappers stay at call sites.

- [x] Characterize expected coordinates, fill, line, labels and empty-profile output through static rendering.
- [x] Extract identical SVG and replace both copies; run focused unit test and typecheck.
- [x] Recheck analyzer metrics.

### Task 2: Admin editor controls and sections

**Files:** AdminPage.tsx and focused components under Frontend/src/components/admin/; add static-render coverage for extracted controls.

**Interface:** Typed controlled components preserve existing values, setters and callbacks. Keep state and API mutation ownership in AdminPage.

- [x] Inspect both editors, characterize preset values/button types and theme variants.
- [x] Extract matching image, coordinate and editor shell controls; extract cohesive display sections when useful.
- [x] Run focused tests, lint and typecheck; recheck metrics.

### Task 3: Shared authentication state

**Files:** AuthPage.tsx, AuthModal.tsx, useAuthForm.ts; focused auth tests.

**Interface:** useAuthForm(initialMode, onAuthenticated) exposes existing controlled state and login/signup submit handlers. Call sites own post-success navigation/closure.

- [x] Characterize login/signup requests, validation, callback, password clearing and loading reset.
- [x] Share state and handlers while retaining presentation and portfolio guards.
- [x] Run auth tests and affected browser coverage.

### Task 4: Integrated verification

- [x] Run root npm run typecheck, npm run lint, npm test, npm run test:integration and npm run build.
- [x] Run relevant Playwright desktop/mobile map, overlay and form flows.
- [x] Review combined diff and compare fresh same-config codeint results; report remaining findings.

## Execution record

Implemented in this chat on main, with no commits or new dependencies. The approved scope required preserving portfolio mode and user-owned codeint.json; neither was changed. Admin editors remain controlled by AdminPage so switching sections retains their existing state. Their shared image controls now associate the existing visible label with the input.

### Measurements (same codeint 0.4.0 configuration)

| Production metric | Before | After |
| --- | ---: | ---: |
| Erosion | 0.6605 | 0.6020 |
| Erosion findings | 42 | 41 |
| Duplication | 0.1314 | 0.0875 |
| Clone lines | 2426 | 1596 |
| Clone groups | 56 | 36 |
| Import cycles | 0 | 0 |
| AdminPage complexity | 60 | 23 |
| AuthPage complexity | 29 | 21 |
| AuthModalContent complexity | 25 | 17 |

### Verification

- npm run typecheck: PASS.
- npm run lint: exit 0; two existing set-state-in-effect warnings in App.tsx and ItineraryPlanner.tsx remain.
- npm test: PASS, 59 frontend and 26 backend tests.
- npm run test:integration: PASS, 28 tests.
- npm run build: PASS.
- Targeted Playwright admin/auth/map suite on chromium and mobile-chromium: PASS, 16 tests.
- Independent read-only review: no actionable findings.
- git diff --check: PASS.

Broader overlay browser run: 21 passed, 1 intentionally skipped, 2 failed. The failures are the unchanged CSS-anchor fallback centering test in both viewports (20px vertical offset); Popover.tsx, ModalDialog.tsx, index.css and this test were not changed. This is not a fully green broad browser suite.

Initial verification restrictions were resolved with local socket access and a temporary Playwright Chromium installation. New fixture bootstrap/label/text-selector issues were corrected. Visible diagnostic JSON in the new admin fixture widened the mobile viewport after saving; hiding that test output restored normal clicks. A single dynamic-import failure occurred during the broader run while build ran concurrently; the final sequential targeted run passed. No application workaround or extra test retries were introduced.

Remaining work: substantial map, App, Header and itinerary findings still exist. Erosion is reduced but remains slightly above the report's 0.60 reference upper bound. No analyzer budgets, exclusions or suppressions were changed.

## Approved continuation: InteractiveMap

User approved continuing with InteractiveMap in chat. Baseline: production erosion 0.6020, duplication 0.0875, 41 erosion findings, 36 clone groups; TrailsMap complexity 66.

- [x] Characterize distance selection persistence, mobile sheet expansion, playback pause/reset, waypoint selection and portfolio-disabled export in browser tests before refactoring.
- [x] Share the controlled distance calculator, preserving separate mobile/desktop classes and result-label punctuation. Parent retains distance state and calculation.
- [x] Share trail playback and waypoint rendering, preserving selected waypoint flyTo and simulation state/effects in the parent.
- [x] Extract mobile and desktop trail detail components with typed props. Keep their existing DOM order and visibility conditions.
- [x] Run focused tests after each slice, then all root checks, desktop/mobile browser checks, a fresh independent review and same-config codeint comparison.

No commits, branches, dependencies, exclusions or unrelated UI fixes. Work on main and preserve all prior changes. Existing unrelated overlay-centering failures remain outside this continuation.

### Continuation results

Same-config codeint 0.4.0 production erosion: 0.6020 -> 0.5657; duplication: 0.0875 -> 0.0758; clone lines: 1596 -> 1377; clone groups: 36 -> 31. Erosion findings remain 41. TrailsMap complexity: 66 -> 38, reported source lines: 1052 -> 598, function mass: 2140.6803 -> 929.2535. Import cycles remain zero.

Created MapDistanceCalculator, TrailPlayback, TrailWaypoints, DesktopTrailDossier, MobileTrailDossier and shared TrailDossierProps. The parent retains all Leaflet refs/effects, simulation state, distance formula, selections and export handlers. Both distance calculators now associate their existing visible labels with unique select IDs. Responsive sizing, punctuation, waypoint descriptions and export restrictions are preserved.

Verification: root typecheck PASS; lint exit 0 with only the two previously recorded warnings; unit tests PASS (63 frontend + 26 backend); integration tests PASS (28); build PASS; targeted chromium/mobile-chromium browser suite PASS (20). New browser coverage characterizes distance persistence across viewers and viewport changes, clearing an endpoint, chart rendering, deterministic simulation pause/reset, checkpoint selection, sheet expansion/collapse and portfolio-disabled GPX. Independent read-only review: no actionable findings. git diff --check PASS.

During characterization, corrected a test locator that depended on the playback button label after it changed to Pause. Typechecking caught and corrected an over-pruned Footprints import and the extraction script's missing dossier imports before final verification. No analyzer configuration changes, dependencies, commits, backend source changes or unrelated overlay fixes were made. The earlier overlay-centering failures were not rerun in this scoped pass.

## Approved continuation: App and Header

User approved proceeding with App.tsx and Header.tsx. Baseline: erosion 0.5657, duplication 0.0758; App complexity 59 and Header complexity 44.

- [x] Characterize signed-in/guest header controls, navigation, profile dismissal, search, themes and loading/error route gates.
- [x] Extract App content readiness and route rendering. Share review/booking props; keep authentication, owner/generation guards, persistence, catalog refresh and mutation callbacks in App.
- [x] Extract desktop navigation and account/profile controls into typed components. Preserve current DOM, callback ordering, popover relationships, active indicator and responsive visibility.
- [x] Run focused and root checks, final desktop/mobile regression tests, independent read-only review and a same-config codeint comparison.

Continue on main with no commits, branches, dependencies, analyzer configuration changes or unrelated fixes.

### App/Header continuation results

Same-config codeint 0.4.0 production erosion: 0.5657 -> 0.5123; duplication: 0.0758 -> 0.0733; clone lines: 1377 -> 1343; clone groups: 31 -> 30. Erosion findings remain 41 and import cycles remain zero. App complexity: 59 -> 15. Header is no longer an erosion finding; the new AppRoutes switch is flagged at complexity 31.

Created AppContentGate and AppRoutes, plus focused header navigation, account, profile and notification components with shared prop types. Routes retain their lazy imports, suspense boundaries, readiness conditions, account aliases and remount keys. Booking and review elements are shared between their existing destinations. Review/post owner guards and admin mutation handlers stay in App, alongside authentication, catalog generation guards and persistence. Header retains existing popover/trigger IDs, observer logic, callback order and responsive DOM/classes.

Verification: typecheck PASS; lint exit 0 with the same existing App and ItineraryPlanner set-state-in-effect warnings; unit suite PASS (65 frontend + 26 backend); isolated integration suite PASS (28); build PASS. Targeted chromium/mobile-chromium regression suite: 27 PASS, 1 intentional desktop-navigation-on-mobile skip; covers all 14 route destinations/aliases, header, map, admin and auth. Additional notification/nested-appearance popover checks: 6 PASS, including native and fallback paths. Independent read-only review: no actionable findings. git diff --check PASS.

Broader smoke validation is PARTIAL: the account-notice Continue exploring focus assertion failed on BOTH desktop and mobile before production changes, and the same two failures remain afterward. The post-refactor smoke/header command returned 19 passed, 1 intentional skip, 2 failures. These failures were not suppressed or changed; this is not a fully green broad browser suite. Earlier CSS-anchor fallback centering failures were not rerun.

Characterization corrected a fixture selector to click the visible theme label instead of a visually hidden radio. Extraction initially encountered a JSX-comment expression without a value; the local script was corrected and the snapshot was re-extracted. Removed stale imports identified by typechecking. Preserved multiline JSX formatting so metric improvement reflects component separation and shared behavior rather than compressed source. No commits, branches, dependencies, backend source changes or analyzer configuration changes were made.

## Approved continuation: Itinerary calculation and planner

User approved proceeding with itinerary.ts and ItineraryPlanner.tsx. Baseline production erosion 0.5123, duplication 0.0733; generator complexity 46, planner complexity 19, day renderer complexity 21, item renderer complexity 15.

- [x] Characterize scheduling boundaries, output identity/order and input immutability, plus custom stops, drag/drop, generation controls and ferry disruption behavior.
- [x] Separate same-day validation, arrival/final/middle-day scheduling and shared item mapping without changing timing rules, IDs, copy or optional-ferry behavior.
- [x] Extract controlled planner configuration/day/activity components while retaining saved state and event handlers in the parent.
- [x] Run focused and root checks, desktop/mobile regressions, a fresh read-only review and same-config analyzer comparison.

Preserve existing warnings and earlier refactors. No branches, commits, dependencies, database changes, analyzer exclusions or unrelated behavioral fixes.

### Itinerary continuation results

Same-config codeint 0.4.0 production erosion: 0.5123 -> 0.4480; duplication: 0.0733 -> 0.0708; complexity findings: 41 -> 37; clone groups: 30 -> 29; clone lines: 1343 -> 1311. Import cycles remain zero. generateItinerary (previous complexity 46) and the main planner component (previous 19) are no longer flagged. The remaining itinerary finding is ItineraryDayCard, complexity 13 (previous day renderer 21).

Separated same-day ferry validation, arrival/exploration/departure scheduling and shared attraction/ferry/checkout item factories. Extracted controlled planner toolbar, configuration, ferry selector, day card, activity card, custom form and ferry disruption notice. Shared drag/edit prop contracts remove repeated declarations. Parent retains useSavedState, generation, drag/edit handlers, copy and print. Existing timings, labels, IDs, ordering, default/fallback values and optional-ferry behavior are preserved. Ferry selectors now associate visible labels with unique select IDs.

Verification: 1200 original/refactored generation comparisons passed (five day-count values, five attraction counts, four arrival variants, twelve departure variants), including identical errors and frozen inputs. Added durable tests for exact boarding/checkout boundaries, four-day ordering/IDs, empty/ferry-free defaults and immutability. Root typecheck PASS; lint exit 0 with the same two existing warnings; unit suite PASS (69 frontend + 26 backend); isolated integration PASS (28); build PASS. Final chromium/mobile-chromium suite: 33 PASS, 1 intentional desktop-only skip. Tests cover regeneration, ferry swap identity, custom stop creation/deletion, synthetic cross-day drag/drop, clipboard output and print callback, plus previous routes/header/map/admin/auth flows. Synthetic drag events verify handlers in both viewport projects, not native mobile touch dragging. Independent review: no actionable findings. git diff --check PASS.

The existing backend on port 3001 was left running. Browser verification used a temporary config in /tmp with isolated ports 3014 and 5184. Initial extraction typechecking caught stale imports, inferred relative type references and a narrowed drag target that needed its existing null state represented in shared props; these were corrected before final checks. An intermediate duplicate-prop increase was resolved with shared contracts and ferry selectors. Earlier account-focus and overlay-centering failures were outside this pass and were not rerun. No dependencies, commits, branches, backend changes or analyzer configuration edits were made.
