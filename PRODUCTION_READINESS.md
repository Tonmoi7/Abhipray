# ABHIPRAY Production Readiness

## Status

The storefront, admin application, tests, and deployment configuration are implemented locally.
The reconciliation migration and `place-order` Edge Function have been applied/deployed after explicit user authorization.

## Completed locally

- Route-level code splitting and React Suspense loading.
- Customer/auth/account/cart/wishlist/checkout integration.
- Admin routes and role guard.
- Public and private Supabase RLS migration sources.
- COD Edge Function validation and idempotency reservation logic.
- GitHub Pages base-path and SPA fallback workflow.
- Sitemap and robots metadata for the GitHub Pages deployment.
- Vitest, jsdom, and React Testing Library setup.

## Production verification

- Reconciliation migration applied to the linked production project.
- `place-order` deployed and active with `verify_jwt=false`.
- Sole existing authenticated account promoted to `admin`.
- Live public catalog: 8 categories and 9 published products.
- Live missing tables created and compatibility columns verified.
- Live storage bucket and object policies created.
- Invalid checkout probe returned HTTP 400 and created no order.
- GitHub Pages workflow completed successfully.
- Live homepage serves the newly built JavaScript bundle.

## Migration safety

Six local migration files create or alter the production schema:

- `20261227000000_initial_schema.sql`
- `20261231130000_customer_order_rls.sql`
- `20261231140000_checkout_review_address_hardening.sql`
- `20261231150000_customer_account_services.sql`
- `20261231160000_admin_operation_permissions.sql`
- `20261231170000_order_status_and_idempotency.sql`

The linked migration history is empty, while live REST catalog data is accessible. This may indicate that the live schema was created manually or migrated outside Supabase migration history.
Do not apply the initial migration until live objects are compared.

### Migration details

1. Initial schema creates core tables and RLS. It is not re-runnable safely against an already-created live schema because it uses several non-`IF NOT EXISTS` table, trigger, and policy statements.
2. Customer order RLS adds/replace order, item, shipment, and return ownership policies. It drops only named legacy policies and is non-destructive.
3. Review/address hardening replaces matching triggers and does not change existing records or table structures.
4. Newsletter RPCs resubscribe or unsubscribe existing rows. Both functions are security definer and validate email format.
5. Admin operation permissions grant broader table privileges but RLS and the order-change trigger enforce admin authorization.
6. Order/idempotency migration adds `order_checkout_requests`, changes the order status constraint, and creates an additional index. It drops the existing status constraint only if named `orders_status_check`.

No migration has been applied to the linked production database.

## Edge Function

The live project currently reports an active function named `create-order`.
The local source is `place-order`; frontend checkout now tries `place-order` first and falls back to `create-order`.
Do not assume the live `create-order` implementation matches the local source until its behavior is verified with a dedicated test account.

Required Edge secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `COD_ENABLED`
- `COD_ALLOWED_STATES`
- `STOREFRONT_ORIGIN`

The service-role key must exist only in the Edge Function environment.

## Remaining launch actions

- Explicitly approve and verify migrations against the live schema.
- Deploy `place-order`.
- Configure Edge secrets.
- Assign exactly one authorized existing account as admin through SQL.
- Configure GitHub Pages secrets.
- Execute customer/admin live E2E verification with test accounts.
