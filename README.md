<img width="1709" height="896" alt="image" src="https://github.com/user-attachments/assets/5d577df6-7289-4d8d-bf15-08ec7a05d575" /># Job Application App

A full-stack job application tracker for managing applications, tracking their status, and logging in as a user.

This project contains:

- `application-app/` — a React + TypeScript frontend for the user interface
- `backend/` — an Express + MongoDB API for authentication and application data

## Live Demo

<img width="1709" height="896" alt="image" src="https://github.com/user-attachments/assets/8b53c09c-d0c2-482c-9c35-1c7e2b83e467" />

[Demo](https://job-application-app-b5dt.onrender.com)

## Features

- User registration and login
- JWT-based authentication
- Create, read, update, and delete job applications
- Track application status such as saved, applied, interview, offered, and rejected
- Filter applications by status from the frontend
- Local persistence of the authenticated user in the browser

## Tech Stack

Frontend

- React
- TypeScript
- Vite
- React Router DOM
- Tailwind CSS
- Axios

Backend

- Node.js
- Express
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- dotenv for environment variables

## Project Structure

```text
job-application-app/
├── application-app/         # Frontend React app
│   ├── src/
│   ├── package.json
│   ├── vite.config.ts
│   └── index.html
├── backend/                 # Express API
│   ├── controllers/
│   ├── models/
│   ├── utils/
│   ├── app.js
│   ├── index.js
│   ├── package.json
│   └── .env.example (if added locally)
├── README.md                # This file
└── .gitignore
```

## Backend Configuration

Create `backend/.env` with:

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string |
| `SECRET` | yes | Signs login tokens. The server refuses to start without it. Use a long random value. |
| `PORT` | no | Defaults to `3001` |
| `TRUST_PROXY` | no | Set to `1` when deployed behind a hosting proxy (Render, Fly, Heroku) so rate limiting sees real client IPs. Leave unset otherwise. |
| `AUTH_RATE_LIMIT` | no | Login/sign-up attempts allowed per IP per 15 minutes. Defaults to `20`. |

## Security

- Every `/api/applications` route requires a valid token, and users can only read, change or delete their own applications.
- Sign-up validates usernames (3–30 letters, numbers, `.`, `-`, `_`) and passwords (8–72 characters).
- Login and sign-up are rate limited per IP.
- Security headers (including a Content Security Policy) are set with `helmet`, and request bodies are capped at 10 kB.

## Backend Tests

API integration tests run the real Express app against a throwaway in-memory MongoDB (no `.env` needed):

```bash
cd backend
npm install
npm test               # or: npm run test:coverage
```

## Continuous Integration

`.github/workflows/ci.yml` runs on every push to `main` and every pull request: frontend lint, type check, tests with coverage and build, plus the backend API tests. The frontend coverage report is uploaded as a build artifact.

## Frontend Tests

The frontend uses Vitest, React Testing Library, and jsdom for component tests. From the `application-app/` directory, install dependencies and run the test suite:

```bash
npm install
npm test
```

Run tests in watch mode during development with:

```bash
npm run test:watch
```

Unit tests live alongside the components they cover under `src/Components/`. Integration tests in `src/test/integration/` render the whole app and fake only the API (with MSW), covering login, sign-up, adding, deleting and filtering applications. Run `npm run test:coverage` for a coverage report.
