# StudySwap — Peer Session Booking App

A full-stack internship project for browsing peer-led study sessions and booking/cancelling places.

## Stack
- Frontend: React 18 + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Tests: Node test runner plus the manual integration plan in `docs/test-report.md`

## Prerequisites
Node.js 20+ and MongoDB 6+ (local or hosted).

## Run locally
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI`.
3. Start MongoDB.
4. Seed demonstration sessions: `npm run seed`
5. Start frontend and backend: `npm run dev`
6. Open `http://localhost:5173`.
7. Verify backend: `http://localhost:5000/api/health`

Production build: `npm run build`; API server: `npm start`.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server/database health |
| GET | `/api/sessions` | Browse sessions; optional `?topic=React` |
| GET | `/api/sessions/:id` | Session details |
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings?email=...` | List bookings for an email |
| DELETE | `/api/bookings/:id` | Cancel active booking |

Booking request:
```json
{"sessionId":"<Mongo ObjectId>","attendeeName":"Asha","attendeeEmail":"asha@example.com"}
```
Success: `201` with booking and remaining capacity. Invalid input: `400`; missing resource: `404`; full session or duplicate active booking: `409`.

## Data model
- Session: title, topic, description, hostName, startsAt, durationMinutes, capacity, bookedCount, location.
- Booking: session reference, attendeeName, attendeeEmail, status (`confirmed` / `cancelled`).
- Unique index on `(session, attendeeEmail)` prevents duplicate bookings for the same email/session.

## Important notes
- The four seed sessions are demonstration data because the internship-provided `sessions.csv` was not attached in the chat. Replace them with the official rows before final submission.
- Do not commit `.env`, credentials, private attendee data, or production logs.
- The booking flow uses an atomic conditional increment to avoid overbooking on a single MongoDB primary. The capacity increment and booking insert are compensated if the insert fails. For stronger multi-document guarantees under concurrent failures, use a MongoDB replica set transaction and idempotency keys.
- This starter does not implement authentication or email verification. The email is used as a simple booking lookup identifier for this assignment prototype.
- The demo uses real application code locally; any hosted deployment, live database, screenshots, and demo recording must be created by the intern and must not be claimed until completed.

## Submission checklist
See `docs/` and `worksheets/` for six checkpoint deliverables, test plan, release notes and evidence log.
