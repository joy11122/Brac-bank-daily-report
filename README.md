# BRAC Microfinance Daily Report

A Next.js App Router application for recording daily report rows, storing them in MongoDB, reviewing and editing saved records, and exporting the current result set as CSV or print/PDF.

## Stack

- Next.js 16 / React 19 / TypeScript
- Tailwind CSS
- MongoDB with Mongoose
- GitHub Actions: ESLint, TypeScript, production build

## Local setup

1. Install Node.js 20.9+.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `MONGODB_URI` to a MongoDB connection string for a dedicated database.
5. Start the app: `npm run dev`.
6. Open `http://localhost:3000`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. Keep it server-only; never expose it with a `NEXT_PUBLIC_` prefix. |

## Available commands

- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `npm run dev`

## Report behavior

- One record is identified by report date + serial number.
- Duplicate date/serial pairs are rejected.
- Saved records can be listed, edited, and deleted.
- CSV export includes the currently loaded records (up to 500).
- Print / PDF uses the browser print dialog.
- No cumulative or financial formula is inferred or calculated automatically.

## Important operational limitations

- Some original paper-report headings were unclear. Those columns were intentionally excluded; remaining labels are a working transcription and must be checked against the official paper form before operational use.
- The app currently has no authentication or role-based authorization. Do not expose it publicly or enter real member/financial data until access control is implemented and tested.
- Configure MongoDB in the deployment environment before using the app. Deployment and live database connectivity have not been verified from this repository.
- A dedicated generated PDF/XLSX export and automated end-to-end tests are not yet included.
- Financial values are stored as JavaScript numbers in a flexible values object. Confirm the organization's precision, rounding, and audit requirements before using this for official accounting.

## Deployment checklist

1. Import this repository into Vercel (or another Node.js host).
2. Set `MONGODB_URI` in the production environment.
3. Restrict database network access to the hosting environment.
4. Implement and verify authentication/authorization before public access.
5. Deploy to a private/staging URL first.
6. Test create, duplicate rejection, filtering, edit, delete, CSV and print/PDF with non-production sample data.
7. Confirm every field heading and the organization's financial calculation policy before live use.
