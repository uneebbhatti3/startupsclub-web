# API Contract — StartupsClub Web

The frontend's view of the NestJS API. **The backend repository is the source of truth.**
This file is derived from the StartupsClub System Design (11 Nov 2026). If the backend differs,
update this file and tell the owner. Request and response bodies are added per module when
that module is built; do not guess them.

## 1. Conventions

- **Base URL:** `NEXT_PUBLIC_API_BASE_URL` (for example `https://api.<domain>/api/v1`).
- **Auth routes:** better-auth is served by NestJS under `/api/auth/*`
  (outside `/api/v1`). **The frontend does not call them at the moment (D45)**; they are kept here for when
  auth is connected again, without the better-auth client. These routes do **not** use the envelope below: success bodies are
  better-auth's own and errors are `{ "code": "...", "message": "..." }`. Routes and payloads are
  confirmed from the backend's `docs/AUTH.md` (17 Nov 2026).
- **Session:** httpOnly cookie, `withCredentials: true`. No bearer tokens.
- **Success:** `{ "data": <payload>, "meta": { ... } }`
- **Error:** `{ "error": { "code": "STRING_CODE", "message": "Human readable", "details": [ ] } }`
- **Pagination:** cursor based, `?cursor=<opaque>&limit=<n>`; `meta` carries the next cursor.
  **Exact `meta` field names: TO CONFIRM.**
- **Validation:** request bodies are validated server-side; `details` is an array with one
  entry per rejected field: `{ "field": "goals", "messages": ["..."] }` (D46).
- **Time:** ISO 8601 in UTC. Display in the user's timezone.
- **Access order on the server:** authenticated → role or capability → plan (free or paid) →
  ownership of the record. The UI mirrors this with `401`, `403` and upgrade prompts.
- **Roles:** global `ADMIN` / `MEMBER`; capabilities `isTutor`, `isModerator`; club role
  `LEADER` / `MEMBER`; plan `FREE` / `PAID` (Pro).

## 2. TypeScript envelope types (shared, in `src/types/api.ts`)

```ts
export type ApiMeta = { nextCursor?: string | null };
export type ApiSuccess<T> = { data: T; meta?: ApiMeta };
export type ApiErrorDetail = { field: string; messages: string[] };
export type ApiErrorBody = {
  error: { code: string; message: string; details: ApiErrorDetail[] };
};
```

Entity types are written from the backend's Prisma schema when each module starts. Ask the owner
for the schema or the response examples first.

## 3. Endpoints by feature

Phase column follows `docs/ROADMAP.md`. "WS" = WebSocket.

### 1. Authentication and accounts (Phase 1)

| Method and path   | Notes                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `/api/auth/*`     | better-auth routes (see the table below). Password reset is not built on either side yet. |
| `GET /me`         | Current user.                                                                             |
| `PATCH /account`  | Update account.                                                                           |
| `DELETE /account` | Delete account.                                                                           |

better-auth routes the backend offers (not called by the frontend, D45):

| Method and path                          | Body                                                    | Result                                                                     |
| ---------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| `POST /api/auth/sign-up/email`           | `{ name, email, password, callbackURL }`                | 200 `{ token: null, user }`; verification email sent, no session.          |
| `POST /api/auth/sign-in/email`           | `{ email, password, callbackURL }`                      | 200 `{ token, user }` + cookie; 403 `EMAIL_NOT_VERIFIED`; 401 wrong login. |
| `POST /api/auth/send-verification-email` | `{ email, callbackURL }`                                | Sends a new link.                                                          |
| `POST /api/auth/sign-in/social`          | `{ provider: "github", callbackURL, errorCallbackURL }` | 200 `{ url, redirect: true }`; the browser goes to `url`.                  |
| `GET /api/auth/get-session`              | (cookie)                                                | 200 `{ session, user }`, or `null` when signed out.                        |

Passwords are 8 to 128 characters. Every `callbackURL` must be on a backend trusted origin.

### 2. Roles and access

| Method and path                       | Notes                                |
| ------------------------------------- | ------------------------------------ |
| `PATCH /admin/users/:id/role`         | Admin only.                          |
| `PATCH /admin/users/:id/capabilities` | Admin only; mark tutor or moderator. |

### 3. Onboarding

| Method and path             | Notes                      |
| --------------------------- | -------------------------- |
| `GET /onboarding/status`    | Used by the redirect rule. |
| `POST /onboarding/complete` | Body TO CONFIRM.           |

The onboarding UI (D37) also needs, all TO CONFIRM and faked with `FIXTURE:` services until then:
handle availability, photo upload, landing page lookup, first task suggestions per focus, and
GitHub account linking (better-auth `link-social`).

### 4. Profiles and project pages

| Method and path                 | Notes                    |
| ------------------------------- | ------------------------ |
| `GET /users/:id`                |                          |
| `PATCH /profile`                |                          |
| `POST /projects`                |                          |
| `PATCH /projects/:id`           |                          |
| `GET /users/:id/progress`       | Read-only progress view. |
| `POST /projects/:id/milestones` |                          |
| `PATCH /milestones/:id`         |                          |

### 5. Daily standup

| Method and path                   | Notes                                                                                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /standups`                  | One per user per day. Body `CreateStandupBody`; returns `Standup`.                                                                                                                    |
| `PATCH /standups/:id`             | Editable until day end. Body `SaveStandupBody` to save edits, or `TickGoalBody` to tick one goal; returns `Standup`.                                                                  |
| `GET /standups/today`             | Returns `TodayStandup`.                                                                                                                                                               |
| `GET /standups?userId=&from=&to=` | History. Returns `Standup[]`, newest first; `from` and `to` are included; days without a standup are left out. `userId` is optional: without it, the signed-in member's own standups. |
| `GET /clubs/:id/standups?date=`   | Club view.                                                                                                                                                                            |

Bodies approved on 31 Dec 2026 (D46), before the backend is built. Each response is wrapped in
`{ data }`. The club view is not covered yet.

```ts
type StandupGoal = { id: string; text: string; done: boolean };

type Standup = {
  id: string;
  date: string; // the member's local day, YYYY-MM-DD
  postedAt: string; // ISO 8601, UTC
  yesterday: string | null; // typed by the member, never built from yesterday's goals
  goals: StandupGoal[];
  blockers: string | null;
};

type TodayStandup = {
  standup: Standup | null; // null until posted
  club: { id: string; name: string; memberCount: number } | null; // null without a club
};

type CreateStandupBody = {
  yesterday?: string | null;
  goals: string[];
  blockers: string | null;
};

type SaveStandupBody = {
  yesterday?: string | null;
  // The full list: a null id is a new goal, and a saved goal left out is removed.
  goals: { id: string | null; text: string; done: boolean }[];
  blockers: string | null;
};

type TickGoalBody = { goalId: string; done: boolean };
```

Limits: 1 to 5 goals, 120 characters per goal, 280 for `yesterday`, 280 for `blockers`.

Errors:

- `POST /standups` returns `409 STANDUP_ALREADY_POSTED` if today's standup already exists.
- `PATCH /standups/:id` returns `403 STANDUP_LOCKED` after the member's day ends.

### 6. Ship logs

| Method and path                          | Notes                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| `POST /shiplogs`                         | Not used, see D47.                                                                           |
| `GET /shiplogs?userId=`                  |                                                                                              |
| `GET /shiplogs/:id`                      | Proposed by the frontend, TO CONFIRM. One ship log with its commits; `404` if there is none. |
| `PATCH /shiplogs/:id`                    | Proposed by the frontend, TO CONFIRM. Body `{ summary, description }`; returns the ship log. |
| `GET /shiplogs/suggestions`              | GitHub-based suggestions.                                                                    |
| `POST /shiplogs/suggestions/:id/accept`  |                                                                                              |
| `POST /shiplogs/suggestions/:id/dismiss` |                                                                                              |

### 7. Clubs

| Method and path                               | Notes                               |
| --------------------------------------------- | ----------------------------------- |
| `GET /clubs`                                  |                                     |
| `GET /clubs/:id`                              |                                     |
| `POST /clubs/:id/join-requests`               | Only during the season join window. |
| `PATCH /join-requests/:id`                    | Leader approves or rejects.         |
| `GET /clubs/:id/board`                        | Board for a date.                   |
| `POST /admin/clubs`, `PATCH /admin/clubs/:id` | Admin only.                         |

### 8. Seasons

| Method and path            | Notes       |
| -------------------------- | ----------- |
| `GET /seasons/current`     |             |
| `GET /seasons/:id/summary` |             |
| `POST /admin/seasons`      | Admin only. |

### 9. Streaks, milestones and progress

| Method and path                 | Notes           |
| ------------------------------- | --------------- |
| `GET /me/dashboard`             | Dashboard data. |
| `GET /users/:id/streak`         |                 |
| `GET /me/reports/weekly`        |                 |
| `GET /clubs/:id/reports/weekly` |                 |

### 10. WhatsApp check-in bot

| Method and path                      | Notes                                     |
| ------------------------------------ | ----------------------------------------- |
| `POST /integrations/whatsapp/link`   | Sends a code.                             |
| `POST /integrations/whatsapp/verify` |                                           |
| `POST /webhooks/whatsapp`            | Backend only; not called by the frontend. |

### 11. Global forum

| Method and path                                                                        | Notes |
| -------------------------------------------------------------------------------------- | ----- |
| `GET /posts`, `POST /posts`, `GET /posts/:id`, `PATCH /posts/:id`, `DELETE /posts/:id` |       |
| `POST /comments`, `POST /reactions`, `POST /reports`                                   |       |
| `GET /search?q=`                                                                       |       |

### 12. Short rooms (definition open)

| Method and path                                                                        | Notes |
| -------------------------------------------------------------------------------------- | ----- |
| `POST /rooms`, `GET /rooms?status=live`, `POST /rooms/:id/join`, `POST /rooms/:id/end` |       |

### 13. Member network

| Method and path                                        | Notes |
| ------------------------------------------------------ | ----- |
| `POST /users/:id/follow`, `DELETE /users/:id/follow`   |       |
| `GET /users/:id/followers`, `GET /users/:id/following` |       |
| `GET /feed/following`                                  |       |

### 14. Events

| Method and path                                    | Notes       |
| -------------------------------------------------- | ----------- |
| `GET /events`, `GET /events/:id`                   |             |
| `POST /events/:id/rsvp`, `DELETE /events/:id/rsvp` |             |
| `POST /admin/events`                               | Admin only. |

### 15. Collaborator board

| Method and path                                                  | Notes                   |
| ---------------------------------------------------------------- | ----------------------- |
| `GET /collab?type=&skills=`, `POST /collab`, `PATCH /collab/:id` |                         |
| `POST /collab/:id/respond`                                       | Opens a direct message. |

### 16. Real-time chat

| Method and path                                                        | Notes                           |
| ---------------------------------------------------------------------- | ------------------------------- |
| `GET /conversations`, `GET /conversations/:id/messages?cursor=`        | REST.                           |
| WS events: `message:send`, `message:new`, `typing`, `presence`, `read` | Socket.IO, same session cookie. |

### 17. Tutors, classrooms, sessions (scope undecided)

| Method and path                                                   | Notes |
| ----------------------------------------------------------------- | ----- |
| `GET /tutors`, `GET /tutors/:id`, `PUT /tutors/me/availability`   |       |
| `POST /sessions`, `PATCH /sessions/:id`, `GET /sessions/:id/join` |       |
| `POST /classrooms`, `POST /classrooms/:id/enroll`                 |       |

### 18. Notifications

| Method and path                                                                       | Notes |
| ------------------------------------------------------------------------------------- | ----- |
| `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` |       |
| `GET /notification-preferences`, `PUT /notification-preferences`                      |       |

### 19. Subscriptions and payments

| Method and path                                                                       | Notes                                                       |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `GET /plans`                                                                          | Pricing content (hard-coded on the marketing site for now). |
| `POST /subscriptions/checkout`, `POST /subscriptions/cancel`, `GET /subscriptions/me` |                                                             |
| `GET /payments`                                                                       |                                                             |
| `POST /webhooks/payments`                                                             | Backend only.                                               |

### 20. Admin dashboard

All under `/admin/*`, guarded by the ADMIN role; the moderation queue is also open to
moderators. Analytics: active members, standup completion rate, average streak, club activity,
churn, revenue. **Endpoint list TO CONFIRM.**

### 22. AI Standup Coach (Pro)

| Method and path                                        | Notes |
| ------------------------------------------------------ | ----- |
| `GET /standups/:id/feedback`, `GET /me/reports/weekly` |       |

### 23. AI matching (Pro)

| Method and path                                                          | Notes |
| ------------------------------------------------------------------------ | ----- |
| `GET /matches/clubs`, `GET /matches/people`, `POST /matches/:id/dismiss` |       |

### 24. AI knowledge assistant (Pro)

| Method and path                                  | Notes |
| ------------------------------------------------ | ----- |
| `POST /assistant/ask`, `GET /search/semantic?q=` |       |

### 25. AI moderation

| Method and path                                  | Notes             |
| ------------------------------------------------ | ----------------- |
| `GET /admin/reports`, `PATCH /admin/reports/:id` | Moderation queue. |

### 28. Post composer and LinkedIn scheduling

| Method and path                                               | Notes                                |
| ------------------------------------------------------------- | ------------------------------------ |
| `POST /composer/drafts`, `PATCH /composer/drafts/:id`         |                                      |
| `POST /composer/drafts/:id/publish`                           | Targets with optional times.         |
| `GET /composer/scheduled`                                     |                                      |
| `PATCH /composer/targets/:id`, `DELETE /composer/targets/:id` | Reschedule, cancel.                  |
| `POST /composer/ai-draft`                                     | Counts against the monthly AI quota. |
| `POST /integrations/linkedin/connect`                         |                                      |

Features 21 (public site), 26 (disengagement prediction) and 27 (AI safeguards) have no
frontend-called endpoints in the current design.

## 4. Change process

1. Backend changes an endpoint → the backend owner updates this file in the same week.
2. Frontend needs a new endpoint → open a pull request that adds it here with "REQUESTED" and
   ask the owner. Do not code against an endpoint that is not listed.
