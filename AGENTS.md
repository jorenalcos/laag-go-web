# LaagGo Frontend Agent Instructions

## Project Context
LaagGo is a Cebu-first tour and travel marketplace/operations platform. The frontend is being developed in `apps/web`.

Known frontend stack:
- React + TypeScript + Vite
- React Router
- Zustand for client state
- TanStack React Query for server state and caching
- Axios for API communication
- Tailwind CSS
- Lucide React icons

The application includes public-facing pages and an administration interface. Existing features include authentication, dashboard, tours, itineraries, and inquiries in various stages of implementation. Inspect the repository before assuming a feature is complete or missing.

## Core Rules
1. **Inspect before editing.** Read the relevant page, feature, API client, types, route configuration, store, and existing tests before changing code.
2. **Preserve the current architecture.** Extend existing patterns; do not introduce a new state library, router, styling system, or API abstraction without approval.
3. **Do not invent backend contracts.** Confirm endpoint paths, request/response shapes, enums, and permissions from backend source or existing API documentation. If unclear, report the exact missing contract before implementing.
4. **Use TypeScript properly.** Avoid `any`, unsafe casts, duplicated types, and ignored compiler errors. Prefer shared/domain types where established.
5. **Keep changes scoped.** Implement only the requested feature. Avoid unrelated refactors, formatting churn, dependency changes, or redesigns.
6. **Reuse existing UI.** Follow the current layout, components, design tokens, form patterns, loading states, error states, and responsive behavior.
7. **Handle async states.** Every data-driven view should account for loading, error, empty, and success states. Prevent duplicate submissions and show useful validation/API errors.
8. **Respect authentication and authorization.** Use the existing auth store and permission checks. Do not rely on hiding UI alone for security; the backend must enforce access.
9. **Avoid leaking secrets.** Never hardcode tokens, credentials, private keys, or environment-specific secrets. Use the existing environment/config approach.
10. **Accessibility and responsive UI.** Use semantic elements, labels, keyboard-friendly controls, and layouts that work on mobile and desktop.

## Feature Workflow
For each task:
1. Summarize the task and acceptance criteria briefly.
2. Inspect only relevant files and identify existing reusable code.
3. List any backend contract assumptions. Do not proceed on critical unknowns.
4. Implement the smallest complete change.
5. Add or update tests if the project has an established test setup.
6. Run available checks and report their actual results.
7. Review the diff for unrelated changes and regressions.

## API and Data Handling
- Use the existing Axios/API client and its configured base URL, interceptors, and error handling.
- Use TanStack React Query for remote data when consistent with existing feature patterns.
- Use Zustand only for shared client/UI state; avoid copying server data into Zustand unnecessarily.
- Invalidate or update relevant query caches after mutations.
- Do not fabricate sample IDs or production records in application logic.
- Keep request payloads aligned with backend validation schemas.
- Treat dates, currency, pagination, and nullable values consistently with backend contracts.

## Routes and Permissions
- Inspect the existing React Router structure before adding routes.
- Preserve public/admin route separation and existing protected-route behavior.
- Follow backend permission names and role model; do not infer permissions from role labels if explicit permission checks already exist.
- Provide appropriate unauthorized/not-found behavior using existing conventions.

## Testing and Verification
Use scripts that actually exist in `apps/web/package.json`. Do not assume script names.
Typical checks, if defined:
- TypeScript typecheck
- ESLint
- Production build
- Relevant unit/component tests

If a command fails, report the exact command and concise error. Do not claim a check passed unless it was run successfully.

## Codex / Copilot Response Format
At completion, report:
- **Implemented:** concise summary
- **Files changed:** paths
- **Tests/checks:** commands and actual outcomes
- **Notes:** unresolved contract questions, risks, or follow-up items

Keep explanations concise. Do not dump entire files unless requested.

## Do Not
- Rewrite a whole page/module to make a small change.
- Add dependencies without explaining why and asking when approval is needed.
- Change backend contracts from the frontend task.
- Remove existing behavior or tests without justification.
- Commit, push, deploy, or perform destructive operations unless explicitly asked.
