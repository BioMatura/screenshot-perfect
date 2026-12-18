// Czysta logika: daty, powtórki, scalanie importu i statystyki. Bez dostępu do przeglądarki.
import { createEmptyCard, fsrs, Rating, State } from "ts-fsrs";
import type { AppData, Entry, ExerciseType, ItemProgress, Lesson } from "./types";

export const INTERVALS = [1, 3, 7, 14, 30] as const;

const pad = (n: number) => String(n).padStart(2, "0");

export function todayStr(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDay(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(s: string, n: number): string {
  const d = parseDay(s);
  d.setDate(d.getDate() + n);
  return todayStr(d);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000);
}

export function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const d = n % 10;
  const h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
}

export const itemKey = (lessonId: string, id: string) => `${lessonId}::${id}`;

const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false, request_retention: 0.9 });
export function nextFlashcard(
  prev: ItemProgress | undefined,
  ok: boolean,
  today: string,
): ItemProgress {
  const result = nextProgress(prev, ok, today);
  const m = prev?.memory;
  if (ok && prev?.last === "ok" && prev.due > today) return m ? { ...result, memory: m } : result;
  // Stała pora UTC zapobiega skracaniu doby przy zmianie czasu.
  const now = new Date(today + "T12:00:00Z");
  const card = createEmptyCard(now);
  if (m)
    Object.assign(card, {
      stability: m.stability,
      difficulty: m.difficulty,
      reps: m.reps,
      lapses: m.lapses,
      state: State.Review,
      scheduled_days: m.interval,
      last_review: new Date(m.reviewed + "T12:00:00Z"),
      due: new Date(prev!.due + "T12:00:00Z"),
    });
  const c = scheduler.next(card, now, ok ? Rating.Good : Rating.Again).card;
  return {
    ...result,
    due: ok ? addDays(today, c.scheduled_days) : today,
    memory: {
      stability: c.stability,
      difficulty: c.difficulty,
      reps: c.reps,
      lapses: c.lapses,
      reviewed: today,
      interval: c.scheduled_days,
    },
  };
}
/** Błąd wraca od razu do powtórek; poprawna odpowiedź wraca po 1, 3, 7, 14 i 30 dniach. */
export function nextProgress(
  prev: ItemProgress | undefined,
  ok: boolean,
  today: string,
  extra?: { points: number; maxPoints: number },
): ItemProgress {
  const attempts = (prev?.attempts ?? 0) + 1;
  const correct = (prev?.correct ?? 0) + (ok ? 1 : 0);
  let stage = 0;
  let due = today;
  if (ok) {
    if (prev && prev.last === "ok" && prev.due > today) {
      // Ćwiczenie przed terminem nie przyspiesza harmonogramu.
      stage = prev.stage;
      due = prev.due;
    } else {
      stage = prev && prev.last === "ok" ? Math.min(prev.stage + 1, INTERVALS.length - 1) : 0;
      due = addDays(today, INTERVALS[stage] ?? 1);
    }
  }
  return {
    attempts,
    correct,
    last: ok ? "ok" : "bad",
    stage,
    due,
    lastAt: today,
    ...(extra ?? {}),
  };
}

export function lessonEntries(lesson: Lesson, only?: ExerciseType): Entry[] {
  const out: Entry[] = [];
  const want = (t: ExerciseType) => !only || only === t;
  if (want("flashcards"))
    for (const item of lesson.flashcards) out.push({ lesson, type: "flashcards", item });
  if (want("quiz")) for (const item of lesson.quiz) out.push({ lesson, type: "quiz", item });
  if (want("trueFalse"))
    for (const item of lesson.trueFalse) out.push({ lesson, type: "trueFalse", item });
  if (want("matching"))
    for (const item of lesson.matching) out.push({ lesson, type: "matching", item });
  if (want("memory")) for (const item of lesson.memory) out.push({ lesson, type: "memory", item });
  if (want("ordering"))
    for (const item of lesson.ordering) out.push({ lesson, type: "ordering", item });
  if (want("examTasks"))
    for (const item of lesson.examTasks) out.push({ lesson, type: "examTasks", item });
  return out;
}

export function reviewable(data: AppData): { entry: Entry; p: ItemProgress }[] {
  const out: { entry: Entry; p: ItemProgress }[] = [];
  for (const lesson of data.lessons) {
    for (const entry of lessonEntries(lesson)) {
      const p = data.progress[itemKey(lesson.id, entry.item.id)];
      if (p) out.push({ entry, p });
    }
  }
  return out;
}

export function dueEntries(data: AppData, today: string): Entry[] {
  return reviewable(data)
    .filter((x) => x.p.due <= today)
    .sort((a, b) => (a.p.due < b.p.due ? -1 : a.p.due > b.p.due ? 1 : 0))
    .map((x) => x.entry);
}

export function errorEntries(data: AppData): Entry[] {
  return reviewable(data)
    .filter((x) => x.p.last === "bad")
    .map((x) => x.entry);
}

export function upcomingCount(data: AppData, today: string, days: number): number {
  const limit = addDays(today, days);
  return reviewable(data).filter((x) => x.p.due > today && x.p.due <= limit).length;
}

export function sortLessons(lessons: Lesson[]): Lesson[] {
  const num = (l: Lesson) => {
    const n = Number(l.moduleNumber);
    return Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER;
  };
  return lessons
    .map((l, i) => ({ l, i }))
    .sort((a, b) => num(a.l) - num(b.l) || a.l.order - b.l.order || a.i - b.i)
    .map((x) => x.l);
}

export type ModuleGroup = { key: string; number: string; title: string; lessons: Lesson[] };

export function groupByModule(lessons: Lesson[]): ModuleGroup[] {
  const map = new Map<string, ModuleGroup>();
  for (const l of sortLessons(lessons)) {
    const key = JSON.stringify([String(l.moduleNumber), l.moduleTitle]);
    const g = map.get(key);
    if (g) g.lessons.push(l);
    else map.set(key, { key, number: String(l.moduleNumber), title: l.moduleTitle, lessons: [l] });
  }
  return [...map.values()];
}

function mergeById<T extends { id: string }>(old: T[], inc: T[]): T[] {
  const incoming = new Map(inc.map((x) => [x.id, x]));
  const oldIds = new Set(old.map((x) => x.id));
  return [...old.map((x) => incoming.get(x.id) ?? x), ...inc.filter((x) => !oldIds.has(x.id))];
}

export type ConflictMode = "replace" | "merge" | "skip";

/** Identyfikatory ćwiczeń są kluczem postępów, więc zastąpienie lekcji nie kasuje wyników. */
export function mergeLessons(existing: Lesson[], incoming: Lesson[], mode: ConflictMode): Lesson[] {
  const result = [...existing];
  for (const inc of incoming) {
    const idx = result.findIndex((l) => l.id === inc.id);
    const old = result[idx];
    if (!old) {
      result.push(inc);
    } else if (mode === "replace") {
      result[idx] = inc;
    } else if (mode === "merge") {
      result[idx] = {
        ...old,
        moduleNumber: inc.moduleNumber,
        moduleTitle: inc.moduleTitle,
        topic: inc.topic,
        order: inc.order,
        requirements: mergeById(old.requirements, inc.requirements),
        notes: inc.notes.length ? inc.notes : old.notes,
        flashcards: mergeById(old.flashcards, inc.flashcards),
        quiz: mergeById(old.quiz, inc.quiz),
        trueFalse: mergeById(old.trueFalse, inc.trueFalse),
        matching: mergeById(old.matching, inc.matching),
        memory: mergeById(old.memory, inc.memory),
        ordering: mergeById(old.ordering, inc.ordering),
        examTasks: mergeById(old.examTasks, inc.examTasks),
      };
    }
  }
  return result;
}

/** Usuwa postępy elementów, których nie ma już w żadnej lekcji. */
export function prune(data: AppData): AppData {
  const items = new Set<string>();
  const reqs = new Set<string>();
  const ids = new Set<string>();
  for (const l of data.lessons) {
    ids.add(l.id);
    for (const e of lessonEntries(l)) items.add(itemKey(l.id, e.item.id));
    for (const r of l.requirements) reqs.add(itemKey(l.id, r.id));
  }
  const keep = <T>(rec: Record<string, T>, ok: Set<string>) =>
    Object.fromEntries(Object.entries(rec).filter(([k]) => ok.has(k)));
  return {
    ...data,
    progress: keep(data.progress, items),
    masteredReqs: keep(data.masteredReqs, reqs),
    completed: keep(data.completed, ids),
    recent: data.recent.filter((id) => ids.has(id)),
  };
}

export function streak(studyDays: string[], today: string): number {
  const days = new Set(studyDays);
  let cur = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(cur)) {
    n += 1;
    cur = addDays(cur, -1);
  }
  return n;
}

const ACCURACY_TYPES: ExerciseType[] = ["quiz", "trueFalse", "matching", "ordering"];

export function computeStats(data: AppData, today: string) {
  let attempts = 0;
  let correct = 0;
  let flashTotal = 0;
  let flashMastered = 0;
  let reqTotal = 0;
  let reqMastered = 0;
  let examPoints = 0;
  let examMax = 0;
  const exam: { key: string; topic: string; prompt: string; points: number; maxPoints: number }[] =
    [];
  const modules = groupByModule(data.lessons).map((g) => {
    let mReq = 0;
    let mMastered = 0;
    let mDone = 0;
    for (const l of g.lessons) {
      if (data.completed[l.id]) mDone += 1;
      for (const r of l.requirements) {
        mReq += 1;
        if (data.masteredReqs[itemKey(l.id, r.id)]) mMastered += 1;
      }
      for (const e of lessonEntries(l)) {
        const key = itemKey(l.id, e.item.id);
        const p = data.progress[key];
        if (e.type === "flashcards") {
          flashTotal += 1;
          if (p?.last === "ok") flashMastered += 1;
        }
        if (!p) continue;
        if (ACCURACY_TYPES.includes(e.type)) {
          attempts += p.attempts;
          correct += p.correct;
        }
        if (e.type === "examTasks" && p.points !== undefined) {
          examPoints += p.points;
          const maxPoints = p.maxPoints ?? e.item.maxPoints;
          examMax += maxPoints;
          exam.push({ key, topic: l.topic, prompt: e.item.prompt, points: p.points, maxPoints });
        }
      }
    }
    reqTotal += mReq;
    reqMastered += mMastered;
    return {
      key: g.key,
      number: g.number,
      title: g.title,
      lessonsTotal: g.lessons.length,
      lessonsCompleted: mDone,
      reqTotal: mReq,
      reqMastered: mMastered,
    };
  });
  return {
    lessonsTotal: data.lessons.length,
    lessonsCompleted: data.lessons.filter((l) => data.completed[l.id]).length,
    attempts,
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    flashTotal,
    flashMastered,
    reqTotal,
    reqMastered,
    modules,
    exam,
    examPoints,
    examMax,
    streak: streak(data.studyDays, today),
  };
}

export function weekOf(day: string) {
  const monday = addDays(day, -((parseDay(day).getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
