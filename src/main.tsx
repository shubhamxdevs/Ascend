import { Library, useLibrary } from "./gallery/content";
import { Admin, Interview } from "./gallery/LibraryUI";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  LogOut,
  BookOpen,
  History,
  Bookmark,
  StickyNote,
  Plus,
  Search,
  CalendarDays,
  Menu,
  Moon,
  Sun,
  Settings2,
  X,
  ChevronRight,
  Check,
  Layers,
  Pencil,
  Trash2,
  ArrowRight,
} from "lucide-react";
import "./style.css";
import "./accounts.css";
import { Account, Progress } from "./Account";
import { Home, Badge, design } from "./Home";
import { Reader, formatDay } from "./Reader";
import { Dialog, EditTopic, Settings } from "./Dialogs";
import {
  backup,
  useWorkspace,
  type Lesson,
  type State,
  type Mark,
} from "./storage";
import { dateKey } from "./model.js";

import { Ops } from "./atelier/DevOps";
import { Shirt, Heart, Server } from "lucide-react";
import { Desk } from "./atelier/Desk";
import { Studio } from "./atelier/Studio";
import { useStylePrefs } from "./atelier/preferences";
import "./atelier/studio.css";

const nav = [
  ["home", "Dashboard", LayoutDashboard],
  ["learn", "Interview prep", GraduationCap],
  ["style", "Style Studio", Shirt],
  ["admin", "Content admin", ShieldCheck],
  ["ops-labs", "DevOps", Server],
  ["progress", "My progress", ChartNoAxesCombined],
  ["all", "All topics", BookOpen],
  ["revision", "Revision", History],
  ["bookmarks", "Bookmarks", Bookmark],
  ["notes", "My notes", StickyNote],
] as const;
const help: Record<string, string> = {
  notes: "Your personal notes and mistakes, organized by topic.",
  bookmarks: "Use the bookmark on any topic to keep it here.",
  revision:
    "Complete a topic to review it tomorrow, or choose “Revise today” inside any lesson.",
  all: "Choose a subject or search across your entire library.",
};
function navigate(route: string) {
  location.hash = route;
  window.scrollTo(0, 0);
}
function decodeURIComponentSafe(val: string) {
  try {
    return decodeURIComponent(val);
  } catch {
    return "";
  }
}
function App() {
  const store = useWorkspace();
  const { data, error } = store;
  if (store.signedOut) return <Account />;
  if (!data)
    return (
      <div className="p-10 text-center">
        {error || "Opening Ascend…"}
        {error && (
          <button
            className="btn mx-auto mt-4"
            onClick={() => location.reload()}
          >
            Retry
          </button>
        )}
      </div>
    );
  return (
    <Library
      key={store.user?.id || "preview"}
      account={store.user?.id || "preview"}
    >
      <Workspace s={data} store={store} />
    </Library>
  );
}
function Workspace({
  s,
  store,
}: {
  s: State;
  store: ReturnType<typeof useWorkspace>;
}) {
  const { mode, change, error, saving, flush } = store;
  const { lessons, subjects, marks } = s;
  const [route, routeTo] = useState(location.hash.slice(1) || "home");
  const [section, id] = route.split("/");
  const shared = useLibrary();
  const stylePrefs = useStylePrefs(store.user?.id || "local");
  const prefs = {
    ...stylePrefs,
    picks: stylePrefs.picks.filter((id) =>
      shared.rows.some((r) => r.id === "product-" + id && !r.hidden),
    ),
  };
  const subject = subjects.find((x) => x.id === section);
  const page = subject || nav.some((x) => x[0] === section) ? section : "home";
  const title =
    subject?.name || nav.find((n) => n[0] === page)?.[1] || "Dashboard";
  const lesson = ["style", "learn", "admin"].includes(section)
    ? undefined
    : lessons.find((x) => x.id === id);
  const [today, setToday] = useState(dateKey());
  const [mobile, showMobile] = useState(false);
  const [modal, show] = useState("");
  const [query, search] = useState("");
  const [filter, setFilter] = useState("Any status");
  const [moduleName, moduleFilter] = useState("");
  const [target, setTarget] = useState("");
  const [selectedSubject, setSubject] = useState("");
  const editing = lessons.find((t) => t.id === target);
  const editingSubject = subjects.find((x) => x.id === selectedSubject);

  useEffect(() => {
    function onHash() {
      routeTo(location.hash.slice(1) || "home");
      show("");
      showMobile(false);
      window.scrollTo(0, 0);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") showMobile(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!document.querySelector("dialog[open]")) {
          search("");
          show("search");
          showMobile(false);
        }
      }
    }
    const timer = setInterval(() => setToday(dateKey()), 15000);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  useEffect(() => {
    moduleFilter("");
    setFilter("Any status");
  }, [page]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", s.dark);
  }, [s.dark]);
  useEffect(() => {
    document.title = (lesson?.title || title) + " · Ascend";
  }, [title, lesson?.title]);
  function patch(key: string, values: Mark, active = false) {
    change((d) => ({
      ...d,
      marks: { ...d.marks, [key]: { ...d.marks[key], ...values } },
      activity: active
        ? { ...d.activity, [today]: (d.activity[today] || 0) + 1 }
        : d.activity,
    }));
  }
  useEffect(() => {
    if (lesson) patch(lesson.id, { seen: Date.now() });
  }, [lesson?.id]);
  function close() {
    show("");
  }
  function go(path: string) {
    close();
    showMobile(false);
    navigate(path);
  }
  function editor(t?: Lesson) {
    setTarget(t?.id || "");
    show("topic");
    showMobile(false);
  }
  function subjectEditor(key = "") {
    setSubject(key);
    show("subject");
    showMobile(false);
  }
  const due = lessons
    .filter((t) => marks[t.id]?.due && marks[t.id].due! <= today)
    .sort((a, b) => marks[a.id].due!.localeCompare(marks[b.id].due!));
  const upcoming = lessons
    .filter((t) => marks[t.id]?.due && marks[t.id].due! > today)
    .sort((a, b) => marks[a.id].due!.localeCompare(marks[b.id].due!));
  const items =
    page === "revision"
      ? due
      : lessons.filter((t) =>
          page === "notes"
            ? marks[t.id]?.note
            : page === "bookmarks"
              ? marks[t.id]?.saved
              : subject
                ? t.subject === page
                : true,
        );
  const filtered = items.filter(
    (t) =>
      (!moduleName || moduleName === t.group) &&
      (filter === "Any status" ||
        !!marks[t.id]?.done === (filter === "Completed")),
  );
  const results = lessons
    .filter((t) =>
      [
        t.title,
        t.group,
        t.body,
        t.example,
        t.task,
        t.answer,
        marks[t.id]?.note,
        subjects.find((x) => x.id === t.subject)?.name,
        t.quiz?.q,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(query.toLowerCase())) -
        Number(a.title.toLowerCase().includes(query.toLowerCase())),
    );
  function open(t: Lesson) {
    go(page + "/" + t.id);
  }
  const siblings = lesson
    ? lessons.filter((t) => t.subject === lesson.subject)
    : [];
  const next =
    page === "revision"
      ? due.find((t) => t.id !== id)
      : siblings[siblings.findIndex((t) => t.id === id) + 1];
  const allRows = (list: Lesson[], fromSearch = false) => (
    <div className="panel rows">
      {list.map((t) => {
        const m = marks[t.id] || {};
        return (
          <div className="line row" key={t.id}>
            <button
              className="item"
              onClick={() =>
                fromSearch ? go(t.subject + "/" + t.id) : open(t)
              }
            >
              <Badge id={t.subject} />
              <div className="flex-1 min-w-0">
                <strong>{t.title}</strong>
                <small>
                  {t.group} · {t.level}
                  {m.done ? " · Completed" : ""}
                </small>
                {!fromSearch && page === "notes" && (
                  <p className="whitespace-pre-wrap mt-2">{m.note}</p>
                )}
              </div>
              {page === "revision" && !fromSearch && m.due && (
                <span className="muted text-sm">{formatDay(m.due)}</span>
              )}
              {m.done && <Check className="text-emerald-600" size={18} />}
            </button>
            <button
              className="icon"
              aria-label={"Bookmark " + t.title}
              aria-pressed={!!m.saved}
              onClick={() => patch(t.id, { saved: !m.saved })}
            >
              <Bookmark fill={m.saved ? "currentColor" : "none"} />
            </button>
            <button
              className="icon"
              aria-label={"Open " + t.title}
              onClick={() =>
                fromSearch ? go(t.subject + "/" + t.id) : open(t)
              }
            >
              <ChevronRight />
            </button>
          </div>
        );
      })}
    </div>
  );
  const empty = (
    <div className="panel empty">
      <BookOpen />
      <h3>
        {page === "revision"
          ? "No reviews due today"
          : page === "notes"
            ? "No notes yet"
            : page === "bookmarks"
              ? "No bookmarks yet"
              : items.length
                ? "No matching topics"
                : "Add your first topic"}
      </h3>
      <p>
        {page === "notes"
          ? "Choose a lesson and select Add note."
          : page === "revision" && upcoming.length
            ? "Your next review is on " +
              formatDay(marks[upcoming[0].id].due!) +
              "."
            : items.length
              ? "Change your filters to see more."
              : null}
      </p>
      {subject && !items.length ? (
        <button className="btn" onClick={() => editor()}>
          New topic
        </button>
      ) : (
        <button
          className="btn"
          onClick={() => {
            moduleFilter("");
            setFilter("Any status");
            go("all");
          }}
        >
          Browse topics
        </button>
      )}
    </div>
  );
  return (
    <div className="layout">
      {mobile && (
        <button
          aria-label="Close navigation"
          className="scrim"
          onClick={() => showMobile(false)}
        />
      )}
      <aside className={mobile ? "shown" : ""}>
        <div className="brand line">
          <button onClick={() => go("home")}>
            <svg width="35" height="35" viewBox="0 0 40 40" fill="currentColor">
              <path d="M1 33L17 5Q19 1 22 5L26 12L14 33Z" />
              <path d="M19 33L29 16L39 33Z" />
            </svg>
            Ascend
          </button>
          <button
            className="icon mobile"
            onClick={() => showMobile(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>
        <nav>
          {nav
            .filter(([k]) => k !== "admin" || shared.admin)
            .map(([key, text, Icon]) => (
              <button
                className={page === key ? "active" : ""}
                onClick={() => go(key)}
                key={key}
              >
                <Icon />
                {text}
                {key === "revision" && due.length > 0 && (
                  <span className="counter">{due.length}</span>
                )}
              </button>
            ))}
          <div className="line kicker">
            <span>Subjects</span>
            <button
              title="New subject"
              aria-label="New subject"
              className="icon"
              onClick={() => subjectEditor()}
            >
              <Plus />
            </button>
          </div>
          {subjects
            .filter((x) => x.id !== "ops-labs")
            .map((x) => {
              const Icon = design[x.id]?.[0] || Layers;
              return (
                <button
                  className={page === x.id ? "active" : ""}
                  key={x.id}
                  onClick={() => go(x.id)}
                >
                  <Icon className={design[x.id]?.[1] || "peach"} />
                  {x.name}
                </button>
              );
            })}
        </nav>
        <footer>
          <button onClick={() => change((d) => ({ ...d, dark: !d.dark }))}>
            {s.dark ? <Sun /> : <Moon />}
            {s.dark ? "Light" : "Dark"} mode
          </button>
          <button
            className="profile"
            title="Profile and backup"
            onClick={() => {
              show("settings");
              showMobile(false);
            }}
          >
            <span className="avatar">{s.name[0].toUpperCase()}</span>
            <div className="grow truncate">
              {s.name}
              <small>
                {saving
                  ? "Saving…"
                  : error
                    ? "Unsaved changes"
                    : store.user?.email || "Personal workspace"}
              </small>
            </div>
            <Settings2 />
          </button>
          {store.user && (
            <button
              disabled={saving || store.leaving}
              onClick={store.signOut}
              className="exit-account"
            >
              <LogOut />
              {store.leaving ? "Signing out…" : "Sign out"}
            </button>
          )}
        </footer>
      </aside>
      <main>
        <header>
          <div className="top">
            <button
              className="icon mobile"
              aria-label="Menu"
              onClick={() => showMobile(true)}
            >
              <Menu />
            </button>
            {page === "style" ? (
              <>
                <div className="atCrumb">
                  <button onClick={() => go("home")}>Dashboard</button>
                  <ChevronRight size={15} />
                  <strong>Style Studio</strong>
                </div>
                <button className="btn" onClick={() => go("style/saved")}>
                  <Heart /> Favourites
                  {prefs.favourites.length + prefs.picks.length
                    ? " (" +
                      (prefs.favourites.length + prefs.picks.length) +
                      ")"
                    : ""}
                </button>
              </>
            ) : (
              <>
                <button
                  className="search"
                  onClick={() => {
                    search("");
                    show("search");
                  }}
                >
                  <Search />
                  <span>Search topics, notes...</span>
                  <kbd>Ctrl K</kbd>
                </button>
                <div className="date">
                  <CalendarDays />
                  {new Date(today + "T12:00:00").toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
                <button className="btn primary" onClick={() => editor()}>
                  <Plus /> New topic
                </button>
              </>
            )}
          </div>
        </header>
        {error && (
          <div role="alert" className="warning">
            {error} <button onClick={() => flush()}>Retry</button>{" "}
            <button onClick={() => backup(s)}>Export backup</button>
          </div>
        )}
        <div className="content">
          {shared.status && <p role="alert">{shared.status}</p>}
          {prefs.error && (
            <div role="alert" className="warning">
              Browser storage is unavailable. Pins and outfits will only last
              until you reload.
            </div>
          )}
          {page === "admin" ? (
            <Admin />
          ) : page === "learn" ? (
            <Interview
              key={route}
              account={shared.account}
              subject={id ? decodeURIComponentSafe(id) : ""}
            />
          ) : page === "ops-labs" && !subject ? (
            <Ops change={change} go={go} />
          ) : page === "style" ? (
            <Studio route={route} p={prefs} go={go} />
          ) : lesson ? (
            <Reader
              key={route}
              topic={lesson}
              mark={marks[lesson.id] || {}}
              next={next}
              back={title}
              subject={subjects.find((x) => x.id === lesson.subject)!.name}
              review={page === "revision"}
              edit={() => editor(lesson)}
              note={() => show("note")}
              patch={(m, a) => patch(lesson.id, m, a)}
              go={(t) => (t ? open(t) : go(page))}
            />
          ) : page === "progress" ? (
            <Progress
              data={s}
              today={today}
              go={go}
              open={open}
              settings={() => show("settings")}
            />
          ) : page === "home" ? (
            <>
              <Desk s={s} today={today} go={go} p={prefs} />
              <Home
                data={s}
                today={today}
                due={due}
                navigate={go}
                open={open}
                add={() => editor()}
              />
            </>
          ) : (
            <>
              <div className="line flex-wrap">
                <h1>{title}</h1>
                {subject ? (
                  <button
                    className="btn"
                    onClick={() => subjectEditor(subject.id)}
                  >
                    <Pencil />
                    Edit subject
                  </button>
                ) : page === "all" ? (
                  <button className="btn" onClick={() => subjectEditor()}>
                    <Plus />
                    New subject
                  </button>
                ) : null}
              </div>
              <p className="muted mt-2 mb-6">
                {subject
                  ? items.filter((t) => marks[t.id]?.done).length +
                    " of " +
                    items.length +
                    " topics completed"
                  : help[page]}
              </p>
              {(page === "all" || subject) && (
                <button
                  className="btn mb-4"
                  onClick={() =>
                    go(
                      "learn" +
                        (page === "dsa"
                          ? "/DSA%20patterns"
                          : page === "dev"
                            ? "/JavaScript%20%26%20TypeScript"
                            : page === "cs"
                              ? "/Core%20CS"
                              : page === "ops-labs"
                                ? "/DevOps"
                                : ""),
                    )
                  }
                >
                  <GraduationCap />
                  Review interview theory
                </button>
              )}
              {page === "all" && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {subjects.map((x) => (
                    <button className="btn" key={x.id} onClick={() => go(x.id)}>
                      <Badge id={x.id} />
                      {x.name}
                    </button>
                  ))}
                </div>
              )}
              {(subject || page === "all") && (
                <div className="filters">
                  <select
                    aria-label="Module"
                    value={moduleName}
                    onChange={(e) => moduleFilter(e.target.value)}
                  >
                    <option value="">All modules</option>
                    {Array.from(new Set(items.map((t) => t.group))).map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Completion filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    {["Any status", "Completed", "Incomplete"].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>
              )}
              {page === "revision" && due.length > 0 && (
                <button
                  className="btn primary mb-4"
                  onClick={() => open(due[0])}
                >
                  Start {due.length} {due.length === 1 ? "review" : "reviews"}{" "}
                  <ArrowRight />
                </button>
              )}
              {filtered.length ? allRows(filtered) : empty}
              {page === "revision" && upcoming.length > 0 && (
                <>
                  <h2 className="mt-7 mb-4">Upcoming</h2>
                  {allRows(upcoming)}
                </>
              )}
            </>
          )}
        </div>
      </main>
      {modal === "search" && (
        <Dialog title="Search workspace" close={close}>
          <div className="form">
            <input
              aria-label="Search"
              autoFocus
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
              placeholder="Try closures, DBMS or a note…"
            />
            <p className="muted">{results.length} topics</p>
            {allRows(results, true)}
          </div>
        </Dialog>
      )}
      {modal === "settings" && (
        <Dialog title="Profile and backup" close={close}>
          {store.user && (
            <div className="signed-in">
              <span>
                Signed in as <strong>{store.user.email}</strong>
                <small style={{ overflowWrap: "anywhere" }}>
                  Account ID · {store.user.id}
                </small>
              </span>
              <button
                className="btn"
                disabled={saving || store.leaving}
                onClick={store.signOut}
              >
                <LogOut />
                Sign out
              </button>
            </div>
          )}
          <Settings
            data={s}
            mode={mode}
            update={(v) => {
              if (change(() => v)) go("home");
            }}
          />
        </Dialog>
      )}
      {modal === "topic" && (
        <Dialog title={editing ? "Edit topic" : "New topic"} close={close}>
          <EditTopic
            subjects={subjects}
            initial={editing}
            subject={subject?.id || lesson?.subject || subjects[0].id}
            save={(t) => {
              if (
                change((d) => ({
                  ...d,
                  lessons: editing
                    ? d.lessons.map((x) => (x.id === t.id ? t : x))
                    : [...d.lessons, t],
                  marks: editing
                    ? {
                        ...d.marks,
                        [t.id]: { ...d.marks[t.id], attempt: undefined },
                      }
                    : d.marks,
                }))
              )
                go(t.subject + "/" + t.id);
            }}
            remove={() => {
              if (
                editing &&
                confirm("Delete this topic, its notes and progress?")
              ) {
                change((d) => {
                  const marks = { ...d.marks };
                  delete marks[editing.id];
                  return {
                    ...d,
                    marks,
                    lessons: d.lessons.filter((t) => t.id !== editing.id),
                  };
                });
                go(editing.subject);
              }
            }}
          />
        </Dialog>
      )}
      {modal === "subject" && (
        <Dialog
          title={editingSubject ? "Edit subject" : "New subject"}
          close={close}
        >
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(
                new FormData(e.currentTarget).get("name"),
              ).trim();
              if (
                !name ||
                subjects.some(
                  (x) =>
                    x.id !== selectedSubject &&
                    x.name.toLowerCase() === name.toLowerCase(),
                )
              )
                return alert("Enter a unique subject name.");
              const sub = {
                id: editingSubject?.id || crypto.randomUUID(),
                name,
              };
              if (
                change((d) => ({
                  ...d,
                  subjects: editingSubject
                    ? d.subjects.map((x) => (x.id === sub.id ? sub : x))
                    : [...d.subjects, sub],
                }))
              )
                go(sub.id);
            }}
          >
            <label>
              Subject name
              <input
                name="name"
                autoFocus
                maxLength={100}
                required
                defaultValue={editingSubject?.name}
                placeholder="e.g. DevOps"
              />
            </label>
            <div className="line">
              {editingSubject && subjects.length > 1 && (
                <button
                  type="button"
                  className="btn danger"
                  onClick={() => {
                    if (
                      confirm(
                        "Delete " +
                          editingSubject.name +
                          " and all " +
                          items.length +
                          " topics in it, including their notes and progress?",
                      )
                    ) {
                      change((d) => {
                        const marks = { ...d.marks };
                        for (const t of items) delete marks[t.id];
                        return {
                          ...d,
                          marks,
                          subjects: d.subjects.filter(
                            (x) => x.id !== selectedSubject,
                          ),
                          lessons: d.lessons.filter(
                            (t) => t.subject !== selectedSubject,
                          ),
                        };
                      });
                      go("home");
                    }
                  }}
                >
                  <Trash2 />
                  Delete subject
                </button>
              )}
              <button className="btn primary ml-auto">Save subject</button>
            </div>
          </form>
        </Dialog>
      )}
      {modal === "note" && lesson && (
        <Dialog title="My note" close={close}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              patch(lesson.id, {
                note: String(new FormData(e.currentTarget).get("note")).trim(),
              });
              close();
            }}
          >
            <label>
              {lesson.title}
              <textarea
                autoFocus
                name="note"
                rows={8}
                maxLength={20000}
                defaultValue={marks[lesson.id]?.note}
                placeholder="What do you want to remember?"
              />
            </label>
            <div className="line">
              {marks[lesson.id]?.note && (
                <button
                  type="button"
                  className="btn danger"
                  onClick={() => {
                    if (confirm("Delete this note?")) {
                      patch(lesson.id, { note: "" });
                      close();
                    }
                  }}
                >
                  Delete note
                </button>
              )}
              <button className="btn primary ml-auto">Save note</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
