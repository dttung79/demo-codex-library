# Repository Guidelines

## Project Structure & Module Organization
- `fe_library/`: Next.js 14 frontend (App Router) with UI assets in `public/` and reusable components under `src/`. Server actions and Supabase clients live in `src/lib/`.
- `be_library/`: NestJS 10 backend with the main module in `src/` and tests under `test/`. Build artifacts emit to `dist/`.
- Root-level docs (`PR.md`, `setup_plan.md`) and scripts apply to both stacks. Keep shared schemas or fixtures in clearly labelled subdirectories.

## Build, Test, and Development Commands
- Frontend: `cd fe_library && pnpm install` for dependencies, `pnpm dev` for the local dev server (http://localhost:3000), `pnpm build` for production bundles.
- Backend: `cd be_library && pnpm install`, `pnpm start:dev` for watch mode (defaults to port 3001), `pnpm build` for production artifacts, `pnpm start:prod` to run the compiled server.
- Run all tests: `pnpm test` (unit) or `pnpm test:e2e` inside `be_library`; add analogous commands in the frontend before submitting new suites.

## Coding Style & Naming Conventions
- TypeScript first on both tiers; prefer explicit types on exported functions and public class members.
- Follow the configured ESLint and Prettier rules (`pnpm lint`/`pnpm format` once added). Use 2-space indentation in `.ts/.tsx` and `camelCase` for variables, `PascalCase` for React components and Nest providers.
- Route segments in Next.js should stay lowercase-kebab (e.g. `src/app/user-profile/page.tsx`). Nest controllers end with `.controller.ts`, services with `.service.ts`.

## Testing Guidelines
- Backend unit tests live beside the source (`*.spec.ts`) and run with Jest. End-to-end specs go in `test/*.e2e-spec.ts` and target the compiled app.
- Assert happy path and failure scenarios for each exported service method. Add integration tests when modifying reservation, borrow, or analytics flows.
- Snapshot tests are discouraged unless output is highly stable. Keep coverage above 80% statements on new logic.

## Commit & Pull Request Guidelines
- Use concise, imperative commit messages (e.g. `Add reservation policy checks`, `Fix borrow return handler`). Group related changes; avoid commits that mix frontend and backend unless the update spans both.
- PRs must describe motivation, key changes, and testing steps. Link Supabase migrations or tickets, and include screenshots or curl examples when UI or API behavior changes.
- Ensure `pnpm build` succeeds for both projects before requesting review and note any follow-up work explicitly.

## Feature Implementation Workflow
- Before writing any code, review all relevant details in `PR.md` and `activities.md`.
- Create a plan file named `plan_[feature-id].md`. Copy the full feature description and related requirements from both documents and summarize the dependent features inside a "Summary" section.
- Add to plan with following steps to implement this feature follow a test-first sequence:
  1. Draft frontend test cases (unit, component, integration, end-to-end with Playwright MCP). Save test  plan in csv file (test id, test type, test purpose, input, output expected, output actual). Test types are unit, component, integration or end-to-end). Ask user to confirm the test plan.
  2. Draft backend test cases (unit, integration, end-to-end). Save test plan in csv file (like frontend). Ask user to confirm the test plan.
  3. Based on test plan, write scripts that seed database fixtures required by the tests. 
  4. Implement the backend and run all backend tests until they pass, update test results to test plan.
  5. Implement the frontend and run frontend tests (unit, component, integration, e2e) until they pass. Update test results to test plan.
- For every step above, craft a clear prompt (prompt engineering) guiding the agent through that task and store each prompt inside the plan file.
- Ask for confirmation before proceeding the plan and after completing each step. 
- After completing a step from 5 steps above, mark it as done in the `plan_[feature-id].md` file. Commit the changes with a descriptive message.
- Once all steps are done, create a pull request with a summary of changes, linking to the plan file and any relevant tickets or documentation.