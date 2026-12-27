import { useEffect, useRef, useState } from "preact/hooks";
import "../styles/ask.css";

interface Course { slug: string; title: string; semester: string }
interface Source { number: number; title: string; url: string; section: string }
interface Message { role: "user" | "assistant"; content: string; html?: string; sources?: Source[] }
interface Saved { messages: Message[]; course: string; open: boolean }

const MAX_QUESTION = 600;
const STORAGE_KEY = "idc-ask";
const EXAMPLES = [
  "What topics come up most in past papers?",
  "What are the common mistakes to avoid in the exam?",
  "Which formulas do I need to know for the exam?",
];

/** The chat lives in this tab's session storage, so following a source link doesn't lose it. */
function load(): Saved | null {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null"); } catch { return null; }
}

export default function AskPanel({ subject, courses }: { subject?: string; courses: Course[] }) {
  const [open, setOpen] = useState(false);
  const [course, setCourse] = useState(subject ?? "");
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = useRef(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController>();
  const courseTitle = courses.find((c) => c.slug === course)?.title;

  useEffect(() => {
    const saved = load();
    // A chat about one course doesn't follow the reader into another.
    if (saved && (!subject || saved.course === subject)) {
      setMessages(saved.messages);
      setCourse(saved.course);
      // On a phone the panel covers the page, so a followed link should show the page.
      setOpen(saved.open && matchMedia("(min-width: 641px)").matches);
    }
    ready.current = true;
  }, []);

  useEffect(() => {
    if (!ready.current) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, course, open })); } catch {}
  }, [messages, course, open]);

  useEffect(() => {
    const el = list.current;
    if (!open || !el || !messages.length) return;
    // Show a new answer from its first line rather than its last.
    const last = el.querySelector<HTMLElement>(".ask-message:last-of-type");
    el.scrollTop = !busy && messages.at(-1)?.role === "assistant" && last ? last.offsetTop - 12 : el.scrollHeight;
  }, [messages, busy, open]);

  // On the document, because sending disables the button and focus can fall back to the page.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const show = () => { setOpen(true); requestAnimationFrame(() => input.current?.focus()); };
  const hide = () => { setOpen(false); requestAnimationFrame(() => launcher.current?.focus()); };
  const reset = () => { request.current?.abort(); setMessages([]); setError(""); setBusy(false); };

  async function send(text: string) {
    text = text.trim();
    if (!text || busy) return;
    if (!course) { setError("Pick a course first."); return; }
    const history = messages.slice(-4).map(({ role, content }) => ({ role, content }));
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setQuestion("");
    setBusy(true);
    setMessages((current) => [...current, { role: "user", content: text }]);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: text, subject: course, history }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.answer) throw new Error(result.error);
      setMessages((current) => [...current, { role: "assistant", content: result.answer, html: result.html, sources: result.sources }]);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setMessages((current) => current.slice(0, -1));
      setQuestion(text);
      const offline = cause instanceof TypeError;
      setError((!offline && cause instanceof Error && cause.message) || "I couldn't get an answer just now. Please try again.");
    }
    setBusy(false);
  }

  if (!open) {
    return (
      <button ref={launcher} class="ask-launcher" type="button" onClick={show}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.6-2.9A7.5 7.5 0 1 1 20 11.5z" /><path d="M9.5 10h6M9.5 13h4" /></svg>
        Ask the notes
      </button>
    );
  }

  return (
    <section class="ask-panel" role="dialog" aria-label="Ask the notes">
      <header class="ask-header">
        <div class="ask-heading">
          <h2>Ask the notes</h2>
          {subject && <p>{courseTitle}</p>}
        </div>
        {messages.length > 0 && <button type="button" class="ask-new" onClick={reset}>New chat</button>}
        <button type="button" class="ask-close" aria-label="Close" onClick={hide}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>

      {!subject && (
        <label class="ask-course">
          <span>Course</span>
          <select value={course} onChange={(e) => { reset(); setCourse(e.currentTarget.value); }}>
            <option value="" disabled>Pick a course</option>
            {[...new Set(courses.map((c) => c.semester))].map((semester) => (
              <optgroup label={semester}>
                {courses.filter((c) => c.semester === semester).map((c) => <option value={c.slug}>{c.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      )}

      <div class="ask-messages" ref={list} aria-live="polite">
        {messages.length === 0 && (
          <div class="ask-empty">
            <p>Ask about a concept, a worked solution or an exam question. Answers come from this site's notes, with links to the pages used.</p>
            {course && EXAMPLES.map((example) => <button type="button" onClick={() => send(example)}>{example}</button>)}
          </div>
        )}
        {messages.map((message, i) => message.role === "user"
          ? <p key={i} class="ask-message ask-question">{message.content}</p>
          : (
            <div key={i} class="ask-message ask-answer">
              <div class="ask-prose" dangerouslySetInnerHTML={{ __html: message.html ?? "" }} />
              {!!message.sources?.length && (
                <ol class="ask-sources" aria-label="Sources">
                  {message.sources.map((source) => (
                    <li>
                      <span>{source.number}</span>
                      <a href={source.url}>{source.title}</a>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))}
        {busy && <p class="ask-busy" role="status">Looking through the notes…</p>}
      </div>

      <form class="ask-form" onSubmit={(e) => { e.preventDefault(); send(question); }}>
        {error && <p class="ask-error" role="alert">{error}</p>}
        <div class="ask-input">
          <textarea
            ref={input} rows={2} maxLength={MAX_QUESTION} value={question}
            aria-label="Your question" placeholder="Ask a question…"
            onInput={(e) => setQuestion(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(question); }
            }}
          />
          <button type="submit" disabled={!question.trim() || busy} aria-label="Send">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
          </button>
        </div>
        <p class="ask-note">AI can be wrong, so check the linked notes. <a href="/privacy">Privacy</a></p>
      </form>
    </section>
  );
}
