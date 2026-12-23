import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  CodeXml,
  Network,
  Database,
  Leaf,
  Clock3,
  Sparkles,
  ChevronRight,
  Flame,
  Sun,
} from "lucide-react";
import type { State, Lesson } from "./storage";
import { dateKey, shift } from "./model.js";
import { Range } from "./Range";
export const design: Record<string, [typeof Layers, string]> = {
  dev: [CodeXml, "violet"],
  dsa: [Network, "green"],
  cs: [Database, "blue"],
  growth: [Leaf, "gold"],
};
export function Badge({ id }: { id: string }) {
  const [Icon, color] = design[id] || [Layers, "peach"];
  return (
    <span className={"badge " + color}>
      <Icon />
    </span>
  );
}
export function minutes(l: Lesson) {
  return Math.max(
    2,
    Math.ceil((l.body.length + l.example.length) / 270) +
      (l.quiz ? 1 : 0) +
      (l.task ? 2 : 0),
  );
}
function Activity({ data, today }: { data: State; today: string }) {
  const days = Array.from({ length: 7 }, (_, i) => shift(today, i - 6));
  const counts = days.map((d) => data.activity[d] || 0);
  const total = counts.reduce((a, b) => a + b, 0);
  let streak = 0;
  let start = data.activity[today] ? today : shift(today, -1);
  while (data.activity[start]) {
    streak++;
    start = shift(start, -1);
  }
  return (
    <section className="activity">
      <div className="line">
        <h2>Study activity</h2>
        <span className="streak">
          <Flame /> {streak} {streak === 1 ? "day" : "days"}
        </span>
      </div>
      <div className="panel">
        <strong>{total}</strong>{" "}
        <span className="muted">
          {total === 1 ? "action" : "actions"} in 7 days
        </span>
        <div className="bars">
          {days.map((d, i) => (
            <div key={d} title={d + " · " + counts[i] + " actions"}>
              <div className="bar">
                <span
                  style={{
                    height: (100 * counts[i]) / Math.max(3, ...counts) + "%",
                  }}
                />
              </div>
              <small>
                {new Date(d + "T12:00:00")
                  .toLocaleDateString("en-US", { weekday: "short" })
                  .slice(0, 2)}
              </small>
            </div>
          ))}
        </div>
        <p className="muted text-xs mt-4">
          Quizzes, completions and reviews count.
        </p>
      </div>
    </section>
  );
}
type Props = {
  data: State;
  today: string;
  due: Lesson[];
  navigate: (key: string) => void;
  open: (l: Lesson) => void;
  add: () => void;
};
export function Home({ data: s, today, due, navigate, open, add }: Props) {
  const { lessons, subjects, marks } = s;
  const hour = new Date().getHours();
  const recent = lessons
    .filter((l) => marks[l.id]?.seen && !marks[l.id].done)
    .sort((a, b) => marks[b.id].seen! - marks[a.id].seen!);
  const unseen = lessons.filter((l) => !marks[l.id]?.done);
  const feature =
    due[0] ||
    recent[0] ||
    unseen.find((l) => l.id === "closures") ||
    unseen[0] ||
    lessons[0];
  const owner = subjects.find((x) => x.id === feature?.subject);
  const suggestions = subjects
    .map((sub) =>
      lessons.find(
        (l) =>
          l.subject === sub.id && l.id !== feature?.id && !marks[l.id]?.done,
      ),
    )
    .filter((l): l is Lesson => !!l)
    .slice(0, 4);
  return (
    <>
      <h1 className="greeting">
        Good {hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"},{" "}
        {s.name.split(" ")[0]} <Sun aria-hidden="true" />
      </h1>
      {feature ? (
        <section className="hero">
          <Range />
          <div className="hero-text">
            <div className="eyebrow">
              <Sparkles size={16} fill="currentColor" />
              {due.length
                ? "Due for revision"
                : recent.length
                  ? "Continue learning"
                  : "Today’s pick"}
            </div>
            <h2>{feature.title}</h2>
            <div className="meta">
              {owner?.name}
              <ChevronRight />
              {feature.group}
              <span>·</span>
              <Clock3 />
              {minutes(feature)} min
            </div>
            <button
              className="btn primary"
              onClick={() =>
                due.length ? navigate("revision/" + feature.id) : open(feature)
              }
            >
              {due.length
                ? "Start review"
                : recent.length
                  ? "Resume lesson"
                  : "Start lesson"}
              <ArrowRight />
            </button>
          </div>
        </section>
      ) : (
        <button className="btn primary" onClick={() => navigate("all")}>
          Browse subjects
        </button>
      )}
      <div className="line section-heading">
        <h2>Your subjects</h2>
        <button className="back" onClick={() => navigate("all")}>
          View all topics
          <ArrowRight />
        </button>
      </div>
      <div className="subjects">
        {subjects.map((x) => {
          const set = lessons.filter((t) => t.subject === x.id);
          const count = set.filter((t) => marks[t.id]?.done).length;
          const pct = Math.round((100 * count) / (set.length || 1));
          return (
            <button
              key={x.id}
              className={"subject panel " + (design[x.id]?.[1] || "peach")}
              onClick={() => navigate(x.id)}
            >
              <div className="line">
                <Badge id={x.id} />
                <ArrowUpRight className="up" />
              </div>
              <h3>{x.name}</h3>
              <div className="line muted">
                <span>
                  {count} / {set.length} topics
                </span>
                <span>{pct}%</span>
              </div>
              <div className="track">
                <span style={{ width: pct + "%" }} />
              </div>
            </button>
          );
        })}
      </div>
      <div className="lower">
        <section>
          <div className="line">
            <h2>{due.length ? "Revision queue" : "Quick practice"}</h2>
            <button
              className="back"
              onClick={() => navigate(due.length ? "revision" : "all")}
            >
              View all <ArrowRight />
            </button>
          </div>
          <div className="panel practices">
            {(due.length ? due.slice(0, 4) : suggestions).map((t) => (
              <button
                key={t.id}
                className="line practice"
                onClick={() =>
                  due.length ? navigate("revision/" + t.id) : open(t)
                }
              >
                <Badge id={t.subject} />
                <div className="grow">
                  <strong>{t.title}</strong>
                  <small>{t.group}</small>
                </div>
                <span className="muted">{minutes(t)} min</span>
                <ChevronRight />
              </button>
            ))}
            {!due.length && !suggestions.length && (
              <div className="p-6">
                <p className="muted">
                  You’re caught up. Add a topic to keep going.
                </p>
                <button className="btn mt-3" onClick={add}>
                  New topic
                </button>
              </div>
            )}
          </div>
        </section>
        <Activity data={s} today={today} />
      </div>
    </>
  );
}
