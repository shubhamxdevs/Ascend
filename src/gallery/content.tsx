import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  type ReactNode,
} from "react";
import { theory } from "../atelier/revision";
import { looks } from "../atelier/catalog";
import { track } from "../atelier/DevOps";
import { seed } from "../lessons.js";
import "./gallery.css";
export type Kind = "category" | "product" | "note" | "look" | "message";
export type Row = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  group: string;
  image: string;
  url: string;
  hidden: boolean;
};
export const blank = (
  kind: Kind,
  id: string,
  title = "",
  body = "",
  group = "",
): Row => ({ kind, id, title, body, group, hidden: false, image: "", url: "" });
export const demo = !!import.meta.env.PORTABLE;
export const categories = ["Watches", "Shoes", "Belts", "Perfumes"];
export const defaults = [
  ...categories.map((v, i) => blank("category", "dept-" + i, v)),
  blank("message", "home-message", "Daily greeting", ""),
  ...looks.map((l, i) =>
    blank("look", "look-" + i, l.title, l.tip, l.occasion),
  ),
  ...theory.map((v, i) => blank("note", "qa-" + i, v.title, v.body, v.group)),
  ...track.map((v, i) =>
    blank(
      "note",
      "devops-" + i,
      v.title,
      v.quiz
        ? v.body + "\n\n" + v.quiz.q + "\n" + v.quiz.choices[v.quiz.correct]
        : v.body,
      "DevOps",
    ),
  ),
  ...seed.lessons
    .filter((l) => l.subject !== "growth")
    .map((l) =>
      blank(
        "note",
        "study-" + l.id,
        l.title,
        l.body +
          "\n\n" +
          l.quiz.q +
          "\n" +
          l.quiz.choices[l.quiz.correct] +
          ". " +
          l.quiz.why,
        (
          {
            dsa: "DSA practice",
            dev: "Web foundations",
            cs: "Core CS",
          } as Record<string, string>
        )[l.subject],
      ),
    ),
];
type Data = { version: number; rows: Row[]; admin: boolean };
type Shared = {
  rows: Row[];
  admin: boolean;
  account: string;
  status: string;
  busy: boolean;
  save: (id: string, v?: Row) => Promise<void>;
};
const Context = createContext<Shared>(null!);
export const useLibrary = () => useContext(Context);
const key = "ascend.gallery.preview.v4";
export function Library({
  account,
  children,
}: {
  account: string;
  children: ReactNode;
}) {
  const [data, set] = useState<Data>({ rows: [], version: 0, admin: false });
  const [status, msg] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    let alive = true;
    async function read() {
      try {
        const result = demo
          ? {
              ...JSON.parse(
                localStorage.getItem(key) || '{"rows":[],"version":0}',
              ),
              admin: true,
            }
          : await fetch("/api/editorial").then((r) => {
              if (!r.ok) throw Error();
              return r.json();
            });
        if (alive && Array.isArray(result.rows)) set(result);
      } catch {
        if (alive)
          msg(
            "Shared content unavailable. Showing the built-in collection. Refresh to retry.",
          );
      }
    }
    read();
    return () => {
      alive = false;
    };
  }, [account]);
  const rows = useMemo(
    () =>
      Array.from(
        new Map([...defaults, ...data.rows].map((v) => [v.id, v])).values(),
      ),
    [data],
  );
  async function save(id: string, v?: Row) {
    if (!data.admin || busy) throw Error("Administrator access required.");
    const edits = data.rows.filter((x) => x.id !== id);
    if (v) edits.push(v);
    const body = JSON.stringify({ rows: edits, version: data.version });
    if (new Blob([body]).size > 3500000)
      throw Error(
        "Shared content is full. Remove a large image or unused product and try again.",
      );
    wait(true);
    try {
      const next = { admin: true, rows: edits, version: data.version + 1 };
      if (demo) localStorage.setItem(key, JSON.stringify(next));
      else {
        const r = await fetch("/api/editorial", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Ascend": "1",
            "X-Ascend-Account": account,
          },
          body,
        });
        if (!r.ok)
          throw Error(
            r.status === 409
              ? "Someone saved a newer version. Reload to review it."
              : r.status === 403
                ? "Sign in again with an authorised admin account."
                : "Could not save. Check your connection and input.",
          );
      }
      set(next);
    } finally {
      wait(false);
    }
  }
  return (
    <Context.Provider
      value={{ rows, admin: data.admin, account, status, busy, save }}
    >
      {children}
    </Context.Provider>
  );
}
