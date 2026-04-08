# Backend (Node.js + Express + SQL Server)

## Setup
1. Create database in SQL Server, e.g. `pet_clinic`.
2. Run schema:
   - Use SSMS or sqlcmd to execute [database/schema.sql](database/schema.sql).
3. Copy `.env.example` to `.env` and update DB credentials and JWT secret.
4. Install dependencies:
   - `npm install`
5. Seed default users:
   - `npm run seed`
6. Start server:
   - `npm run dev`

## Default Accounts (after seed)
- `admin` / `1` (role: admin)
- `bs` / `1` (role: doctor)
- `letan` / `1` (role: receptionist)
- `duocsi` / `1` (role: pharmacist)
- `kh` / `1` (role: customer)

## API Base
- `http://localhost:5000/api`

## Auth
- POST `/auth/login`
  - body: `{ "username": "admin", "password": "1" }`

## Notes
- Most endpoints are protected by JWT. Use `Authorization: Bearer <token>`.
- Date/time fields follow FE format: `YYYY-MM-DD` and `HH:mm`.
