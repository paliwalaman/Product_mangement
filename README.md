# Product Registry

## Production deployment

This app assumes the target MySQL/MariaDB database already exists and is configured through environment variables.

1. Set the required database variables in the production environment.
2. Install dependencies with `npm install`.
3. Build the frontend with `npm run build`.
4. Start the API server with `npm run server`.

The API serves the frontend build and exposes the `/api` endpoints on port `3001` by default.

## Environment variables

The server reads the following variables from the environment:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `PORT`

If the database structure is already present, no extra bootstrap or test scripts are required.
