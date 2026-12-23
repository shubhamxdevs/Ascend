import { useCallback, useEffect, useRef, useState } from "react";
import type { z } from "zod";
import { schema } from "./model.js";
import { seed } from "./lessons.js";

export type State = z.infer<typeof schema>;
export type Lesson = State["lessons"][number];
export type Subject = State["subjects"][number];
export type Mark = State["marks"][string];
const portable = !!import.meta.env.PORTABLE;
const key = "ascend.workspace.v1";
class SignedOut extends Error {}
type Member = { id: string; email: string };
export function sessionChanged() {
  try {
    localStorage.setItem("ascend.account.event", crypto.randomUUID());
  } catch {}
}
type RecordData = {
  user?: Member;
  state: State;
  version: number;
  mode: string;
};
const conflict =
  "Another tab has newer changes. Export a backup before reloading.";
function browserRead() {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : { version: 0, state: seed };
}
async function load(): Promise<RecordData> {
  if (portable) return { ...browserRead(), mode: "This browser" };
  const response = await fetch("/api/workspace");
  if (response.status === 401) throw new SignedOut();
  if (!response.ok) throw new Error("Cannot load the study workspace.");
  return await response.json();
}
async function save(state: State, version: number, account: string) {
  const data = JSON.stringify({ state, version });
  if (new Blob([data]).size > 8000000)
    throw new Error(
      "Workspace is too large. Export a backup and shorten some notes.",
    );
  if (portable) {
    if (browserRead().version !== version) throw new Error(conflict);
    localStorage.setItem(key, JSON.stringify({ state, version: version + 1 }));
    return;
  }
  const res = await fetch("/api/workspace", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Ascend": "1",
      "X-Ascend-Account": account,
    },
    body: data,
  });
  if (res.status === 401 || res.status === 403) throw new SignedOut();
  if (!res.ok)
    throw new Error(
      res.status === 409
        ? conflict
        : "Could not save. Check the server and retry.",
    );
}
export function backup(state: State) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }),
  );
  link.download = "ascend-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
export function useWorkspace() {
  const [user, setUser] = useState<Member>();
  const [signedOut, setSignedOut] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const identity = useRef("");
  const [data, setData] = useState<State>();
  const [mode, setMode] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const current = useRef<State | undefined>(undefined);
  const version = useRef(0);
  const busy = useRef(false);
  const clear = useCallback(() => {
    current.current = undefined;
    identity.current = "";
    setUser(undefined);
    setData(undefined);
    setError("");
    setSignedOut(true);
  }, []);
  async function signOut() {
    if (saving || leaving) return;
    if (
      error &&
      !confirm("Some changes are unsaved. Sign out and discard them?")
    )
      return;
    setLeaving(true);
    try {
      const response = await fetch("/api/auth/signout", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Ascend": "1" },
        body: "{}",
      });
      if (!response.ok) throw new Error();
      sessionChanged();
      clear();
      history.replaceState(null, "", "#home");
    } catch {
      alert("Could not sign out. Check the server and try again.");
    } finally {
      setLeaving(false);
    }
  }
  useEffect(() => {
    if (portable) return;
    const changed = (e: StorageEvent) => {
      if (e.key === "ascend.account.event") clear();
    };
    const verify = async () => {
      if (!identity.current || document.hidden) return;
      try {
        const response = await fetch("/api/auth/me");
        if (
          response.status === 401 ||
          (response.ok && (await response.json()).user.id !== identity.current)
        )
          clear();
      } catch {} // A temporary network error should not discard the current lesson.
    };
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", verify);
    document.addEventListener("visibilitychange", verify);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", verify);
      document.removeEventListener("visibilitychange", verify);
    };
  }, [clear]);
  useEffect(() => {
    let active = true;
    load()
      .then((record) => {
        if (!active) return;
        identity.current = record.user?.id || "";
        setUser(record.user);
        version.current = record.version;
        current.current = schema.parse(record.state);
        setData(current.current);
        setMode(record.mode);
      })
      .catch((e) => {
        if (active && e instanceof SignedOut) {
          clear();
          return;
        }
        if (active)
          setError(
            portable
              ? "Cannot read browser storage. Allow local storage or try another browser."
              : "Cannot open workspace. Check that the Ascend server is running.",
          );
      });
    return () => {
      active = false;
    };
  }, []);
  const flush = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      // Serialize writes, coalescing edits made during a pending request.
      while (current.current) {
        const snapshot = current.current;
        await save(snapshot, version.current, identity.current);
        version.current++;
        if (snapshot === current.current) break;
      }
    } catch (e) {
      if (e instanceof SignedOut) {
        clear();
        return;
      }
      setError(e instanceof Error ? e.message : "Could not save changes");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, []);
  const change = useCallback(
    (fn: (s: State) => State) => {
      const result = schema.safeParse(fn(current.current!));
      if (!result.success) {
        alert("Check your input. " + result.error.issues[0].message);
        return false;
      }
      current.current = result.data;
      setData(result.data);
      void flush();
      return true;
    },
    [flush],
  );
  useEffect(() => {
    function guard(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    if (saving || (error && data))
      window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [saving, error, data]);
  return {
    data,
    mode,
    change,
    saving,
    error,
    flush,
    user,
    signedOut,
    signOut,
    leaving,
  };
}
