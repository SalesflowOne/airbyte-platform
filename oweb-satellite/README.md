# Airbyte — OWeb satellite

Workspace data-pipeline console for the One OS, built from
[`docs/SATELLITE_ONBOARDING_KIT.md`](https://github.com/SalesflowOne/OWeb/blob/main/docs/SATELLITE_ONBOARDING_KIT.md).

This is **not** the Airbyte OSS Gradle/Kotlin stack. The full platform
cannot run on Vercel. This app is the satellite surface:

- Shared Auth (`auth.oweb.one`, session key `ao-supabase-auth`)
- `ab_*` tables on the One OS Supabase
- `GET /sso?launch_token=` launch from the OWeb App Store
- App activation via `ao_upsert_app_activation`

## Local

```bash
cp .env.example .env
npm install
npm run dev
```

## Vercel

Root directory: `oweb-satellite`. Framework: TanStack Start.
Env vars are copied from the `oweb` Vercel project (see `.env.example`).
