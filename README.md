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
