"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { characterCount, greetingLimits, type Greeting, type GreetingPage } from "../lib/greeting-types";
import "./greeting-wall.css";

const english = {
  title: "Leave Your Greeting",
  subtitle: "Share the joy of Christmas with a heartfelt message.",
  name: "Your name",
  message: "Your Christmas greeting",
  privacy: "Your display name and message will be public. Please leave out private or contact information.",
  submit: "Share Your Greeting",
  submitting: "Sharing…",
  wall: "Community greetings",
  empty: "Be the first to share the joy of Christmas!",
  more: "View More Greetings",
  loading: "Loading greetings…",
  retry: "Try loading again",
  loadError: "We couldn't load the greetings. Please try again shortly.",
  success: "Your greeting has been shared. Merry Christmas!",
  rejected: "Please keep your greeting respectful, festive and appropriate for everyone.",
  limited: "You're sharing a lot of Christmas joy! Please try again in a little while.",
  unavailable: "We couldn't share your greeting right now. Please try again shortly.",
  length: "Enter a name of 2–40 characters and a greeting of 5–250 characters.",
};

const tamil = {
  title: "உங்கள் வாழ்த்தைப் பகிருங்கள்",
  subtitle: "மனமார்ந்த வாழ்த்துடன் கிறிஸ்துமஸ் மகிழ்ச்சியைப் பகிருங்கள்.",
  name: "உங்கள் பெயர்",
  message: "உங்கள் கிறிஸ்துமஸ் வாழ்த்து",
  privacy: "உங்கள் பெயரும் வாழ்த்தும் அனைவருக்கும் தெரியும். தனிப்பட்ட தகவல்களையோ தொடர்பு விவரங்களையோ பகிர வேண்டாம்.",
  submit: "உங்கள் வாழ்த்தைப் பகிருங்கள்",
  submitting: "பகிரப்படுகிறது…",
  wall: "சமூக வாழ்த்துகள்",
  empty: "கிறிஸ்துமஸ் மகிழ்ச்சியை முதலில் பகிருங்கள்!",
  more: "மேலும் வாழ்த்துகளைப் பார்க்க",
  loading: "வாழ்த்துகள் ஏற்றப்படுகின்றன…",
  retry: "மீண்டும் முயலுங்கள்",
  loadError: "வாழ்த்துகளை ஏற்ற முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.",
  success: "உங்கள் வாழ்த்து பகிரப்பட்டது. இனிய கிறிஸ்துமஸ் வாழ்த்துகள்!",
  rejected: "அனைவருக்கும் ஏற்ற, மரியாதையான கிறிஸ்துமஸ் வாழ்த்தைப் பகிருங்கள்.",
  limited: "நீங்கள் நிறைய வாழ்த்துகளைப் பகிர்ந்துள்ளீர்கள்! சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.",
  unavailable: "உங்கள் வாழ்த்தை இப்போது பகிர முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.",
  length: "2–40 எழுத்துகள் கொண்ட பெயரையும் 5–250 எழுத்துகள் கொண்ட வாழ்த்தையும் உள்ளிடுங்கள்.",
};

type SubmissionStatus = "success" | "rejected" | "limited" | "unavailable" | "length";

async function fetchPage(before?: string, signal?: AbortSignal): Promise<GreetingPage> {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  const response = await fetch(`/api/greetings${query}`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load greetings.");
  return response.json();
}

function appendUnique(current: Greeting[], incoming: Greeting[]) {
  const present = new Set(current.map(greeting => greeting.id));
  return [...current, ...incoming.filter(greeting => !present.has(greeting.id))];
}

export default function GreetingWall({ useTamil }: { useTamil: boolean }) {
  const labels = useTamil ? tamil : english;
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [greetings, setGreetings] = useState<Greeting[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus | null>(null);
  const submitting = useRef(false);
  const paging = useRef(false);
  const count = characterCount(message.trim());

  useEffect(() => {
    const controller = new AbortController();
    void fetchPage(undefined, controller.signal).then(page => {
      setGreetings(current => appendUnique(current, page.greetings));
      setCursor(page.nextCursor);
      setLoading(false);
    }).catch(() => {
      if (controller.signal.aborted) return;
      setLoadError(true);
      setLoading(false);
    });
    return () => controller.abort();
  }, []);

  async function loadMore() {
    if (paging.current || loading) return;
    paging.current = true;
    setLoading(true);
    setLoadError(false);
    try {
      const page = await fetchPage(cursor ?? undefined);
      setGreetings(current => appendUnique(current, page.greetings));
      setCursor(page.nextCursor);
    } catch {
      setLoadError(true);
    } finally {
      paging.current = false;
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = new FormData(event.currentTarget);
    const nameCount = characterCount(name.trim().replace(/ +/g, " "));
    if (nameCount < 2 || nameCount > greetingLimits.name || count < 5 || count > greetingLimits.message) {
      setStatus("length");
      return;
    }
    submitting.current = true;
    setSending(true);
    setStatus(null);
    try {
      const response = await fetch("/api/greetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message, website: form.get("website") }),
      });

      if (!response.ok) {
        setStatus(response.status === 429 ? "limited" : response.status >= 500 ? "unavailable" : "rejected");
        return;
      }
      const result: { greeting: Greeting } = await response.json();
      setGreetings(current => [result.greeting, ...current.filter(greeting => greeting.id !== result.greeting.id)]);
      setName("");
      setMessage("");
      setStatus("success");
    } catch {
      setStatus("unavailable");
    } finally {
      submitting.current = false;
      setSending(false);
    }
  }

  return (
    <section id="leave-your-greeting" className="chapter greeting-community" aria-labelledby="leave-greeting-title" tabIndex={-1}>
      <div className="chapter-inner">
        <h2 id="leave-greeting-title">{labels.title}</h2>
        <p>{labels.subtitle}</p>
        <form className="community-form" onSubmit={submit} aria-describedby="greeting-privacy" aria-busy={sending}>
          <label htmlFor="community-name">{labels.name}</label>
          <input id="community-name" name="name" autoComplete="name" value={name} maxLength={180} required onChange={event => setName(event.target.value)} />
          <div className="community-message-label">
            <label htmlFor="community-message">{labels.message}</label>
            <span id="greeting-counter" data-over={count > greetingLimits.message}>{count}/{greetingLimits.message}</span>
          </div>
          <textarea id="community-message" name="message" value={message} maxLength={1400} rows={4} required
            aria-describedby="greeting-counter" onChange={event => setMessage(event.target.value)} />
          <div hidden aria-hidden="true">
            <input type="text" name="website" autoComplete="off" tabIndex={-1} />
          </div>
          <p id="greeting-privacy">{labels.privacy}</p>
          <button className="community-submit" type="submit" disabled={sending || count > greetingLimits.message}>
            {sending && <span className="community-spinner" aria-hidden="true" />}
            {sending ? labels.submitting : labels.submit}
          </button>
          <div className="community-feedback" role="status">
            {status && <p key={status} data-success={status === "success"}>{labels[status]}</p>}
          </div>
        </form>
        <div className="community-wall" aria-labelledby="community-wall-title" aria-busy={loading}>
          <h3 id="community-wall-title">{labels.wall}</h3>
          {greetings.length > 0 && (
            <ul className="community-list">
              {greetings.map(item => (
                <li className="community-entry" key={item.id}>
                  <div className="community-entry-content">
                    <article>
                      <h4>{item.name}</h4>
                      <p>{item.message}</p>
                    </article>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {!loading && !loadError && !greetings.length && <p className="community-empty">{labels.empty}</p>}
          <div className="community-paging" role="status">
            {loading && <p>{labels.loading}</p>}
            {loadError && <p>{labels.loadError}</p>}
          </div>
          {(cursor || loadError) && (
            <button type="button" className="chapter-link community-more" disabled={loading} onClick={loadMore}>
              {loadError ? labels.retry : labels.more}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
