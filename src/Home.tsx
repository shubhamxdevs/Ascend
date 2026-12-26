import {
  ArrowRight,
  Layers,
  CodeXml,
  Network,
  Database,
  Leaf,
  ChevronRight,
  Flame,
} from "lucide-react";
import type { State, Lesson } from "./storage";
import { dateKey, shift } from "./model.js";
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
  
  const recent = lessons
    .filter((l) => marks[l.id]?.seen && !marks[l.id].done)
    .sort((a, b) => marks[b.id].seen! - marks[a.id].seen!);
  const unseen = lessons.filter((l) => !marks[l.id]?.done);
  const feature =
    due[0] ||
    recent[0] ||
    
    unseen[0] ||
    lessons[0];
  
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
      <details className="atStudy">
      <summary>Study activity &amp; practice{due.length ? " · " + due.length + " due" : ""}</summary>
      {feature && <button className="btn mt-3" onClick={() => due.length ? navigate("revision/" + feature.id) : open(feature)}>
      {due.length ? "Start review" : recent.length ? "Continue learning" : "Start learning"} <ArrowRight/>
      </button>}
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
      </details>
    </>
  );
}
