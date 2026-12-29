# ABHIPRAY storefront

React 19, Vite, React Router and Supabase storefront based on the supplied ABHIPRAY design references.

## Local development

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

`npm run build` creates the deployable Vite bundle in `dist/`; `npm run lint` runs ESLint.

Without Supabase credentials, the catalog and coupons use the supplied design data and checkout can record a local **COD-only** demonstration order. Cart and wishlist state currently use browser local storage for guests and signed-in customers alike; they persist on that browser but are not yet synchronized to Supabase or shared across devices. A local order is not sent to the business.

## Supabase setup

1. Create a Supabase project and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. These are public client settings; never put the service-role key in a `VITE_` variable or browser code.
2. Apply `supabase/migrations/20261227000000_initial_schema.sql`, then run `supabase/seed.sql` to load the design-derived categories, products, variants, images and coupon examples.
3. Configure the Auth site URL and redirect allowlist for local and production origins. Enable email confirmation and configure the Google OAuth and SMS/OTP providers in Supabase before exposing those buttons to customers.
4. Configure and deploy the COD Edge Function:

   ```sh
   supabase secrets set SUPABASE_URL=https://YOUR_PROJECT.supabase.co SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY COD_ENABLED=true COD_ALLOWED_STATES="Assam,Delhi,Karnataka,Maharashtra,West Bengal" STOREFRONT_ORIGIN=https://YOUR_DOMAIN
   supabase functions deploy place-order
   ```

   The function validates authenticated sessions, COD eligibility, customer/address inputs and order contents, and invokes the database transaction with the service key kept server-side. `supabase/config.toml` disables gateway JWT verification so guest orders can reach the function; the function itself verifies any supplied bearer token.

The migration enables RLS and limits customer records by owner. Admin data writes require `profiles.role = 'admin'`; role self-assignment is blocked. Assign the first admin only through a trusted server-side/database administrator workflow. A storefront admin interface and image-upload workflow are not included yet.

## Payments and production launch

- UPI, cards and net banking are deliberately not accepted as successful payments. A real gateway is not configured. Before enabling online payment, implement server-side gateway order creation, signature/webhook verification, idempotency and payment-state transitions; never infer payment from a browser callback.
- COD eligibility and supported states must match between the `VITE_COD_*` storefront settings and Edge Function `COD_*` secrets. The database order routine independently validates inventory, coupon rules and totals.
- The source design references use remote `googleusercontent` product images. Those URLs returned blocked/unauthorized responses during browser checks. Host approved, optimized product/gallery assets on a stable public origin and update the seeded URLs before launch.
- Replace `abhipray.example` in `public/robots.txt` and `public/sitemap.xml` with the production domain. Configure SPA fallback/rewrite to `index.html` at the hosting provider.
- Contact details, official social profile URLs, serviceable PIN codes, carrier commitments, cancellation/refund/return terms, privacy retention details, legal entity and grievance contact were not supplied. Obtain owner/legal approval and configure these before accepting live orders.
- Coupons (`ASSAM15`, `MUGA10`) are seeded with editable start/expiry dates and eligibility fields; update or deactivate them in Supabase rather than treating the sample dates as evergreen.

## Current boundaries

The storefront routes, search/filter/sort/pagination, local cart and wishlist, coupon calculations, checkout validation and account/auth screens are implemented. Supabase Auth, catalog/coupon reads, customer profile/address/order/review/return/notification access and the COD order backend require a configured project and provider credentials to exercise. Database migration/seed and Edge Function deployment have not been run against a live Supabase project in this workspace. Online payments, cart/wishlist account sync, shipment carrier integration, production admin UI, domain-specific legal content and hosted image assets remain launch work.
