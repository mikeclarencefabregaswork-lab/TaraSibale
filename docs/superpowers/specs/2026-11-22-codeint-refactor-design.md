# Lower codeint findings

Approved in chat on 2026-11-22. Reduce measured production complexity and duplication through incremental, behavior-preserving React refactoring.

## Approaches

The approved approach shares duplicated map rendering, extracts cohesive admin sections and consolidates matching authentication behavior. A broad rewrite was rejected because it exposes more behavior to regression. Analyzer exclusions, raised budgets and suppressed findings are outside scope.

## Constraints

Work directly on main, preserving user changes and codeint.json. Preserve appearance, mobile/desktop variations, form behavior, API requests and portfolio restrictions. No new dependencies, database changes, commits, pushes or deployments.

## Acceptance

Fresh codeint 0.4.0 results must show lower production erosion and duplication than the same-config baseline. Run root typecheck, lint, unit tests, integration tests and build, plus targeted browser tests. Report failures or unavailable verification honestly.
