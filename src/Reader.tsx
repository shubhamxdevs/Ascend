import { Practice } from "./Practice";
import { useState } from "react";
import {
  Check,
  ChevronRight,
  CalendarPlus,
  Bookmark,
  ArrowLeft,
  Pencil,
  Copy,
  ExternalLink,
  StickyNote,
  RotateCcw,
  CalendarCheck,
} from "lucide-react";
import { dateKey, schedule } from "./model.js";
import type { Lesson, Mark } from "./storage";
export function formatDay(iso: string) {
  if (iso === dateKey()) return "Today";
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}
function Quiz({
  quiz,
  attempt,
  submit,
}: {
  quiz: NonNullable<Lesson["quiz"]>;
  attempt?: number;
  submit: (i?: number) => void;
}) {
  const [chosen, pick] = useState(attempt);
  return (
    <section className="blockcard">
      <div className="eyebrow">Check your understanding</div>
      <h3>{quiz.q}</h3>
      {quiz.choices.map((c, i) => (
        <button
          disabled={chosen !== undefined}
          key={i}
          className={
            "choice " +
            (chosen === undefined
              ? ""
              : i === quiz.correct
                ? "right"
                : i === chosen
                  ? "wrong"
                  : "")
          }
          onClick={() => {
            pick(i);
            submit(i);
          }}
        >
          <b>{"ABC"[i]}</b>
          {c}
          {chosen !== undefined && i === quiz.correct && <Check />}
        </button>
      ))}
      {chosen !== undefined && (
        <div aria-live="polite" className="mt-4">
          <strong>
            {chosen === quiz.correct ? "Correct. " : "Take another look. "}
          </strong>
          {quiz.why}
          <button
            className="btn mt-4"
            onClick={() => {
              pick(undefined);
              submit();
            }}
          >
            <RotateCcw />
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
type Props = {
  topic: Lesson;
  mark: Mark;
  next?: Lesson;
  back: string;
  subject: string;
  review: boolean;
  edit: () => void;
  note: () => void;
  patch: (m: Mark, active?: boolean) => void;
  go: (t?: Lesson) => void;
};
export function Reader({
  topic: t,
  mark: m,
  next,
  back,
  subject,
  review,
  edit,
  note,
  patch,
  go,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(!review);
  const [rated, setRated] = useState(false);
  const today = dateKey();
  const due = m.due && m.due <= today;
  return (
    <article className="reader">
      <div className="line mb-6">
        <button className="back" onClick={() => go()}>
          <ArrowLeft />
          {back}
        </button>
        <div className="flex gap-1">
          <button
            aria-label="Bookmark topic"
            title="Bookmark"
            aria-pressed={!!m.saved}
            className="icon"
            onClick={() => patch({ saved: !m.saved })}
          >
            <Bookmark fill={m.saved ? "currentColor" : "none"} />
          </button>
          <button
            aria-label="Edit note"
            title="My note"
            className="icon"
            onClick={note}
          >
            <StickyNote />
          </button>
          <button
            aria-label="Edit topic"
            title="Edit topic"
            className="icon"
            onClick={edit}
          >
            <Pencil />
          </button>
        </div>
      </div>
      <p className="muted">
        {subject} &nbsp; / &nbsp; {t.group} &nbsp; · &nbsp; {t.level}
      </p>
      <h1 className="mt-2">{t.title}</h1>
      <div className="flex gap-2 flex-wrap my-5">
        <button
          className={"btn " + (m.done ? "finished" : "")}
          onClick={() =>
            m.done
              ? patch({ done: false, step: undefined, due: undefined })
              : patch(schedule(0, "Again"), true)
          }
        >
          <Check />
          {m.done ? "Completed" : "Mark complete"}
        </button>
        <button
          className="btn"
          onClick={() => patch(due ? { due: undefined } : { due: today })}
        >
          {due ? <CalendarCheck /> : <CalendarPlus />}
          {due ? "Remove from queue" : "Revise today"}
        </button>
        {m.due && !due && (
          <span className="muted self-center">
            Next review · {formatDay(m.due)}
          </span>
        )}
      </div>
      {!revealed ? (
        <section className="blockcard">
          <h3>Recall it from memory</h3>
          <p>
            {t.task ||
              "Explain this topic without your notes. Give one example."}
          </p>
          <button
            className="btn primary mt-4"
            onClick={() => setRevealed(true)}
          >
            Reveal lesson
          </button>
        </section>
      ) : (
        <>
          <section className="theory">{t.body}</section>
          {t.example && (
            <div className="code">
              <button
                className="icon"
                title="Copy example"
                aria-label="Copy example"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(t.example);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1600);
                  } catch {
                    alert("Select the example and copy it manually.");
                  }
                }}
              >
                {copied ? <Check /> : <Copy />}
              </button>
              <pre>{t.example}</pre>
            </div>
          )}
          {(t.task || t.answer || t.link) && (
            <section className="blockcard">
              <div className="eyebrow">Try it yourself</div>
              <p className="whitespace-pre-wrap">{t.task}</p>
              {t.link && (
                <a
                  href={t.link}
                  className="back mt-3"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open practice problem <ExternalLink />
                </a>
              )}
              <Practice
                topic={t}
                draft={m.draft}
                store={(draft) => patch({ draft })}
              />
              {t.answer && (
                <details>
                  <summary>Show worked answer</summary>
                  <p className="whitespace-pre-wrap">{t.answer}</p>
                </details>
              )}
            </section>
          )}
          {t.quiz && (
            <Quiz
              quiz={t.quiz}
              attempt={review ? undefined : m.attempt}
              submit={(attempt) => patch({ attempt }, attempt !== undefined)}
            />
          )}
          <section className="blockcard">
            <div className="line">
              <h3>My note</h3>
              <button className="back" onClick={note}>
                <Pencil />
                {m.note ? "Edit" : "Add note"}
              </button>
            </div>
            <p className="muted whitespace-pre-wrap">
              {m.note ||
                "Save a mistake, a shortcut or a question for next time."}
            </p>
          </section>
          {due && !rated ? (
            <section className="blockcard">
              <h3>How well did you remember?</h3>
              <p className="muted mb-4">
                Choose a rating to complete this review and schedule the next
                one.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Again", "Hard", "Good", "Easy"].map((r) => {
                  const plan = schedule(m.step ?? 0, r);
                  return (
                    <button
                      className="btn flex-1 flex-col"
                      key={r}
                      onClick={() => {
                        patch(plan, true);
                        setRated(true);
                      }}
                    >
                      {r}
                      <small>{formatDay(plan.due)}</small>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}
          <div className="line flex-wrap mt-6">
            {!m.done ? (
              <button
                className="btn primary"
                onClick={() => patch(schedule(0, "Again"), true)}
              >
                <Check />
                Complete &amp; review tomorrow
              </button>
            ) : (
              <span className="flex items-center gap-2">
                <Check size={18} />
                {m.due ? "Next review · " + formatDay(m.due) : "Completed"}
              </span>
            )}
            <button className="btn" onClick={() => go(next)}>
              {next
                ? review
                  ? "Next review"
                  : "Next topic"
                : "Back to " + back}
              <ChevronRight />
            </button>
          </div>
        </>
      )}
    </article>
  );
}
