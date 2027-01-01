# ABHIPRAY Deployment Guide

## GitHub Pages

The workflow deploys `main` with `/Abhipray/` as the Vite base path.

Configure repository secrets:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_COD_ENABLED`
- `VITE_COD_ALLOWED_STATES`

Never add `SUPABASE_SERVICE_ROLE_KEY` to GitHub Secrets or `VITE_*` variables.

The workflow copies `dist/index.html` to `dist/404.html` and adds `.nojekyll`.

## Supabase migrations

Do not run migrations until a schema comparison and backup are approved.

After approval:

```sh
npx supabase db push --remote --include-all
npx supabase migration list --remote
```

Verify migration records, tables, policies, functions, grants, and existing product counts after execution.

## Edge Function

Set server-only secrets using the Dashboard or CLI:

```sh
npx supabase secrets set \
  SUPABASE_URL="https://YOUR_PROJECT.supabase.co" \
  SUPABASE_ANON_KEY="YOUR_PUBLIC_ANON_KEY" \
  SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVICE_ROLE_KEY" \
  COD_ENABLED=true \
  COD_ALLOWED_STATES="Assam,Delhi,Karnataka,Maharashtra,West Bengal" \
  STOREFRONT_ORIGIN="https://tonmoi7.github.io"
```

Deploy only after migration approval:

```sh
npx supabase functions deploy place-order --remote
```

The live project currently also reports an active `create-order` function.
Keep the frontend fallback during migration and Edge deployment; remove it only after `place-order` is deployed and verified.

## Production troubleshooting

- No catalog data: verify migration/seed state and public RLS policies.
- Auth redirect failure: configure the GitHub Pages URL in Supabase Auth redirect allowlist.
- Edge 401/503: verify function secrets and Supabase authorization configuration.
- COD unavailable: verify frontend and Edge allowed-state values.
- Route refresh failure: verify `404.html` was generated and Pages artifact uploaded.
