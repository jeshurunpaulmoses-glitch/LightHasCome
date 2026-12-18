import { Suspense } from "react";
import { refresh } from "next/cache";
import { moderationRows, moveGreeting } from "../../../lib/blob-wall";
import { moderateGreeting } from "../../../lib/moderation";
import { authorized, login, logout } from "./session";
import Panel from "./panel";
import "../admin.css";

export const metadata = { title: "Greeting moderation", robots: { index: false, follow: false } };

async function change(_: string, form: FormData) {
  "use server";
  if (!(await authorized())) return "Session expired. Refresh and sign in again.";
  const id = form.get("id");
  const mode = form.get("mode");
  if (typeof id !== "string" || !["remove", "restore"].includes(String(mode))) return "Invalid action.";
  try {
    const result = await moveGreeting(id, mode === "restore");
    refresh();
    return result;
  } catch {
    return "Could not confirm the change. Refresh before retrying.";
  }
}

async function Dashboard() {
  if (!(await authorized())) return (
    <form className="admin-form" action={login}>
      <label>Developer password<input required name="password" type="password" autoComplete="current-password" /></label>
      <button>Sign in</button>
    </form>
  );
  const rows = await moderationRows().catch(() => null);
  return <>
    <form action={logout}><button className="admin-button">Sign out</button></form>
    {rows ? <Panel change={change} removed={rows.removed} greetings={rows.greetings.map(item => ({
      ...item, hidden: moderateGreeting(item.name, item.message) !== "approved",
    }))} /> : <p role="alert">Storage unavailable. Refresh to retry.</p>}
  </>;
}

export default function WallAdmin() {
  return <main className="admin">
    <h1>Greeting moderation</h1>
    <Suspense fallback={<p>Loading…</p>}><Dashboard /></Suspense>
  </main>;
}
