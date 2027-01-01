# ABHIPRAY Storefront

React 19, Vite, React Router, Supabase, and GitHub Pages implementation for the ABHIPRAY Assamese handloom storefront.

## Local development

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

## Verification

```sh
npm run lint
npm run test
npm run build
npm run preview
```

## Supabase

Set only public browser variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_COD_ENABLED`
- `VITE_COD_ALLOWED_STATES`

Never put `SUPABASE_SERVICE_ROLE_KEY` in a `VITE_*` variable or browser code.

See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md), [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md), [TESTING_GUIDE.md](./TESTING_GUIDE.md), and [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md).
