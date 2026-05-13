# ALMIRENE DX Platform

Mobile-first Angular workspace for:

- ALMIRENE DX public landing / about page
- Dynamic School Management System showcase page
- Hidden internal `/login` page for ALMIRENE users
- Guarded internal portal for dashboard, finance, tickets, inquiries, and settings

## Stack

- Angular 21 workspace using standalone components, signals, lazy routes, and strict TypeScript settings
- Mock client-side persistence for development through `localStorage` / `sessionStorage`
- Database-ready SQL Server scripts under `/database` for future Azure SQL or MSSQL-backed API work

## Routes

- `/` → ALMIRENE DX landing page
- `/school-management-system` → School Management System showcase page
- `/login` → internal login page (not linked from public pages)
- `/app/dashboard` → guarded internal portal

## Development login

This workspace uses **development-only mock authentication** because no backend/API was requested yet.

- Email: `internal@almirenedx.com`
- Password: `AlmireneDX#2026`

Replace the mock auth service with a real backend or identity provider before production deployment.

## Environment files

Environment files are stored in `src/environment/`:

- `environment.ts` → development
- `environment.qat.ts` → QAT
- `environment.prod.ts` → production

These files intentionally contain **no database passwords or storage secrets**. Keep secrets in a backend API, Azure Key Vault, or deployment-level secret store.

## Commands

```bash
npm install
npm run start
npm run start:qat
npm run build:dev
npm run build:qat
npm run build:prod
```

## Database folder

`/database` includes SQL Server/Azure SQL-ready scripts for:

- internal users
- finance transactions
- client tickets
- public inquiries
- public website configuration JSON
- file asset metadata

## Notes for the next phase

- Move auth to ASP.NET Core / Node API with Azure SQL
- Move file uploads to Azure Storage Account
- Keep Angular as the presentation layer only
- Keep SQL connection strings and storage keys out of the frontend