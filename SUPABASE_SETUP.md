# ABHIPRAY Supabase Setup

## Public client configuration

Set in GitHub Actions:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

These values are public browser configuration. Do not place a service-role key in either value.

## Authentication

In Supabase Auth URL configuration, allow:

- `https://tonmoi7.github.io/Abhipray/reset-password`
- `https://tonmoi7.github.io/Abhipray/login`

For Google OAuth, configure the provider and add the deployed origin and callback URL to the provider allowlist.

## Admin assignment

After authorizing an existing account, use the SQL Editor as a database administrator:

```sql
update public.profiles
set role = 'admin', updated_at = now()
where email = 'AUTHORIZED_EXISTING_ACCOUNT_EMAIL';
```

Do not accept an admin role from registration metadata or frontend state.
Ordinary users remain blocked by `protect_profile_role` and RLS.

## Migration and data safety

Take a Supabase backup or verify recovery-point availability before applying migrations.
Verify existing product/customer data before and after migration.
Do not apply migrations in an ad hoc order; use the Supabase migration system.

## Edge secrets

Never store `SUPABASE_SERVICE_ROLE_KEY` in React, Vite, GitHub Actions, or repository files.
