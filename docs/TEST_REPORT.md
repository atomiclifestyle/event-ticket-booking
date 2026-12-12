# Test report

Generated 2026-12-12T19:49Z with `npm run test:coverage` (backend) and `npm test` (frontend).

## Backend (Vitest + Supertest, real SQLite file per test)

```

 RUN  v5.1.2 /home/claude/event-ticket-booking/backend
      Coverage enabled with v8

 ✓ tests/events.search.test.ts > GET /api/events/search > requires authentication 67ms
 ✓ tests/events.search.test.ts > GET /api/events/search > returns every upcoming event when no filter is given 23ms
 ✓ tests/events.search.test.ts > GET /api/events/search > never returns events that already started 21ms
 ✓ tests/events.search.test.ts > GET /api/events/search > matches name by case-insensitive substring 24ms
 ✓ tests/events.search.test.ts > GET /api/events/search > matches venue by case-insensitive substring 21ms
 ✓ tests/events.search.test.ts > GET /api/events/search > matches category case-insensitively and exactly 22ms
 ✓ tests/events.search.test.ts > GET /api/events/search > filters by price range, inclusive on both ends 24ms
 ✓ tests/events.search.test.ts > GET /api/events/search > filters by date range using full ISO date-times 21ms
 ✓ tests/events.search.test.ts > GET /api/events/search > treats a date-only "to" as the whole day 21ms
 ✓ tests/events.search.test.ts > GET /api/events/search > combines filters with AND 21ms
 ✓ tests/events.search.test.ts > GET /api/events/search > returns an empty list when nothing matches 21ms
 ✓ tests/events.search.test.ts > GET /api/events/search > is not confused by SQL wildcard characters in the text 24ms
 ✓ tests/events.search.test.ts > GET /api/events/search > rejects non-numeric minPrice with 400 23ms
 ✓ tests/events.search.test.ts > GET /api/events/search > rejects negative maxPrice with 400 22ms
 ✓ tests/events.search.test.ts > GET /api/events/search > rejects minPrice above maxPrice with 400 20ms
 ✓ tests/events.search.test.ts > GET /api/events/search > rejects invalid from date with 400 19ms
 ✓ tests/events.search.test.ts > GET /api/events/search > rejects from after to with 400 20ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > requires authentication 64ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > creates a confirmed booking with the full booking record 19ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > decreases the seats available by the number of tickets 17ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > stores the booking in the database 20ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > records the booking time from the clock 18ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > computes the total without floating point drift 20ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > keeps the booked price even if the event price changes later 22ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > allows booking every remaining seat, leaving zero 17ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects more tickets than seats available with 409 and leaves seats unchanged 20ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects a second booking that would oversell the event 21ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects any booking for a sold-out event 20ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects tickets that are zero with 400 and leaves seats unchanged 16ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects tickets that are negative with 400 and leaves seats unchanged 16ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects tickets that are fractional with 400 and leaves seats unchanged 16ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects tickets that are a numeric string with 400 and leaves seats unchanged 16ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects tickets that are missing with 400 and leaves seats unchanged 16ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects tickets that are null with 400 and leaves seats unchanged 16ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects booking an event that has already started 18ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > rejects booking an event starting at this very instant 15ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > returns 404 for an unknown event 17ms
 ✓ tests/bookings.book.test.ts > POST /api/events/:id/book > returns 400 for a non-numeric event id 15ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > requires authentication 84ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > marks the booking as cancelled and returns it 26ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > returns the tickets to the seats available 22ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > records the cancellation time from the clock 21ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > cannot be done twice, and the seats are not returned a second time 23ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > is forbidden for someone else's booking, which stays confirmed 21ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > is forbidden even for admins - only the booking owner may cancel 23ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > is rejected once the event has started 22ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > is still allowed one millisecond before the event starts 26ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 24ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > returns 400 for a non-numeric id 25ms
 ✓ tests/bookings.cancel.test.ts > POST /api/bookings/:id/cancel > lets the freed seats be booked by someone else 30ms
 ✓ tests/events.create.test.ts > POST /api/events > requires authentication 62ms
 ✓ tests/events.create.test.ts > POST /api/events > is forbidden for regular users 17ms
 ✓ tests/events.create.test.ts > POST /api/events > lets an admin create an event and returns it with an id 18ms
 ✓ tests/events.create.test.ts > POST /api/events > persists the event in the database 16ms
 ✓ tests/events.create.test.ts > POST /api/events > normalises the event code to upper case 17ms
 ✓ tests/events.create.test.ts > POST /api/events > normalises date-times with an offset to UTC 16ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects a duplicate event code with 409 and a clear message 18ms
 ✓ tests/events.create.test.ts > POST /api/events > allows free events (price 0) 17ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects missing code with 400 16ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects blank name with 400 16ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects missing venue with 400 15ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects missing category with 400 17ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects non-date startsAt with 400 15ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects date without time zone with 400 18ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects negative price with 400 14ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects non-numeric price with 400 15ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects negative seats with 400 15ms
 ✓ tests/events.create.test.ts > POST /api/events > rejects fractional seats with 400 15ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > requires authentication 64ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > is forbidden for regular users 18ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > updates the supplied fields and returns the updated event 19ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > leaves fields that were not supplied untouched 17ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > persists the change 16ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > allows an admin to set the seats available 16ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > lets an event keep its own code 16ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > rejects another event's code with 409 and leaves the event unchanged 18ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > returns 404 for an unknown event 16ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > returns 400 for a non-numeric id 16ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > rejects empty body with 400 15ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > rejects blank name with 400 17ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > rejects negative price with 400 15ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > rejects invalid date with 400 15ms
 ✓ tests/events.update.test.ts > PUT /api/events/:id > rejects fractional seats with 400 15ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > requires authentication 69ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > is forbidden for regular users and changes nothing 19ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > adds seats to the available count and returns the updated event 18ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > reopens a sold-out event for booking 50ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > accumulates across calls 19ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > rejects seats that are zero with 400 and changes nothing 17ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > rejects seats that are negative with 400 and changes nothing 17ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > rejects seats that are fractional with 400 and changes nothing 17ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > rejects seats that are a string with 400 and changes nothing 16ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > rejects seats that are missing with 400 and changes nothing 16ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event 19ms
 ✓ tests/events.addSeats.test.ts > POST /api/events/:id/add-seats > returns 400 for a non-numeric id 15ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > requires authentication 62ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > returns an empty list for a user with no bookings 20ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > returns only the caller's bookings 29ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > includes the booking record fields and a summary of the event 21ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > lists the newest booking first 27ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > keeps cancelled bookings in the history 23ms
 ✓ tests/bookings.me.test.ts > GET /api/bookings/me > flags whether each booking can still be cancelled, based on the server clock 23ms
 ✓ tests/events.delete.test.ts > DELETE /api/events/:id > requires authentication 66ms
 ✓ tests/events.delete.test.ts > DELETE /api/events/:id > is forbidden for regular users and keeps the event 19ms
 ✓ tests/events.delete.test.ts > DELETE /api/events/:id > deletes the event with 204 and removes it from the database 16ms
 ✓ tests/events.delete.test.ts > DELETE /api/events/:id > frees the event code for reuse 19ms
 ✓ tests/events.delete.test.ts > DELETE /api/events/:id > returns 404 for an unknown event and for a repeated delete 21ms
 ✓ tests/events.delete.test.ts > DELETE /api/events/:id > returns 400 for a non-numeric id 18ms
 ✓ tests/events.list.test.ts > GET /api/events > requires authentication 65ms
 ✓ tests/events.list.test.ts > GET /api/events > returns an empty list when there are no events 16ms
 ✓ tests/events.list.test.ts > GET /api/events > returns upcoming events ordered by start time, soonest first 21ms
 ✓ tests/events.list.test.ts > GET /api/events > hides events that have already started, including one starting right now 19ms
 ✓ tests/events.list.test.ts > GET /api/events > keeps sold-out upcoming events visible so the UI can show them as sold out 17ms
 ✓ tests/events.list.test.ts > GET /api/events > picks up events as time passes (uses the injected clock) 16ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > returns a token and the public profile for valid credentials 54ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > matches the email case-insensitively 10ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects a wrong password with 401 10ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > gives the same 401 message for unknown emails, so accounts cannot be enumerated 11ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects missing email with 400 8ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects missing password with 400 8ms
 ✓ tests/auth.login.test.ts > POST /api/auth/login > rejects empty body with 400 8ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > creates a user and returns a token plus the public profile 48ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > never exposes the password or its hash 8ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > stores a hash, not the plain-text password 7ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > always registers regular users, even if a role is supplied 7ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 9ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects missing name with 400 and a clear error 6ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects invalid email with 400 and a clear error 5ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects short password with 400 and a clear error 5ms
 ✓ tests/auth.register.test.ts > POST /api/auth/register > rejects missing body with 400 and a clear error 5ms
 ✓ tests/events.deleteWithBookings.test.ts > DELETE /api/events/:id when bookings exist > refuses with 409 while confirmed bookings exist, so customers are not left without tickets 68ms
 ✓ tests/events.deleteWithBookings.test.ts > DELETE /api/events/:id when bookings exist > allows deletion once every booking has been cancelled, removing their history with the event 21ms
 ✓ tests/http.errors.test.ts > HTTP error handling > answers unknown routes with a JSON 404 in the standard error envelope 34ms
 ✓ tests/http.errors.test.ts > HTTP error handling > answers malformed JSON bodies with a JSON 400 11ms
 ✓ tests/http.errors.test.ts > HTTP error handling > exposes a health check without authentication 5ms
 ✓ tests/auth.middleware.test.ts > authenticate > rejects requests without an Authorization header with 401 20ms
 ✓ tests/auth.middleware.test.ts > authenticate > rejects a header that is not a Bearer token 3ms
 ✓ tests/auth.middleware.test.ts > authenticate > rejects a garbage token 2ms
 ✓ tests/auth.middleware.test.ts > authenticate > rejects a token signed with a different secret 4ms
 ✓ tests/auth.middleware.test.ts > authenticate > rejects an expired token 2ms
 ✓ tests/auth.middleware.test.ts > authenticate > exposes the caller identity on req.auth for a valid token 3ms
 ✓ tests/auth.middleware.test.ts > requireAdmin > allows admins 2ms
 ✓ tests/auth.middleware.test.ts > requireAdmin > forbids regular users with 403 2ms
 ✓ tests/config.test.ts > loadConfig > falls back to development defaults 2ms
 ✓ tests/config.test.ts > loadConfig > reads overrides from the environment 0ms
 ✓ tests/config.test.ts > errorHandler fallback > hides internals behind a generic 500 for unexpected errors 19ms
 ✓ tests/eventRules.test.ts > hasStarted > is false before the start instant 1ms
 ✓ tests/eventRules.test.ts > hasStarted > is true at the exact start instant 0ms
 ✓ tests/eventRules.test.ts > hasStarted > is true afterwards 0ms
 ✓ tests/eventRules.test.ts > roundMoney > rounds 59.97 to 59.97 0ms
 ✓ tests/eventRules.test.ts > roundMoney > rounds 0.30000000000000004 to 0.3 0ms
 ✓ tests/eventRules.test.ts > roundMoney > rounds 1.005 to 1.01 0ms
 ✓ tests/eventRules.test.ts > roundMoney > rounds 100 to 100 0ms

 Test Files  16 passed (16)
      Tests  153 passed (153)
   Start at  01:19:43
   Duration  6.99s (tests 59%, import 36%, worker 4%, transform 2%)

    Isolate  16 workers spawned · ~74ms startup each (spawn + environment, per file)
             at least ~1.10s faster with isolate: false — reuses workers across files instead of one per file

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.97 |     94.4 |    98.9 |   99.64 |                   
 src               |   96.66 |      100 |    90.9 |     100 |                   
  clock.ts         |      50 |      100 |       0 |     100 |                   
 src/http          |     100 |     90.9 |     100 |     100 |                   
  validate.ts      |     100 |       80 |     100 |     100 | 6,10              
 src/repositories  |     100 |    96.15 |     100 |     100 |                   
  ...Repository.ts |     100 |    95.45 |     100 |     100 | 60                
 src/services      |   97.64 |    94.33 |     100 |   98.79 |                   
  ...ingService.ts |     100 |       95 |     100 |     100 | 34                
  tokenService.ts  |   84.61 |       75 |     100 |   91.66 | 31                
 src/validation    |     100 |     92.3 |     100 |     100 |                   
  schemas.ts       |     100 |     92.3 |     100 |     100 | 43                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.97% ( 290/293 )
Branches     : 94.4% ( 118/125 )
Functions    : 98.9% ( 90/91 )
Lines        : 99.64% ( 280/281 )
================================================================================
```

## Frontend (Vitest unit tests)

```

 RUN  v5.1.2 /home/claude/event-ticket-booking/frontend

 ✓ src/lib/eventState.test.ts > getAvailability > is open with plenty of seats 1ms
 ✓ src/lib/eventState.test.ts > getAvailability > flags a low-seat warning at the threshold 0ms
 ✓ src/lib/eventState.test.ts > getAvailability > is sold out with zero seats 0ms
 ✓ src/lib/eventState.test.ts > getAvailability > is started once the start time has passed, even with seats left 0ms
 ✓ src/lib/eventState.test.ts > getAvailability > treats the exact start instant as started 0ms
 ✓ src/lib/eventState.test.ts > getAvailability > reports started before sold out when both apply 0ms
 ✓ src/lib/eventState.test.ts > canBook > {"kind":"open","seatsLeft":5} -> true 0ms
 ✓ src/lib/eventState.test.ts > canBook > {"kind":"low","seatsLeft":2} -> true 0ms
 ✓ src/lib/eventState.test.ts > canBook > {"kind":"sold_out"} -> false 0ms
 ✓ src/lib/eventState.test.ts > canBook > {"kind":"started"} -> false 0ms
 ✓ src/lib/filters.test.ts > buildSearchQuery > is empty when no filter is set 1ms
 ✓ src/lib/filters.test.ts > buildSearchQuery > includes only the filters that have values, trimmed 0ms
 ✓ src/lib/filters.test.ts > buildSearchQuery > passes date bounds through unchanged 0ms
 ✓ src/lib/filters.test.ts > hasActiveFilters > is false for blank or whitespace-only values 0ms
 ✓ src/lib/filters.test.ts > hasActiveFilters > is true when any filter has a value 0ms

 Test Files  2 passed (2)
      Tests  15 passed (15)
   Start at  01:19:51
   Duration  204ms (import 43%, tests 21%, transform 21%, worker 14%, environment 1%)

```
