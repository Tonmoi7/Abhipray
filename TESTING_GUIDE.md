# ABHIPRAY Testing Guide

## Unit/component tests

```sh
npm test
npm run test:watch
```

The test environment uses Vitest, jsdom, and React Testing Library.

## Current coverage

- Indian currency formatting.
- GitHub Pages navigation URL handling.
- Login, protected account redirect, and not-found routing.

## Live integration testing

Use an isolated Supabase test project or dedicated test accounts and test data.

Never run integration tests against live customer data or real orders.
Do not mark test COD orders paid or modify existing customer orders.

Before live checkout testing, verify:

- Test products and variants have controlled stock.
- COD states match frontend and Edge configuration.
- The test account has a non-admin profile.
- A separate authorized test account can validate admin operations.
