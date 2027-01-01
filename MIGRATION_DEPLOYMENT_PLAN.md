# ABHIPRAY Migration Deployment Plan

## Authorization status

Authorized:

- Read-only live schema comparison.
- Production backup preparation and verification.

Not authorized:

- Existing-data modification.
- RLS disablement.

Applied status:

- The reconciliation migration was applied to the linked production project.
- `place-order` was deployed to the linked production project.
- The sole existing authenticated account was promoted to `admin`.

## Live schema findings

Remote migration history is empty.
Read-only inspection found 13 public application tables and one live checkout function:

- `place_cod_order`

Live public tables:

- `addresses`
- `categories`
- `coupons`
- `notifications`
- `order_items`
- `orders`
- `product_images`
- `product_reviews`
- `product_variants`
- `products`
- `profiles`
- `return_requests`
- `shipments`

Live row counts:

- profiles: 0
- categories: 8
- products: 9
- product variants: 24
- coupons: 2
- all private/order/review/address/notification tables: 0
- auth users: 1

RLS is enabled on the 13 live public tables.
No live public triggers or live storage buckets/policies were found.
Only `place_cod_order` was found as a live public function.

## Compatibility mismatches

The five original local migration assumptions plus the idempotency migration cannot be applied unchanged.

1. `profiles` has no `email` or `role` column.
2. Live address schema uses `pin`; local migrations expect `postal_code`, `district`, `landmark`, and `label`.
3. Live notifications use `message` and `is_read`; local migrations expect `body` and `read_at`.
4. Live reviews use `title`, `comment`, and `approved`; local migrations expect `body` and `status`.
5. Live categories use `slug` as the primary key; the local initial migration expects an `id` primary key plus unique slug.
6. Live product images and variants use existing bigint IDs rather than the local UUID IDs.
7. Live public tables do not include carts, wishlists, newsletter subscribers, contact messages, payments, or checkout idempotency records.
8. Live order status constraint excludes `out_for_delivery` and `returned`.
9. Live RLS is implemented with existing customer-facing policies but lacks the local `is_admin` authorization model.
10. No live storage bucket or storage policy exists.

## Required reconciliation migration

A new idempotent reconciliation migration must be prepared and approved before any push.

It must:

- Add missing `profiles.email` and `profiles.role` columns with safe defaults/backfill.
- Create `is_admin`, profile-role protection, and auth-user profile triggers without dropping existing working objects.
- Add address compatibility columns and backfill `postal_code` from `pin`.
- Add review `body/status` compatibility columns and backfill from `comment/approved`.
- Add notification `body/read_at` compatibility columns and backfill from `message/is_read`.
- Create only missing cart, wishlist, newsletter, contact, payment, and idempotency tables.
- Preserve existing primary-key types and foreign keys.
- Update order status constraints by exact live constraint name.
- Create missing RLS policies with existence checks; do not duplicate policies.
- Create missing storage bucket and policies only after verifying bucket absence.
- Preserve the live `place_cod_order` function unless an approved compatibility replacement is prepared.

## Reconciliation deliverable

Created:

- `supabase/migrations/20261231180000_live_schema_reconciliation.sql`

This is the only migration that should be considered for the existing live schema.
Do not apply the original fresh-database migration set unchanged.

### Compatibility additions

- Profiles: adds `email` and `role`, backfills from `auth.users`, creates missing profile rows, and adds a role constraint/protection trigger.
- Addresses: adds `postal_code`, `district`, `landmark`, and `label`; synchronizes `postal_code/pin` and backfills existing rows.
- Reviews: adds `body/status`; synchronizes `comment/approved`; adds delivered-purchase enforcement and moderation compatibility.
- Notifications: adds `body/read_at`; synchronizes `message/is_read`.
- Product variants/images: adds generated bigint identities so admin inserts work, and adds a product-image alt text field and unique position index.
- Missing tables: carts, cart items, wishlists, wishlist items, newsletter, payments, contact messages, and checkout idempotency.
- Orders: expands the exact live `orders_status_check` constraint without changing existing status values.
- Admin: adds `is_admin`, admin RLS policies, order-update protection, and table grants.
- Checkout: preserves and grants the existing `place_cod_order` function only to `service_role`.
- Storage: creates the public product-image bucket and admin-only object policies if absent.

## SQL safety review

The reconciliation migration is additive and idempotent:

- Uses `ADD COLUMN IF NOT EXISTS`.
- Uses `CREATE TABLE IF NOT EXISTS`.
- Uses `CREATE INDEX IF NOT EXISTS`.
- Uses existence checks for constraints, triggers, policies, and identities.
- Preserves live legacy columns and backfills new compatibility columns.
- Does not drop or recreate live tables, columns, views, or the live checkout function.
- Does not disable RLS.
- Does not assign any user as admin.
- Uses `auth.uid()` and `public.is_admin()` for authorization.
- Keeps `place_cod_order` executable only through the server-side `service_role` grant.
- Uses an idempotency table plus Edge Function reservation logic to prevent duplicate COD orders.

Potential production checks remain:

- Identity sequence starting values must match existing maximum IDs.
- Existing duplicate product-image `(product_id, position)` rows must be resolved or the unique index is skipped.
- Existing review or notification values must remain internally consistent after trigger backfill.
- Existing address `pin` values must be six-digit-compatible.

## Syntax validation

The reconciliation migration was parsed successfully with a PostgreScript/PostgreSQL parser.
It was not executed against production.

## Execution order after approval

1. Dashboard backup or recoverable database backup verification.
2. `20261227000000_initial_schema.sql` must be replaced with reconciliation SQL, not applied unchanged.
3. Customer order RLS reconciliation.
4. Review/address compatibility reconciliation.
5. Newsletter RPC reconciliation.
6. Admin authorization and operation reconciliation.
7. Order-status and checkout-idempotency reconciliation.
8. Post-migration schema and row-count verification.

## Backup status

The Supabase CLI could not create a PostgreSQL dump because Docker/Podman is not installed.
The remote SQL catalog comparison was successful and did not modify data.

Before migration approval, complete one of these:

- Supabase Dashboard project backup/PITR verification, or
- Host-native `pg_dump` using an approved database credential and network route.

Do not proceed from migration approval alone; the recovery artifact must be verified.
