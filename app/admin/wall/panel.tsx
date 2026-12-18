"use client";

import { useActionState, useState } from "react";
import type { Greeting } from "../../../lib/greeting-types";

const date = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short",
});

export default function Panel({ greetings, removed, change }: {
  greetings: (Greeting & { hidden?: boolean })[];
  removed: (Greeting & { hidden?: boolean })[];
  change: (previous: string, data: FormData) => Promise<string>;
}) {
  const [query, search] = useState("");
  const [trash, setTrash] = useState(false);
  const [count, show] = useState(20);
  const [status, action, pending] = useActionState(change, "");
  const term = query.trim().normalize().toLowerCase();
  const rows = (trash ? removed : greetings).filter(row =>
    [row.name, row.message].some(value => value.normalize().toLowerCase().includes(term)));
  return <section className="admin-form">
    <label>Search by name or message
      <input type="search" value={query} onChange={event => { search(event.target.value); show(20); }} />
    </label>
    <div>
      <button type="button" disabled={!trash} onClick={() => setTrash(false)}>Greetings ({greetings.length})</button>{" "}
      <button type="button" disabled={trash} onClick={() => setTrash(true)}>Trash ({removed.length})</button>
    </div>
    <p role="status">{pending ? "Saving…" : status}</p>
    {!rows.length && <p>No greetings found.</p>}
    {rows.slice(0, count).map(row => (
      <article className="admin-fields" key={row.id} style={{ overflowWrap: "anywhere" }}>
        <strong>{row.name}</strong> · <time dateTime={row.createdAt}>{date.format(new Date(row.createdAt))} IST</time>
        {row.hidden && <p>Hidden by filters</p>}
        <p style={{ whiteSpace: "pre-wrap", marginBlock: "1rem" }}>{row.message}</p>
        <form action={action} onSubmit={event => {
          if (!window.confirm((trash ? "Restore" : "Move to trash") + " — " + row.name + "?")) event.preventDefault();
        }}>
          <input type="hidden" name="id" value={row.id} />
          <input type="hidden" name="mode" value={trash ? "restore" : "remove"} />
          <button disabled={pending}>{trash ? "Restore" : "Delete"}</button>
        </form>
      </article>
    ))}
    {rows.length > count && <button onClick={() => show(count + 20)}>Show more</button>}
  </section>;
}
