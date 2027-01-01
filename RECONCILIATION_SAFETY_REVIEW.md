# Reconciliation Safety Review

## Migration

`supabase/migrations/20261231180000_live_schema_reconciliation.sql`

Status: Applied to the linked production project after explicit user authorization.

## Live-to-migration differences

| Live object | Reconciliation behavior |
|---|---|
| Profiles without email/role | Add email/role, backfill, add role constraint and protection trigger |
| Addresses with pin | Add postal_code/district/landmark/label, backfill and synchronize |
| Reviews with comment/approved | Add body/status, synchronize both representations |
| Notifications with message/is_read | Add body/read_at, synchronize both representations |
| Missing carts/wishlists | Create only when missing |
| Missing newsletter/contact/payments | Create only when missing |
| Missing idempotency table | Create only when missing |
| Bigint variant/image IDs | Add identity defaults starting above existing maximum IDs |
| Missing storage bucket/policies | Insert bucket and create missing policies |
| Live place_cod_order | Preserve and tighten grants; do not replace function |

## Data preservation

The migration only:

- Backfills new columns from existing live values.
- Creates missing profile rows from existing auth users.
- Creates missing application tables.
- Adds missing indexes, constraints, triggers, policies, RPCs, and grants.
- Expands an existing order-status check constraint.

It does not:

- Delete rows.
- Drop tables.
- Drop columns.
- Drop the live checkout function.
- Disable RLS.
- Change existing order or product records outside the additive backfills.

## Admin and role safety

- Public registration receives `role = 'customer'`.
- Ordinary authenticated users cannot change `role` or profile identity.
- `is_admin()` reads only `profiles.role`.
- Admin policy operations remain denied unless a profile is explicitly marked `admin`.
- No migration statement assigns an admin role.

## Policy conflict check

Existing live policies are preserved.
The migration creates reconciliation policy names only when absent.
It does not drop or rename existing policies.

## SQL validation

`libpg-query` successfully parsed the reconciliation migration.
Semantic execution validation on the live database requires production backup approval and migration approval.

## Backup verification checklist

Before applying the reconciliation migration:

1. Supabase Dashboard: open Project Settings, Database/Backups.
2. Verify backup/PITR availability for the production project.
3. Confirm the newest recoverable point is after the live catalog state.
4. Record the backup/PITR timestamp and verify restore eligibility.
5. Alternatively, obtain an approved database connection and run `pg_dump --format=custom`.
6. Store the dump outside the public repository and GitHub Pages.
7. Verify the dump can be restored using a non-production PostgreSQL environment.
8. Record existing row counts for profiles, products, categories, variants, images, orders, and private records.

Do not proceed unless a recoverable backup is verified.

## Exact pre-deployment commands

Read-only status:

```sh
npx supabase migration list --remote
npx supabase db diff --remote --from migrations --to remote --output abhipray-live-reconciliation.diff.sql
```

Do not use `db push` until backup and reconciliation approval are complete.

After explicit separate approval:

```sh
npx supabase db push --remote --include-all
npx supabase migration list --remote
```
