# BRAC Microfinance Daily Report

A Next.js App Router application for recording daily report rows, storing them in MongoDB, reviewing and editing saved records, and exporting reports.

## Stack

- Next.js 16 / React 19 / TypeScript
- Tailwind CSS
- MongoDB with Mongoose
- Auth.js v5 (Credentials and Google sign-in)
- GitHub Actions: ESLint, TypeScript, production build

## Local setup

1. Install Node.js 20.9+.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Configure all required environment variables below.
5. Start the app: `npm run dev`.
6. Open `http://localhost:3000/setup` and create the first administrator using the one-time setup key.
7. Sign in at `/login`. The setup page closes automatically after the first user is created.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. Keep it server-only. |
| `AUTH_SECRET` | Yes | Long, random Auth.js secret. |
| `SETUP_SECRET` | First setup | Separate, high-entropy one-time key entered on the private `/setup` page. Never share it or commit it. |
| `AUTH_GOOGLE_ID` | Google login | Google OAuth client ID. |
| `AUTH_GOOGLE_SECRET` | Google login | Google OAuth client secret. |

Generate independent secrets for `AUTH_SECRET` and `SETUP_SECRET`. Set them in the hosting provider before deployment. After creating the first administrator, remove `SETUP_SECRET` from the hosting environment and redeploy. The database also permanently closes setup once any user exists.

Google sign-in is restricted to existing, active users whose Google email is verified and matches their registered account. An administrator must create operator accounts from the user administration page.

## Available commands

- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `npm run dev`

## Security notes

- All reporting pages and APIs require authentication and role-based authorization.
- The initial setup endpoint requires the server-side `SETUP_SECRET`, only allows setup when the users collection is empty, and uses a unique MongoDB setup claim to prevent concurrent first-admin creation.
- The old `/api/bootstrap` endpoint is retired.
- Do not expose the application publicly or enter real member/financial data until production environment variables, database access rules, and acceptance tests are verified.

## Report behavior

- One record is identified by report date + serial number.
- Duplicate date/serial pairs are rejected.
- Saved records can be listed, edited, and deleted.
- Monthly cumulative values are calculated independently by Member / Group ID and reset at the start of each calendar month, according to the configured application rules.
- CSV, XLSX and print/PDF exports are available in the reporting interface.

## Deployment checklist

1. Import this repository into Vercel (or another Node.js host).
2. Set `MONGODB_URI`, `AUTH_SECRET`, and `SETUP_SECRET` in the production environment.
3. Set Google OAuth credentials if Google login is required. Add the exact callback URL `https://YOUR_DOMAIN/api/auth/callback/google` to the Google OAuth client.
4. Restrict MongoDB network access to the hosting environment.
5. Deploy to a private/staging URL first.
6. Open `/setup`, enter the setup key and create the first administrator.
7. Remove `SETUP_SECRET` from the hosting environment and redeploy.
8. Test login, role restrictions, report create/edit/delete, duplicate rejection, cumulative calculations, filtering and exports with non-production sample data.
9. Confirm every field heading and the organization's financial calculation policy before live use.
