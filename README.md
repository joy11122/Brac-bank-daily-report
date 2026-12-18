# BRAC Microfinance Daily Report

Next.js 16 + TypeScript + Tailwind CSS + MongoDB/Mongoose.

## Local setup
1. Install Node.js 22+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `MONGODB_URI`.
4. Run `npm run dev`.

## Features currently implemented
- Dynamic report-entry form generated from `src/lib/report-fields.ts`.
- Server-side validation and MongoDB persistence.
- Duplicate serial-number protection per report date.
- Date-filtered report list, CSV export, and browser print/PDF.
- GitHub Actions lint, type-check, and build workflow.

## Important limitations before production
- Several source-photo headings are unclear. Confirm labels, units, and formulas with a straight, high-resolution scan before using operational data.
- Cumulative and achievement calculations are intentionally not automated until their official definitions are confirmed.
- Authentication/authorization and audit logging are not implemented yet. Do not deploy this app publicly or enter real member/financial data until access control is added.
- MongoDB Atlas must be configured using a private environment variable. Never commit credentials.

## Commands
- `npm run lint`
- `npm run typecheck`
- `npm run build`
