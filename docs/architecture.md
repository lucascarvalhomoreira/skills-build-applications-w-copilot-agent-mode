# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Build React 19 views under `octofit-tracker/frontend/src/components` and use `src/api/client.ts` for every API request. Keep route and view concerns in components, use accessible loading/empty/error states, and preserve the Vite-relative `/api` URL boundary.
- Logic tier decision: Implement API behavior as Express routes in `src/routes/api.ts` and keep validation and business behavior in explicit functions in `src/services/octofitService.ts`. Return deliberate 4xx responses for invalid requests and never expose the unauthenticated API outside the Vite proxy.
- Data tier decision: Define required fields and relationships with Mongoose schemas in `src/models`, use the shared database configuration, and keep stable demo records in `src/scripts/seed.ts`. Preserve unrelated data and reconcile seeded user team membership idempotently.
- Activity tracking approach: Require valid existing `userId` and `teamId` references plus activity type and minutes. Validate ObjectIds before database queries, compute positive points from submitted minutes, record `occurredAt`, and expose deliberate 4xx responses for malformed or missing data.
- Team management approach: Require a team name and mascot, default members to an empty array, and accept existing user IDs when creating or listing teams. Keep team persistence in Mongoose and member lookup in the logic tier.
- Leaderboard approach: Aggregate activity points by team, sort teams from highest to lowest total points, and assign 1-based ranks. Return `teamName`, `totalPoints`, and `rank` for the presentation tier.
- Workout suggestions approach: Match a seeded user by email, derive a focus from the user's fitness goal or recent activity pattern, rank matching workouts first, and include a reason explaining the recommendation. Return a deliberate 4xx for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Verifies Mongoose required fields and idempotent seed behavior. The starter currently fails 4 schema-validation tests; the seed test passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Verifies activity and team contracts, leaderboard ranking, and workout matching. The starter currently fails all 4 tests because creation routes are pending, leaderboard data is empty, and workout matching is not implemented.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Verifies API rendering plus loading, empty, success, and accessible error states. The starter currently fails all 15 tests because components still show the implementation-pending placeholder.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Verifies Express, Mongoose, route, and service TypeScript types after backend implementation.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Verifies React component types and the Vite production bundle after presentation implementation.
