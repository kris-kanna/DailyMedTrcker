# Family MedTrack

A starter website for one family administrator to manage family profiles and medication records.

## Before using real family information

This is a development starter, not a clinically validated medication system. Do not enter real health information until you have configured Supabase authentication, reviewed the database security policies, deployed over HTTPS, and tested access controls. This version does not send reminders, track dose events, or provide medical advice.

## Requirements

- Node.js 20.9 or later
- A Supabase project
- A terminal

## Run locally

1. Extract this folder.
2. In the project folder, run:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local`.
4. In Supabase, open Project Settings → API and copy:
   - Project URL
   - anon/public key

   Put those values in `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

5. In Supabase → SQL Editor, run the contents of `supabase/schema.sql`.
6. In Supabase Authentication settings:
   - Disable public sign-ups.
   - Create the single administrator user manually using the dashboard's user management.
   - Enable a strong password and multi-factor authentication if available.
7. Run:

   ```bash
   npm run dev
   ```

8. Open http://localhost:3000 and sign in with the administrator account.

## What works in this starter

- Administrator email/password sign-in through Supabase Auth
- Add family members
- Select a family member
- Add medication records and optional remaining quantity
- Persistent storage in Supabase
- Row Level Security policies restricting records to their owner

## Important next development steps

- Add dose schedules and dose-event history (taken / skipped / missed)
- Add reliable reminder delivery with time-zone handling
- Add refill thresholds and alerts
- Add audit logs and record correction history
- Add data export, backup, and account recovery procedures
- Review privacy, security, and applicable legal requirements before production use

Never put the Supabase service-role key in browser code or in a `NEXT_PUBLIC_` variable. The browser app must use only the anon/public key; Row Level Security enforces access.
