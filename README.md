# Stubly - Event Ticket Booking System

A full-stack event ticket booking app built for the Incubyte TDD kata.
Users register, browse and search upcoming events, book tickets, and cancel before the event starts.
Admins manage events and seats.

- **Backend:** Node.js, TypeScript, Express 5, SQLite (`better-sqlite3`, on-disk file), JWT auth, zod validation
- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router
- **Tests:** Vitest + Supertest - 153 backend tests (99.6% line coverage) and 15 frontend unit tests

## Run it locally

Requires Node 20+ (developed on Node 22).

```bash
# 1. Backend (http://localhost:4000)
cd backend
npm install
cp .env.example .env          # optional; sensible defaults exist
npm run seed                  # creates data/events.db with demo users and events
npm run dev

# 2. Frontend (http://localhost:5173) - in a second terminal
cd frontend
npm install
npm run dev                   # proxies /api to localhost:4000
```

Demo accounts created by `npm run seed`:

| Role  | Email               | Password    |
|-------|---------------------|-------------|
| Admin | `admin@example.com` | `Admin@123` |
| User  | `user@example.com`  | `User@1234` |

Public registration always creates regular users; admins come only from the seed script (or a direct DB change).

Other commands: `npm test`, `npm run test:coverage`, `npm run typecheck`, `npm run build` (in either folder).
Environment variables: `PORT`, `DATABASE_FILE`, `JWT_SECRET` (see `backend/.env.example`).

## API

All routes except `/api/auth/*` and `/api/health` need `Authorization: Bearer <token>`.
Errors always look like `{ "error": { "message": "..." } }`.

| Method & path | Who | Purpose |
|---|---|---|
| `POST /api/auth/register` `{name,email,password}` | public | Create account, returns `{token,user}` |
| `POST /api/auth/login` `{email,password}` | public | Returns `{token,user}` |
| `GET /api/events` | user | Upcoming events, soonest first |
| `GET /api/events/search?name&venue&category&from&to&minPrice&maxPrice` | user | Filtered upcoming events (AND-combined) |
| `POST /api/events` | admin | Create event |
| `PUT /api/events/:id` | admin | Partial update |
| `DELETE /api/events/:id` | admin | Delete (409 if confirmed bookings exist) |
| `POST /api/events/:id/add-seats` `{seats}` | admin | Add seats |
| `POST /api/events/:id/book` `{tickets}` | user | Book tickets |
| `GET /api/bookings/me` | user | Own bookings, newest first |
| `POST /api/bookings/:id/cancel` | owner | Cancel a booking |

### Business rules and where they live

| Rule | Behaviour |
|---|---|
| Unique event code | Codes are upper-cased; duplicates on create/update -> `409` |
| Ticket count | Whole number >= 1 (else `400`); more than available -> `409`, seats unchanged |
| No past events | Booking an event at/after its start instant -> `409` |
| Booking record | user, event, tickets, price per ticket at booking time, total (rounded to 2 dp), booking time, status |
| Cancellation | Owner only (`403` otherwise, admins included), once (`409`), before the event starts (`409`); tickets return to the seats |

### Design decisions

- **Layers:** routes -> services (business rules) -> repositories (SQL). `createApp` is a composition root; the clock, database and bcrypt cost are injected, so tests control time without mocking.
- **No overselling:** seat reservation is one conditional `UPDATE ... WHERE seats_available >= ?` inside a transaction together with the booking insert.
- **Time:** all instants are stored as ISO-8601 UTC; input must carry a time zone offset.
- **PUT may set `seatsAvailable`** (absolute value); `add-seats` is the atomic increment.
- **Deleting an event** that still has confirmed bookings is refused so customers are never left holding tickets for a vanished event; cancelled-only history is removed with it.
- **Roles live in the JWT**, so a role change takes effect on next login.
- Search and list cover upcoming events only (the spec's "upcoming events").

## Screenshots

| | |
|---|---|
| ![Register](docs/screenshots/01-register.png) | ![Dashboard](docs/screenshots/02-events-dashboard.png) |
| ![Filter](docs/screenshots/03-search-filter.png) | ![Book](docs/screenshots/04-book-dialog.png) |
| ![Booked](docs/screenshots/05-booked-toast.png) | ![My bookings](docs/screenshots/06-my-bookings.png) |
| ![Cancel](docs/screenshots/07-cancel-confirm.png) | ![Cancelled](docs/screenshots/08-booking-cancelled.png) |
| ![Admin](docs/screenshots/09-admin-console.png) | ![Add event](docs/screenshots/10-admin-add-event.png) |

Mobile: ![Mobile](docs/screenshots/11-mobile-events.png)

## Test report

Full verbose output: [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

| Suite | Files | Tests | Result |
|---|---|---|---|
| Backend | 16 | 153 | all passing, 98.97% statements / 94.4% branches / 99.64% lines |
| Frontend | 2 | 15 | all passing |

Backend tests run the real Express app against a temporary SQLite **file** (never `:memory:`) with a fake clock.

## TDD process

Each backend feature follows `test(red)` -> `feat(green)` -> optional `refactor` commits. Inspect with:

```bash
git log --oneline --reverse
```

Cycles: register, login + JWT middleware, create event, list, search, update, delete, book, add seats, my bookings + cancel, delete guard + error handling, plus the frontend logic (availability rules, filter query). Refactors: layering after registration, list/search unification, shared `hasStarted` rule.
The red commits were run and confirmed failing before implementation. The UI components themselves were verified by driving the real app in a browser rather than by component tests.

## My AI Usage

**Tools used:** Claude (Anthropic) via Claude Code - the only AI tool used.

**How I used it:**
- Read the kata brief and proposed the architecture, endpoint behaviour and edge cases (status codes, boundary at the exact start instant, price snapshot, rounding).
- Drafted each test file first, ran it to confirm it failed, then wrote the minimal implementation and refactors. Every commit carries a co-author trailer.
- Generated the React/Tailwind frontend and seed data, and drove the UI in a headless browser to take the screenshots and check the flows.
- Wrote this README and the test report.

**Reflection:** _TODO (write in your own words before submitting): what the AI accelerated, what you reviewed or changed, where it was wrong or needed correction, and what you would do differently. Be ready to explain any file in an interview._

**Chat history:** see [`prompts/`](prompts/).
