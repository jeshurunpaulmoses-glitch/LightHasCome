import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cmsConfigured, editorToken, siteContent } from "../site-content";
import { signOut } from "./actions";
import { EditorForm, SignInForm } from "./editor-form";
import "./admin.css";

export const metadata: Metadata = { title: "Microsite editor", robots: { index: false, follow: false } };

type Query = Promise<{ published?: string }>;

async function Editor({ searchParams }: { searchParams: Query }) {
  if (!cmsConfigured()) return <p>The editor needs a Supabase project before it can accept sign-ins.</p>;
  if (!(await editorToken())) return <SignInForm />;

  const { copy, images, row } = await siteContent(true);
  return (
    <>
      <form action={signOut}><button className="admin-button">Sign out</button></form>
      {(await searchParams).published === "1" && <p role="status">Changes published.</p>}
      {row ? <EditorForm key={row.version} version={row.version} copy={copy} images={images} />
        : <p>Published content could not be loaded. Confirm the CMS database is set up and try again.</p>}
    </>
  );
}

export default function AdminPage({ searchParams }: { searchParams: Query }) {
  return (
    <main className="admin">
      <Link href="/#home">View the microsite</Link>
      <h1>Microsite editor</h1>
      <Suspense fallback={<p>Loading editor…</p>}><Editor searchParams={searchParams} /></Suspense>
    </main>
  );
}
