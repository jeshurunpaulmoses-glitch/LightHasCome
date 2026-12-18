This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Editing the microsite

The editor lives at `/admin`. The public site uses its bundled content until a CMS is configured. Background illustrations, decorative art and animation aren’t editable in the CMS.

1. Create or select a Supabase project. Run [the CMS schema](supabase/christmas-cms.sql) once in its SQL Editor.
2. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the deployment environment and to `.env.local` for local testing. Use the project’s publishable key. Redeploy after configuring the variables.
3. In Supabase Authentication, disable public sign-ups and create confirmed email/password accounts only for your intended editors. Give each person a unique password privately.
4. Add each editor’s Auth user UUID to the access list in the SQL Editor.

   ```sql
   insert into public.christmas_editors (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

   Replace the example UUID with the correct user ID. To revoke access, delete that UUID from `public.christmas_editors`. The database and image upload policies check this list on every write.

5. Sign in at `/admin`, edit the copy or upload the logo, Nativity, or gallery pictures, then select **Publish changes**. Published media are public. Use only images cleared for publication.

The upload limit is 3 MB per publish. Images use immutable URLs to avoid stale caches. Superseded uploads can be removed in the Supabase dashboard after confirming they are no longer in use.

## Community greeting wall

Run `npm run dev` to use the wall locally with the private, Git-ignored `data/` directory. On Vercel, attach a private Blob store to production (BLOB_READ_WRITE_TOKEN) and configure GREETINGS_SECRET and GREETINGS_ORIGIN. The private wall/state.json holds approved greetings and rate records with conditional writes. Seven rotating snapshots capture greetings on active days. Other production hosts require a persistent volume. Visitors can make two attempts per rolling minute, five per hour and ten per day.

Set these environment variables for `npm run start` on the persistent host.

- `GREETINGS_DATA_DIR` is the absolute path to the mounted private directory. Keep it outside static file roots and preserve it across deployments.
- `GREETINGS_ORIGIN` is the site's canonical public origin, including scheme and any non-default port.
- `GREETINGS_SECRET` is a stable random secret of at least 32 bytes. Generate it with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and keep it in the hosting environment.
- `GREETINGS_TRUST_PROXY_HEADER` is optional. Set it to a header such as `x-real-ip` only if a trusted ingress removes incoming copies of that header, sets it to one validated client IP, and blocks direct access to the app. Until then, rate limiting uses the signed anonymous visitor cookie and a site-wide cap. With a trusted ingress configured, hashed shared-network limits also apply. No raw IP addresses are stored.

Only approved greetings are saved to `greetings.json`. The server keeps a previous snapshot and up to seven rolling daily snapshots when greetings are published. Private abuse records expire on subsequent activity. For durable backups, snapshot the volume independently. At the 2,000-greeting limit, new submissions stop until an operator archives or removes records.

A malformed primary file produces a temporary-unavailable response. To recover, stop every app process using the volume, copy the damaged file aside, validate the newest good backup, restore it as `greetings.json`, and restart. If an abrupt crash leaves an empty `.greetings.lock` directory, remove it only after stopping all writers. The filesystem must support atomic rename and exclusive directory creation. Keep primary files and backups outside any public file server.

The English filter uses Obscenity. The Tamil, Tanglish, and spam dictionaries live in `filters/`. Uncertain submissions are declined and discarded. Rule-based moderation has limited context and cannot guarantee that every problematic message will be recognized. A site operator can remove approved entries by ID from the private JSON file while the app is stopped.

Run `npm run build` followed by `node --test tests/greetings.integration.test.mjs` to exercise the API on an isolated volume in the ignored `data/` directory.
