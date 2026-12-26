import { useLibrary } from "../gallery/content";
import { useRef, useState, useEffect } from "react";
import {
  ArrowUpRight,
  Check,
  SlidersHorizontal,
  X,
  ChevronUp,
  ChevronDown,
  Sun,
  Moon,
  Sunrise,
} from "lucide-react";
import { Range } from "../Range";
import type { State } from "../storage";
import type { Prefs, Go } from "./preferences";
const lines = [
  "Give the thing you keep putting off ten quiet minutes.",
  "The best part of starting small is that you can start today.",
  "Leave a little evidence of what you learned today. One sentence will do.",
  "Give your best hour to something you chose for yourself.",
  "Take a walk with a question. Leave your headphones behind.",
  "You can have a slow day and still keep a promise to yourself.",
  "Think of someone who made this week easier. Tell them.",
  "Start where you left a question mark yesterday.",
  "Try the version you can finish in an afternoon.",
  "Before you call it a bad day, give yourself a change of scenery.",
  "Write down the idea you keep returning to. Give it a first step.",
  "What would you make today if nobody had to see it?",
  "Some days the brave thing is asking a better question.",
  "Leave tomorrow a clear place to begin.",
  "The person you were a year ago would have questions about how you got here.",
  "Choose one thing to finish before you open another tab.",
  "Make room for the part of the day you actually look forward to.",
  "Do one small thing today that will make Monday easier.",
  "Before you start again, notice how far the last attempt took you.",
  "Call someone whose laugh you miss.",
  "A good day can begin halfway through the afternoon.",
  "Notice one detail you usually rush past.",
  "Do something slowly enough to get curious about it.",
  "A page of rough ideas gives you something to come back to.",
  "Pick one thing you want to remember about today.",
  "Give yourself the same patience you offer a friend who is learning.",
  "Find the smallest part that feels difficult. Spend ten minutes there.",
  "The first try is allowed to look like a first try.",
  "Keep a little time today for something you do just because you like it.",
  "What would make tonight feel well spent?",
  "Put one idea from yesterday to work today.",
  "Ask for feedback while there is still time to use it.",
  "Something that feels ordinary now used to take all your concentration.",
  "Try one thing today that you usually talk yourself out of.",
  "If a plan keeps falling apart, make the first step easier.",
  "There is time to change the ending of an ordinary day.",
];
export function Desk({
  s,
  today,
  p,
  go,
}: {
  s: State;
  today: string;
  p: Prefs;
  go: Go;
}) {
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const t = setInterval(() => setHour(new Date().getHours()), 30000);
    return () => clearInterval(t);
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, set] = useState<string[]>([]);
  const Day = hour < 12 ? Sunrise : hour < 17 ? Sun : Moon;
  const { rows } = useLibrary();
  const fields = [
    {
      id: "learn",
      title: "Interview prep",
      meta:
        rows.filter((r) => r.kind === "note" && !r.hidden).length +
        " theory notes",
      img: 1,
    },
    ...(!s.subjects.some((x) => x.id === "ops-labs")
      ? [
          {
            id: "ops-labs",
            title: "DevOps",
            img: -2,
            meta: "12 practical lessons",
          },
        ]
      : []),
    ...s.subjects.map((x) => {
      const lessons = s.lessons.filter((l) => l.subject === x.id);
      return {
        id: x.id,
        title:
          x.id === "dev" && x.name === "Development" ? "Full Stack" : x.name,
        img:
          x.id === "dev"
            ? 0
            : x.id === "dsa"
              ? 1
              : x.id === "ops-labs"
                ? -2
                : -1,
        meta:
          lessons.filter((l) => s.marks[l.id]?.done).length +
          " / " +
          lessons.length +
          " topics",
      };
    }),
    {
      id: "style",
      title: "Dressing Sense",
      img: 2,
      meta:
        rows.filter((r) => r.kind === "look" && !r.hidden).length +
        " complete looks",
    },
    {
      id: "style/build",
      title: "Outfit builder",
      img: 3,
      meta: "Build an outfit",
    },
    {
      id: "style/guides",
      title: "Fashion Maxxing",
      img: 4,
      meta: "Fit & proportion",
    },
    {
      id: "style/picks",
      title: "Men’s picks",
      img: 5,
      meta: "Clothes & accessories",
    },
    {
      id: "style/saved",
      title: "Favourites",
      img: 4,
      meta: p.favourites.length + " saved looks",
    },
    { id: "progress", title: "My progress", img: -1, meta: "Learning history" },
    { id: "revision", title: "Revision", img: -1, meta: "Your review queue" },
    { id: "bookmarks", title: "Bookmarks", img: -1, meta: "Saved topics" },
    { id: "notes", title: "My notes", img: -1, meta: "Personal library" },
  ];
  const visible = p.pins.filter((id) => fields.some((x) => x.id === id));
  function move(i: number, d: number) {
    const next = [...draft];
    next.splice(i + d, 0, ...next.splice(i, 1));
    set(next);
  }
  function edit() {
    set(visible);
    dialog.current?.showModal();
  }
  return (
    <>
      <section className="hero atHero">
        <Range />
        <div className="hero-text">
          <div className="eyebrow">
            <Day size={17} />
            {new Date(today + "T12:00:00").toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </div>
          <h1>
            Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"},{" "}
            {s.name.trim().split(/\s+/)[0]}.
          </h1>
          <p>
            {rows.find((x) => x.id === "home-message")?.body ||
              lines[
                Math.floor(Date.parse(today + "T00:00:00Z") / 86400000) %
                  lines.length
              ]}
          </p>
        </div>
      </section>
      <div className="line section-heading">
        <h2>Pinned</h2>
        <button className="btn" onClick={edit}>
          <SlidersHorizontal />
          Edit pins
        </button>
      </div>
      <div className="atFields">
        {visible.map((id) => {
          const f = fields.find((x) => x.id === id)!;
          return (
            <button key={id} onClick={() => go(id)}>
              <span
                aria-hidden
                className={
                  "atImage " +
                  (f.img === -2 ? "atOpsArt" : f.img === -1 ? "atMonogram" : "")
                }
                style={{
                  backgroundPosition:
                    (f.img % 3) * 50 + "% " + (f.img < 3 ? "0%" : "100%"),
                }}
              >
                {f.img === -2 && <span>&gt;_</span>}
                {f.img === -1 && f.title.slice(0, 2)}
              </span>
              <span className="atCaption">
                <span>
                  <strong>{f.title}</strong>
                  <small>{f.meta}</small>
                </span>
                <ArrowUpRight size={18} />
              </span>
            </button>
          );
        })}
      </div>
      {!visible.length && (
        <button className="btn" onClick={edit}>
          Choose what appears here
        </button>
      )}
      <dialog className="atPins" ref={dialog} aria-label="Edit pins">
        <div className="line">
          <h2>Edit pins</h2>
          <button
            className="icon"
            aria-label="Cancel"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <p>
          Pick what you want on your dashboard. Use the arrows to change the
          order.
        </p>
        <div className="atList">
          {[
            ...draft,
            ...fields.map((x) => x.id).filter((id) => !draft.includes(id)),
          ].map((id, i) => {
            const title = fields.find((x) => x.id === id)?.title,
              active = draft.includes(id);
            return (
              <div key={id} className="line">
                <button
                  aria-pressed={active}
                  onClick={() =>
                    set(active ? draft.filter((x) => x !== id) : [...draft, id])
                  }
                >
                  <span>{active && <Check size={14} />}</span>
                  {title}
                </button>
                {active && (
                  <>
                    <button
                      className="icon"
                      aria-label={"Move " + title + " up"}
                      disabled={!i}
                      onClick={() => move(i, -1)}
                    >
                      <ChevronUp />
                    </button>
                    <button
                      className="icon"
                      aria-label={"Move " + title + " down"}
                      disabled={i === draft.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ChevronDown />
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div className="line">
          <small>Saved on this browser</small>
          <button
            className="btn primary"
            onClick={() => {
              p.save({ pins: draft });
              dialog.current?.close();
            }}
          >
            Save pins
          </button>
        </div>
      </dialog>
    </>
  );
}
