# Product Registry

## Local setup

1. Import `C:\Users\91888\Desktop\brands (2).sql` into MariaDB/MySQL.
2. Copy `.env.example` to `.env` and enter the database credentials.
3. Run `npm run server` in one terminal and `npm run dev` in another.

The Vite development server proxies `/api` calls to the API at port `3001`.

## Verification

With the API server running and a dedicated development database configured, run:

```bash
npm run test:api
```

The integration test creates a uniquely named temporary category and brand, verifies create/read/update/delete flows, and removes its test records afterwards.

## Schema note

No new field is required for normal brand, category, and model CRUD. The dump links each model to a product, and products can have multiple categories; therefore a model cannot be assigned to one exact category when a product belongs to several categories. If exact per-model category reporting or category-level cascade deletion is required, add the optional `models.category_id` foreign key.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
