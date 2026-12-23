import { useEffect, useRef, useState, type ReactNode } from "react";
import { X, Download, Upload, Trash2 } from "lucide-react";
import { backup, type State, type Lesson, type Subject } from "./storage";
import { schema } from "./model.js";

export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = el.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={el}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={title}
    >
      <div className="dialog-head line">
        <h2>{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function EditTopic({
  subjects,
  initial,
  save,
  remove,
  subject,
}: {
  subjects: Subject[];
  initial?: Lesson;
  save: (x: Lesson) => void;
  remove: () => void;
  subject: string;
}) {
  const [quiz, setQuiz] = useState(!!initial?.quiz);
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        const get = (key: string) => String(fields.get(key) || "").trim();
        if (!get("title") || !get("body"))
          return alert("Enter a title and explanation.");
        save({
          id: initial?.id || crypto.randomUUID(),
          title: get("title"),
          group: get("group") || "General",
          level: get("level") as Lesson["level"],
          subject: get("subject"),
          body: get("body"),
          example: get("example"),
          task: get("task"),
          answer: get("answer"),
          link: get("link") || undefined,
          quiz: quiz
            ? {
                q: get("q"),
                choices: [get("a"), get("b"), get("c")],
                correct: Number(get("correct")),
                why: get("why"),
              }
            : undefined,
        });
      }}
    >
      <label>
        Topic title
        <input
          name="title"
          maxLength={100}
          required
          defaultValue={initial?.title}
          placeholder="e.g. React context"
        />
      </label>
      <div className="pair">
        <label>
          Subject
          <select name="subject" defaultValue={initial?.subject || subject}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Module
          <input
            name="group"
            maxLength={100}
            defaultValue={initial?.group}
            placeholder="e.g. React"
          />
        </label>
      </div>
      <label>
        Level
        <select name="level" defaultValue={initial?.level}>
          {["Beginner", "Intermediate", "Advanced"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Explanation
        <textarea
          name="body"
          rows={5}
          maxLength={30000}
          required
          defaultValue={initial?.body}
          placeholder="Write the key idea in your own words."
        />
      </label>
      <label>
        Code or example
        <textarea
          name="example"
          rows={3}
          maxLength={20000}
          defaultValue={initial?.example}
        />
      </label>
      <label>
        Practice task
        <textarea name="task" maxLength={5000} defaultValue={initial?.task} />
      </label>
      <label>
        Worked answer
        <textarea
          name="answer"
          maxLength={5000}
          defaultValue={initial?.answer}
        />
      </label>
      <label>
        Practice link
        <input
          type="url"
          name="link"
          pattern="https://[a-zA-Z0-9.\-]+/.*"
          maxLength={500}
          defaultValue={initial?.link}
          placeholder="https://example.com/practice"
        />
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={quiz}
          onChange={(e) => setQuiz(e.target.checked)}
        />{" "}
        Include a quiz
      </label>
      {quiz && (
        <>
          <label>
            Question
            <input
              name="q"
              maxLength={500}
              required
              defaultValue={initial?.quiz?.q}
            />
          </label>
          {["a", "b", "c"].map((k, i) => (
            <label key={k}>
              Option {i + 1}
              <input
                maxLength={100}
                name={k}
                required
                defaultValue={initial?.quiz?.choices[i]}
              />
            </label>
          ))}
          <label>
            Correct option
            <select name="correct" defaultValue={initial?.quiz?.correct}>
              {[0, 1, 2].map((i) => (
                <option value={i} key={i}>
                  {i + 1}
                </option>
              ))}
            </select>
          </label>
          <label>
            Why?
            <textarea
              name="why"
              maxLength={1500}
              defaultValue={initial?.quiz?.why}
            />
          </label>
        </>
      )}
      <div className="line">
        {initial && (
          <button type="button" className="btn danger" onClick={remove}>
            <Trash2 />
            Delete topic
          </button>
        )}
        <button className="btn primary ml-auto">Save topic</button>
      </div>
    </form>
  );
}
export function Settings({
  data,
  mode,
  update,
}: {
  data: State;
  mode: string;
  update: (s: State) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <div className="form">
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          const name = String(new FormData(e.currentTarget).get("name")).trim();
          if (name) update({ ...data, name });
        }}
      >
        <label>
          Your name
          <input
            name="name"
            required
            maxLength={100}
            defaultValue={data.name}
          />
        </label>
        <button className="btn primary self-start">Save name</button>
      </form>
      <div className="border-t pt-5">
        <h3>Workspace backup</h3>
        <p className="muted my-3">
          Storage · {mode}. Backups include all subjects, topics, progress, and
          private notes. Keep them somewhere safe.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => backup(data)}>
            <Download />
            Export JSON
          </button>
          <button className="btn" onClick={() => picker.current?.click()}>
            <Upload />
            Import JSON
          </button>
        </div>
        <input
          hidden
          type="file"
          accept=".json"
          ref={picker}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              if (file.size > 12000000) throw new Error();
              const next = schema.parse(JSON.parse(await file.text()));
              if (
                confirm(
                  "Replace all current topics, notes and progress with this backup? Export your current workspace first if you want to keep it.",
                )
              )
                update(next);
            } catch {
              alert("This is not a valid Ascend backup.");
            }
          }}
        />
      </div>
    </div>
  );
}
