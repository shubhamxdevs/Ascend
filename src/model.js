import { z } from "zod";
const id = z
  .string()
  .regex(/^[a-z0-9-]{1,64}$/)
  .refine((k) => !(k in Object.prototype));
const title = z.string().trim().min(1).max(100);
const day = z.iso.date();
const lesson = z.object({
  id,
  subject: id,
  group: title,
  title,
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  body: z.string().trim().min(1).max(30000),
  example: z.string().max(20000),
  task: z.string().max(5000),
  answer: z.string().max(5000),
  quiz: z
    .object({
      q: title.or(z.string().min(1).max(500)),
      choices: z.array(title).length(3),
      correct: z.number().int().min(0).max(2),
      why: z.string().max(1500),
    })
    .optional(),
  link: z
    .string()
    .regex(/^https:\/\/[a-zA-Z0-9.-]+\//)
    .max(500)
    .optional(),
});
const mark = z.object({
  draft: z.string().max(30000).optional(),
  saved: z.boolean().optional(),
  note: z.string().max(20000).optional(),
  done: z.boolean().optional(),
  due: day.optional(),
  step: z.number().int().min(0).max(5).optional(),
  attempt: z.number().int().min(0).max(2).optional(),
  seen: z.number().int().nonnegative().optional(),
});
export const schema = z
  .object({
    name: title,
    subjects: z
      .array(z.object({ id, name: title }))
      .min(1)
      .max(150),
    lessons: z.array(lesson).max(3500),
    marks: z.record(id, mark),
    activity: z.record(day, z.number().int().nonnegative()),
    dark: z.boolean(),
  })
  .refine((s) => {
    const keys = new Set(s.subjects.map((x) => x.id));
    const ids = new Set(s.lessons.map((x) => x.id));
    return (
      keys.size === s.subjects.length &&
      ids.size === s.lessons.length &&
      s.lessons.every((x) => keys.has(x.subject)) &&
      Object.keys(s.marks).every((k) => ids.has(k))
    );
  }, "Inconsistent topics or subjects");
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function shift(day, n) {
  const d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + n);
  return dateKey(d);
}
export const intervals = [1, 3, 7, 14, 30, 60];
export function schedule(step, rating, today = dateKey()) {
  const delta = { Again: -6, Hard: 0, Good: 1, Easy: 2 }[rating];
  const next = Math.min(5, Math.max(0, step + delta));
  return { done: true, step: next, due: shift(today, intervals[next]) };
}
