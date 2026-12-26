import { useState, useEffect } from "react";
import { code, decode, looks, type Outfit } from "./catalog";
export function useStylePrefs(account: string) {
  const key = "ascend.style.v2." + account;
  const [error, problem] = useState(false);
  const [value, update] = useState(() => {
    const fallback = {
      pins: ["dev", "dsa", "style", "style/build"],
      favourites: [] as string[],
      beard: 1,
      tone: 49,
      draft: code(looks[3].outfit),
      picks: [] as number[],
    };
    try {
      const obj = JSON.parse(localStorage.getItem(key) || "null");
      if (!obj) return fallback;
      const strings = (v: unknown) =>
        Array.isArray(v) && v.every((x) => typeof x === "string");
      return {
        beard: [0, 0.55, 1].includes(obj.beard) ? Number(obj.beard) : 1,
        pins: strings(obj.pins) ? (obj.pins as string[]) : fallback.pins,
        favourites: strings(obj.favourites)
          ? (obj.favourites as string[]).filter(decode)
          : [],
        tone: Number.isFinite(obj.tone)
          ? Math.max(0, Math.min(100, obj.tone))
          : fallback.tone,
        draft:
          typeof obj.draft === "string" && decode(obj.draft)
            ? (obj.draft as string)
            : fallback.draft,
        picks: Array.isArray(obj.picks)
          ? (obj.picks.filter(Number.isInteger) as number[])
          : [],
      };
    } catch {
      return fallback;
    }
  });
  const [occasion, filter] = useState("All");
  const [piece, choose] = useState("Any piece");
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      problem(false);
    } catch {
      problem(true);
    }
  }, [key, value]);
  function save(patch: Partial<typeof value>) {
    update((old) => ({ ...old, ...patch }));
  }
  function heart(o: Outfit) {
    const id = code(o);
    update((old) => ({
      ...old,
      favourites: old.favourites.includes(id)
        ? old.favourites.filter((x) => x !== id)
        : [id, ...old.favourites],
    }));
  }
  return { ...value, error, save, heart, occasion, filter, piece, choose };
}
export type Prefs = ReturnType<typeof useStylePrefs>;
export type Go = (hash: string) => void;
