import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Upload,
  Mail,
  LockKeyhole,
  UserRound,
  X,
  CalendarCheck,
  Bookmark,
  CheckCircle2,
  NotebookPen,
  ChevronRight,
  History,
} from "lucide-react";
import { Range } from "./Range";
import { Badge } from "./Home";
import { schema } from "./model.js";
import { sessionChanged, type State, type Lesson } from "./storage";

export function Account() {
  const [signup, switchTo] = useState(false);
  const [visible, reveal] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, showMessage] = useState("");
  const [previous, restore] = useState<State>();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    document.title = (signup ? "Sign up" : "Sign in") + " · Ascend";
  }, [signup]);
  function toggle() {
    switchTo(!signup);
    reveal(false);
    showMessage("");
    restore(undefined);
  }
  return (
    <div className="entry">
      <div className="postcard">
        <div className="auth-logo">
          <svg
            width="38"
            height="38"
            viewBox="0 0 40 40"
            fill="#f06730"
            aria-hidden="true"
          >
            <path d="M1 33L17 5Q19 1 22 5L26 12L14 33Z" />
            <path d="M19 33L29 16L39 33Z" />
          </svg>
          Ascend
        </div>
        <div className="postcard-copy">
          <h2>
            {signup ? (
              <>
                Start your own
                <br />
                study space.
              </>
            ) : (
              <>
                Pick up where
                <br />
                you left off.
              </>
            )}
          </h2>
          <p>
            {signup
              ? "Explore the starter lessons or bring your previous Ascend progress with you."
              : "Return to your lessons, notes and revision queue whenever you’re ready."}
          </p>
        </div>
        <Range />
      </div>
      <div className="entry-side">
        <div className="entry-form">
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="muted">
            {signup ? "Already have an account?" : "First time signing in?"}{" "}
            <button
              type="button"
              className="swap"
              disabled={pending}
              onClick={toggle}
            >
              {signup ? "Sign in" : "Sign up"}
            </button>
          </p>
          <form
            key={String(signup)}
            className="form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (pending) return;
              const values = new FormData(e.currentTarget);
              const password = String(values.get("password"));
              if (signup && password !== values.get("confirm"))
                return showMessage("The passwords don’t match.");
              setPending(true);
              showMessage("");
              try {
                const body = {
                  email: values.get("email"),
                  password,
                  remember: values.has("remember"),
                  ...(signup
                    ? { name: values.get("name"), backup: previous }
                    : {}),
                };
                const res = await fetch(
                  "/api/auth/" + (signup ? "signup" : "signin"),
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      "X-Ascend": "1",
                    },
                    body: JSON.stringify(body),
                  },
                );
                if (!res.ok) {
                  const response = await res.json().catch(() => null);
                  showMessage(
                    response?.error ||
                      "Could not sign in. Check the server and try again.",
                  );
                  setPending(false);
                  return;
                }
                sessionChanged();
                history.replaceState(
                  null,
                  "",
                  signup && previous ? "#progress" : "#home",
                );
                location.reload();
              } catch {
                showMessage(
                  "Cannot reach Ascend. Check the server and try again.",
                );
                setPending(false);
              }
            }}
          >
            {signup && (
              <label>
                Display name
                <div className="entry-field">
                  <UserRound />
                  <input
                    name="name"
                    placeholder="Your name"
                    required
                    autoComplete="name"
                    maxLength={100}
                  />
                </div>
              </label>
            )}
            <label>
              Email address
              <div className="entry-field">
                <Mail />
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  maxLength={254}
                />
              </div>
            </label>
            <label>
              Password
              <div className="entry-field">
                <LockKeyhole />
                <input
                  name="password"
                  type={visible ? "text" : "password"}
                  placeholder={
                    signup ? "Choose a passphrase" : "Enter your password"
                  }
                  required
                  minLength={signup ? 15 : 1}
                  maxLength={256}
                  autoComplete={signup ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  className="icon"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => reveal(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {signup && (
                <small>Use a passphrase with 15 or more characters.</small>
              )}
            </label>
            {signup && (
              <>
                <label>
                  Confirm password
                  <div className="entry-field">
                    <LockKeyhole />
                    <input
                      name="confirm"
                      type={visible ? "text" : "password"}
                      required
                      maxLength={256}
                      autoComplete="new-password"
                      placeholder="Repeat your password"
                    />
                  </div>
                </label>
                <input
                  type="file"
                  ref={input}
                  hidden
                  accept=".json"
                  aria-label="Choose previous backup"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    showMessage("");
                    setPending(true);
                    try {
                      if (file.size > 12000000) throw new Error();
                      const json = JSON.parse(await file.text());
                      restore(schema.parse(json.state ?? json));
                    } catch {
                      restore(undefined);
                      showMessage(
                        "Choose a valid Ascend JSON backup, or skip this step.",
                      );
                    } finally {
                      setPending(false);
                    }
                  }}
                />
                <button
                  type="button"
                  className="restore"
                  disabled={pending}
                  onClick={() =>
                    previous ? restore(undefined) : input.current?.click()
                  }
                >
                  {previous ? (
                    <>
                      <CheckCircle2 />
                      {previous.lessons.length} topics ·{" "}
                      {
                        Object.values(previous.marks).filter((m) => m.done)
                          .length
                      }{" "}
                      completed <X className="ml-auto" />
                    </>
                  ) : (
                    <>
                      <Upload />
                      Import previous progress{" "}
                      <span className="muted ml-auto">Optional</span>
                    </>
                  )}
                </button>
              </>
            )}
            <label className="check">
              <input type="checkbox" name="remember" />
              Keep me signed in for 30 days
            </label>
            {message && (
              <p role="alert" className="entry-error">
                {message}
              </p>
            )}
            <button className="btn primary" disabled={pending}>
              {pending ? "Please wait…" : signup ? "Create account" : "Sign in"}
              <ArrowRight />
            </button>
          </form>
          {!signup && (
            <p className="entry-help">
              Already have progress in the original Ascend? Import your JSON
              backup when you sign up.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function dayLabel(day: string) {
  return new Date(day + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function Progress({
  data: s,
  today,
  go,
  open,
  settings,
}: {
  data: State;
  today: string;
  go: (path: string) => void;
  open: (l: Lesson) => void;
  settings: () => void;
}) {
  const { lessons, marks, subjects } = s;
  const [tab, select] = useState("Recent");
  const [all, expand] = useState(false);
  const done = lessons.filter((l) => marks[l.id]?.done);
  const recent = lessons
    .filter((l) => marks[l.id]?.seen)
    .sort((a, b) => marks[b.id].seen! - marks[a.id].seen!);
  const days = Object.keys(s.activity).sort().reverse();
  const history =
    tab === "Recent"
      ? recent
      : tab === "Completed"
        ? done
        : lessons.filter((l) => marks[l.id]?.attempt !== undefined);
  const reviewed = lessons.filter(
    (l) => marks[l.id]?.due && marks[l.id].due! <= today,
  );
  return (
    <div className="progress-page">
      <div className="line flex-wrap">
        <h1>My progress</h1>
        <button className="btn" onClick={settings}>
          <Upload />
          Import backup
        </button>
      </div>
      <p className="muted mt-2">
        You’ve studied on {days.length} {days.length === 1 ? "day" : "days"}.{" "}
        {reviewed.length
          ? reviewed.length + " topics due for revision."
          : "You’re up to date on reviews."}
      </p>
      <div className="metrics">
        <button className="panel" onClick={() => select("Completed")}>
          <CheckCircle2 />
          <b>
            {done.length} / {lessons.length}
          </b>
          Completed
        </button>
        <button className="panel" onClick={() => go("revision")}>
          <CalendarCheck />
          <b>{reviewed.length}</b>Due today
        </button>
        <button className="panel" onClick={() => go("notes")}>
          <NotebookPen />
          <b>{lessons.filter((l) => marks[l.id]?.note).length}</b>Notes
        </button>
        <button className="panel" onClick={() => go("bookmarks")}>
          <Bookmark />
          <b>{lessons.filter((l) => marks[l.id]?.saved).length}</b>Bookmarks
        </button>
      </div>
      <div className="progress-grid">
        <div>
          <div className="progress-tabs">
            {["Recent", "Completed", "Quizzes"].map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => select(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="panel rows">
            {history.length ? (
              history.map((l) => {
                const m = marks[l.id];
                const seen = m.seen
                  ? new Date(m.seen).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "";
                return (
                  <button
                    key={l.id}
                    className="line practice"
                    onClick={() => open(l)}
                  >
                    <Badge id={l.subject} />
                    <div className="grow">
                      <strong>{l.title}</strong>
                      <small>
                        {tab === "Quizzes"
                          ? m.attempt === l.quiz?.correct
                            ? "Last answer correct"
                            : "Try again"
                          : seen
                            ? "Last opened " + seen
                            : l.group}
                        {m.done ? " · Completed" : ""}
                      </small>
                      {m.due && <small>Review · {dayLabel(m.due)}</small>}
                    </div>
                    <ChevronRight />
                  </button>
                );
              })
            ) : (
              <div className="empty">
                <History />
                <h3>
                  {tab === "Recent"
                    ? "No recently opened topics"
                    : tab === "Completed"
                      ? "No completed topics yet"
                      : "No quiz answers yet"}
                </h3>
                <p>
                  {tab === "Recent"
                    ? "Open a lesson or import your previous backup."
                    : tab === "Quizzes"
                      ? "Answer a quiz to see its latest result here."
                      : "Mark a lesson complete to track it here."}
                </p>
                <button className="btn" onClick={() => go("all")}>
                  Browse topics
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="progress-side">
          <div className="panel">
            <h3>Subject progress</h3>
            {subjects.map((sub) => {
              const topics = lessons.filter((l) => l.subject === sub.id);
              const count = topics.filter((l) => marks[l.id]?.done).length;
              return (
                <button key={sub.id} onClick={() => go(sub.id)}>
                  <span className="line">
                    <span>{sub.name}</span>
                    <small>
                      {count} / {topics.length}
                    </small>
                  </span>
                  <div className="track">
                    <span
                      style={{
                        width: (100 * count) / (topics.length || 1) + "%",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
          <div className="panel">
            <h3>Daily history</h3>
            <p className="muted text-sm mt-2">
              Quiz answers, completions and reviews
            </p>
            {days.slice(0, all ? undefined : 7).map((day) => (
              <div key={day} className="line mt-3">
                <span>{dayLabel(day)}</span>
                <strong>{s.activity[day]}</strong>
              </div>
            ))}
            {!days.length && (
              <small className="mt-3">
                Your first study action will appear here.
              </small>
            )}
            {days.length > 7 && (
              <button className="back" onClick={() => expand(!all)}>
                {all ? "Show less" : "Show all days"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
