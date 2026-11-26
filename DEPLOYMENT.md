# Deployment

The website is a **Render Static Site** (free). There is no server: the browser talks to
**Supabase** directly, and Supabase's database permissions (Row Level Security) decide what each
visitor and admin may read or change.

Deploying the website **never changes Supabase data**. Render only builds the code and serves
files. Client data (services, prices, hours, appointments, admin accounts) lives in Supabase and
changes only when an admin saves something or someone runs SQL in Supabase.

## Branches

| Branch | Purpose |
|---|---|
| `production` | What the client sees. Render deploys this branch automatically on every push. |
| `develop` | Day-to-day work: phone notifications, bot protection, and other new features. |

Workflow:

1. Work and commit on `develop`.
2. Before releasing, run `npm test` and `npm run build` on `develop`. Both must pass.
3. Merge `develop` into `production` and push. Render redeploys within a few minutes.
4. If a release breaks something, open the site in Render, go to **Events**, and use
   **Rollback** on the previous deploy. Then fix it on `develop`.

Never commit `.env.local` or any Supabase secret key. `npm run test:security` checks this.

## Render settings

Either create the site from the Blueprint (**New → Blueprint**, pick the repository; Render reads
[render.yaml](render.yaml)) or create it by hand with **New → Static Site** and these settings:

| Setting | Value |
|---|---|
| Repository | `Normano1101/Serenity-Lavish-Lashes` |
| Branch | `production` |
| Root directory | *(leave blank)* |
| Build command | `npm ci && npm run build` |
| Publish directory | `dist` |
| Auto-deploy | On commit |
| Pull request previews | Off |

**Environment** (add before the first deploy; Vite builds these into the site, so changing one
needs a redeploy):

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | From Supabase → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | From the same page: the **anon / publishable** key. **Never** the `service_role` or secret key. |
| `VITE_ENABLE_PUBLIC_BOOKINGS` | `false` (keep until bot protection is added) |
| `NODE_VERSION` | `22` |

**Redirects/Rewrites** (needed so refreshing `/admin` or `/pricing` works):

| Source | Destination | Action |
|---|---|---|
| `/*` | `/index.html` | Rewrite |

If the Supabase keys are missing, the deployed site shows "Website not configured" instead of
running the browser-only demo, so `/admin` is never left open by mistake.

## Supabase settings

In the Supabase dashboard for the project:

1. **Authentication → URL Configuration**
   - **Site URL:** the Render address, for example `https://serenity-lavish-lashes.onrender.com`
     (later, the custom domain).
   - **Redirect URLs:** add the same address. Keep `http://localhost:5173` for local development.
2. **Authentication → Sign In / Providers**
   - Turn **off** "Allow new users to sign up". Admin accounts are created by hand (below). Even if
     sign-ups were on, a new account has the `unassigned` role and can't do anything, but there is
     no reason to allow them.
3. **Client admin account**
   - **Authentication → Users → Add user → Create new user**, with the client's email and a strong
     temporary password, and **Auto Confirm User** ticked.
   - Sign in to the website as the super admin, open **Admin Accounts**, and give the new account
     the **Owner** role. Owners can edit services, prices, durations, hours, time off, and
     appointments, but cannot manage admin accounts.
   - Send the client the website address and temporary password separately, and ask them to keep
     it private.
4. **Free plan:** Supabase pauses free projects after a period without activity. Before the site
   is relied on for real bookings, move the project to a paid plan.

## Database migrations and client data

Migrations in `supabase/migrations/` are run **by hand** in the Supabase SQL Editor. Nothing runs
them automatically, and deploying the website does not run them.

Rules that protect client data:

- **Never re-run a migration that has already been applied.** Several early ones reset service
  names, re-activate starter lash sets, or overwrite durations and settings.
- Run only the new ones, in timestamp order, and record them in the table below.
- New migrations must only add things or change what a feature needs. Never write a migration
  that overwrites prices, services, hours, or appointments the client may have edited.
- Before running anything that changes data, take a backup (Database → Backups on a paid plan, or
  export the tables from the Table Editor).

Live project status, last checked 2026-11-25:

| Migration | Status |
|---|---|
| `20261012000000` – `20261012070000` | Applied (verified: tables, functions, and all security tests pass) |
| `20261112000000_standard_90_minute_durations` | Applied (all services are 90 minutes) |
| `20261112010000_texas_business_timezone` | Applied (time zone is `America/Chicago`) |
| `20261112020000_two_hour_booking_interval` | **Not applied**: the live interval is still 30 minutes |
| `20261125000000_pause_public_booking` | **Not applied**: the public booking function is still callable |

## Before each release

```bash
npm test          # security (live database, read-only attacks), browser, and unit tests
npm run build     # must finish without errors
```

## Client test checklist

On the Render address:

- [ ] Home, About, Portfolio, Pricing, Book, and Reviews pages load, including after a refresh.
- [ ] The Pricing page shows the real prices.
- [ ] The Book page shows prices and open times, and says online booking is not available yet.
- [ ] `/admin` asks for a sign-in; the client can sign in with their account.
- [ ] Services: change a price and a duration, save, refresh, and check the Pricing page.
- [ ] Availability: change hours or add time off, save, and check the open times.
- [ ] Appointments: add, edit, reschedule, and cancel a test appointment.
- [ ] Sign out works, and `/admin` asks for a sign-in again afterwards.
