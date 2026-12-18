import { validOrder } from "./studyPlan";
import { readHiddenHome, validHiddenHome } from "./homeLayout";
import { validFocus } from "./focus";
// Walidacja formatu importu i kopii zapasowej. Komunikaty po polsku, bo czyta je użytkownik.
import { INTERVALS, addDays } from "./logic";
import {
  DEFAULT_EXAM_DATE,
  SCHEMA_VERSION,
  type AppData,
  type ItemProgress,
  type Lesson,
  type NoteSection,
} from "./types";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

export type ParseResult = { ok: true; lessons: Lesson[] } | { ok: false; errors: string[] };
export type BackupResult = { ok: true; data: AppData } | { ok: false; errors: string[] };

class V {
  errors: string[] = [];
  add(path: string, msg: string) {
    this.errors.push(`${path}: ${msg}`);
  }
  str(o: Obj, k: string, path: string): string {
    const v = o[k];
    if (typeof v === "string" && v.trim() !== "") return v.trim();
    this.add(`${path}.${k}`, "wymagany niepusty tekst");
    return "";
  }
  optStr(o: Obj, k: string, path: string): string | undefined {
    const v = o[k];
    if (v === undefined || v === null || v === "") return undefined;
    if (typeof v === "string") return v.trim();
    this.add(`${path}.${k}`, "oczekiwano tekstu");
    return undefined;
  }
  id(o: Obj, path: string): string {
    const v = o["id"];
    if (typeof v === "string" && (v.includes("::") || Object.hasOwn(Object.prototype, v.trim())))
      this.add(path + ".id", "zarezerwowany identyfikator");
    if (typeof v === "number" && !Number.isSafeInteger(v))
      this.add(path + ".id", "podaj identyfikator jako tekst");
    if (typeof v === "string" && v.trim() !== "") return v.trim();
    if (typeof v === "number") return String(v);
    this.add(`${path}.id`, "brak identyfikatora");
    return "";
  }
  list(o: Obj, k: string, path: string): unknown[] {
    const v = o[k];
    if (v === undefined || v === null) return [];
    if (Array.isArray(v)) return v;
    this.add(`${path}.${k}`, "oczekiwano listy");
    return [];
  }
  strList(o: Obj, k: string, path: string, min: number): string[] {
    const out: string[] = [];
    this.list(o, k, path).forEach((x, i) => {
      if (typeof x === "string" && x.trim() !== "") out.push(x.trim());
      else this.add(`${path}.${k}[${i}]`, "oczekiwano niepustego tekstu");
    });
    if (out.length < min) this.add(`${path}.${k}`, `wymagane co najmniej ${min} pozycje`);
    return out;
  }
  objs(o: Obj, k: string, path: string): { o: Obj; p: string }[] {
    const out: { o: Obj; p: string }[] = [];
    this.list(o, k, path).forEach((x, i) => {
      const p = `${path}.${k}[${i}]`;
      if (isObj(x)) out.push({ o: x, p });
      else this.add(p, "oczekiwano obiektu");
    });
    return out;
  }
}

function lesson(v: V, raw: Obj, path: string, index: number, existing: Lesson[]): Lesson {
  const id = v.id(raw, path);
  const mn = raw["moduleNumber"];
  let moduleNumber: number | string = "";
  if (typeof mn === "number" && Number.isFinite(mn)) moduleNumber = mn;
  else if (typeof mn === "string" && mn.trim() !== "") moduleNumber = mn.trim();
  else v.add(`${path}.moduleNumber`, "wymagany numer modułu BIOPoli");

  let order = index + 1;
  const rawOrder = raw["order"];
  if (typeof rawOrder === "number" && Number.isFinite(rawOrder)) order = rawOrder;
  else if (rawOrder !== undefined && rawOrder !== null) v.add(`${path}.order`, "oczekiwano liczby");

  const seen = new Set<string>();
  const uniq = (x: string, p: string) => {
    if (!x) return;
    if (seen.has(x)) v.add(`${p}.id`, `identyfikator „${x}” powtarza się w tej lekcji`);
    seen.add(x);
  };

  const requirements = v.objs(raw, "requirements", path).map(({ o, p }) => {
    const rid = v.id(o, p);
    uniq(rid, p);
    return { id: rid, text: v.str(o, "text", p) };
  });
  const reqIds = new Set(requirements.map((r) => r.id));
  existing.find((l) => l.id === id)?.requirements.forEach((r) => reqIds.add(r.id));

  const base = (o: Obj, p: string): { id: string; requirementId?: string } => {
    const itemId = v.id(o, p);
    uniq(itemId, p);
    const r = o["requirementId"];
    if (r === undefined || r === null || r === "") return { id: itemId };
    const s = typeof r === "number" ? String(r) : typeof r === "string" ? r.trim() : "";
    if (!s || !reqIds.has(s)) {
      v.add(`${p}.requirementId`, "nie wskazuje żadnego wymagania z tej lekcji");
      return { id: itemId };
    }
    return { id: itemId, requirementId: s };
  };

  const notes = v.objs(raw, "notes", path).map(({ o, p }): NoteSection => {
    const body = v.optStr(o, "body", p);
    const definitions = v.objs(o, "definitions", p).map((d) => ({
      term: v.str(d.o, "term", d.p),
      definition: v.str(d.o, "definition", d.p),
    }));
    const examples = v.strList(o, "examples", p, 0);
    const keyPoints = v.strList(o, "keyPoints", p, 0);
    return {
      heading: v.str(o, "heading", p),
      ...(body !== undefined ? { body } : {}),
      ...(definitions.length ? { definitions } : {}),
      ...(examples.length ? { examples } : {}),
      ...(keyPoints.length ? { keyPoints } : {}),
    };
  });

  const flashcards = v.objs(raw, "flashcards", path).map(({ o, p }) => ({
    ...base(o, p),
    front: v.str(o, "front", p),
    back: v.str(o, "back", p),
  }));

  const quiz = v.objs(raw, "quiz", path).map(({ o, p }) => {
    const options = v.strList(o, "options", p, 2);
    const cr = o["correct"];
    let correct: number[] = [];
    if (typeof cr === "number") correct = [cr];
    else if (Array.isArray(cr)) correct = cr.filter((x): x is number => typeof x === "number");
    if (Array.isArray(cr) && cr.length !== correct.length)
      v.add(p + ".correct", "oczekiwano numerów odpowiedzi");
    correct = [...new Set(correct)].sort((a, b) => a - b);
    if (
      !correct.length ||
      correct.some((c) => !Number.isInteger(c) || c < 0 || c >= options.length)
    ) {
      v.add(
        `${p}.correct`,
        "podaj numery poprawnych odpowiedzi liczone od 0, mieszczące się w liście options",
      );
    }
    const t = o["type"];
    let type: "single" | "multiple" = correct.length > 1 ? "multiple" : "single";
    if (t === "single" || t === "multiple") type = t;
    else if (t !== undefined && t !== null)
      v.add(`${p}.type`, "dozwolone wartości: single albo multiple");
    if (type === "single" && correct.length > 1) {
      v.add(`${p}.correct`, "pytanie typu single może mieć tylko jedną poprawną odpowiedź");
    }
    return {
      ...base(o, p),
      question: v.str(o, "question", p),
      type,
      options,
      correct,
      explanation: v.str(o, "explanation", p),
    };
  });

  const trueFalse = v.objs(raw, "trueFalse", path).map(({ o, p }) => {
    const a = o["answer"];
    if (typeof a !== "boolean") v.add(`${p}.answer`, "oczekiwano true albo false");
    return {
      ...base(o, p),
      statement: v.str(o, "statement", p),
      answer: a === true,
      explanation: v.str(o, "explanation", p),
    };
  });

  const matching = v.objs(raw, "matching", path).map(({ o, p }) => {
    const pairs = v
      .objs(o, "pairs", p)
      .map((x) => ({ left: v.str(x.o, "left", x.p), right: v.str(x.o, "right", x.p) }));
    if (pairs.length < 2) v.add(`${p}.pairs`, "wymagane co najmniej 2 pary");
    const explanation = v.optStr(o, "explanation", p);
    return {
      ...base(o, p),
      title: v.optStr(o, "title", p) ?? "Połącz w pary",
      pairs,
      ...(explanation !== undefined ? { explanation } : {}),
    };
  });

  const memory = v.objs(raw, "memory", path).map(({ o, p }) => {
    const pairs = v.objs(o, "pairs", p).map((x) => ({
      term: v.str(x.o, "term", x.p),
      definition: v.str(x.o, "definition", x.p),
    }));
    if (pairs.length < 2) v.add(`${p}.pairs`, "wymagane co najmniej 2 pary");
    return { ...base(o, p), title: v.optStr(o, "title", p) ?? "Znajdź pary", pairs };
  });

  const ordering = v.objs(raw, "ordering", path).map(({ o, p }) => ({
    ...base(o, p),
    title: v.str(o, "title", p),
    steps: v.strList(o, "steps", p, 2),
    explanation: v.str(o, "explanation", p),
  }));

  const examTasks = v.objs(raw, "examTasks", path).map(({ o, p }) => {
    const mp = o["maxPoints"];
    const maxPoints =
      typeof mp === "number" && Number.isInteger(mp) && mp > 0 && mp <= 1000 ? mp : 0;
    if (!maxPoints) v.add(`${p}.maxPoints`, "oczekiwano liczby całkowitej od 1 do 1000");
    return {
      ...base(o, p),
      prompt: v.str(o, "prompt", p),
      modelAnswer: v.str(o, "modelAnswer", p),
      maxPoints,
      criteria: v.strList(o, "criteria", p, 1),
      explanation: v.str(o, "explanation", p),
    };
  });

  return {
    id,
    moduleNumber,
    moduleTitle: v.str(raw, "moduleTitle", path),
    topic: v.str(raw, "topic", path),
    order,
    ...(raw["demo"] === true ? { demo: true } : {}),
    requirements,
    notes,
    flashcards,
    quiz,
    trueFalse,
    matching,
    memory,
    ordering,
    examTasks,
  };
}

function lessonList(v: V, raw: unknown, path: string, existing: Lesson[] = []): Lesson[] {
  if (!Array.isArray(raw)) {
    v.add(path, "oczekiwano listy lekcji");
    return [];
  }
  const ids = new Set<string>();
  const out: Lesson[] = [];
  raw.forEach((x, i) => {
    const p = `${path}[${i}]`;
    if (!isObj(x)) {
      v.add(p, "oczekiwano obiektu lekcji");
      return;
    }
    const l = lesson(v, x, p, i, existing);
    if (l.id && ids.has(l.id))
      v.add(`${p}.id`, `lekcja „${l.id}” występuje w pliku więcej niż raz`);
    ids.add(l.id);
    out.push(l);
  });
  return out;
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false; error: string } {
  // ChatGPT często otacza JSON znacznikami ```json – usuwamy je przed parsowaniem.
  const cleaned = text
    .trim()
    .replace(/^```[a-zA-Z]*\s*/, "")
    .replace(/```\s*$/, "")
    .trim();
  if (!cleaned) return { ok: false, error: "Nie podano żadnej treści." };
  try {
    return { ok: true, value: JSON.parse(cleaned) as unknown };
  } catch (e) {
    return {
      ok: false,
      error: `To nie jest poprawny JSON (${e instanceof Error ? e.message : "błąd składni"}).`,
    };
  }
}

function checkVersion(v: V, raw: Obj) {
  const ver = raw["schemaVersion"];
  if (ver !== SCHEMA_VERSION) {
    v.add(
      "schemaVersion",
      `oczekiwano wartości ${SCHEMA_VERSION}, a plik ma ${ver === undefined ? "brak tego pola" : JSON.stringify(ver)}`,
    );
  }
}

export function parseImport(text: string, existing: Lesson[] = []): ParseResult {
  const json = parseJson(text);
  if (!json.ok) return { ok: false, errors: [json.error] };
  const raw = json.value;
  if (!isObj(raw))
    return { ok: false, errors: ["Plik musi być obiektem z polami schemaVersion i lessons."] };
  if (raw["kind"] === "biomatura-backup") {
    return {
      ok: false,
      errors: ["To jest kopia zapasowa. Wczytaj ją w sekcji „Kopia zapasowa” poniżej."],
    };
  }
  const v = new V();
  checkVersion(v, raw);
  const lessons = lessonList(v, raw["lessons"], "lessons", existing);
  if (!v.errors.length && lessons.length === 0) v.add("lessons", "plik nie zawiera żadnej lekcji");
  return v.errors.length ? { ok: false, errors: v.errors } : { ok: true, lessons };
}

function validMemory(x: unknown): x is NonNullable<ItemProgress["memory"]> {
  if (!isObj(x)) return false;
  const { stability, difficulty, reps, lapses, reviewed, interval } = x;
  return (
    typeof stability === "number" &&
    stability > 0 &&
    stability <= 100000 &&
    typeof difficulty === "number" &&
    difficulty >= 1 &&
    difficulty <= 10 &&
    typeof reps === "number" &&
    Number.isSafeInteger(reps) &&
    reps > 0 &&
    typeof lapses === "number" &&
    Number.isSafeInteger(lapses) &&
    lapses >= 0 &&
    lapses <= reps &&
    typeof interval === "number" &&
    Number.isInteger(interval) &&
    interval >= 0 &&
    interval <= 36500 &&
    date(reviewed)
  );
}
function validPaper(x: unknown): x is NonNullable<AppData["paper"]> {
  if (!isObj(x)) return false;
  const { end, index, phase, answers, scores } = x;
  return (
    typeof end === "number" &&
    Number.isSafeInteger(end) &&
    end > 0 &&
    end < 8640000000000000 &&
    typeof index === "number" &&
    Number.isInteger(index) &&
    index >= 0 &&
    index < 30 &&
    (phase === "writing" || phase === "grading" || phase === "result") &&
    Array.isArray(answers) &&
    answers.length === 30 &&
    answers.every((a) => typeof a === "string") &&
    Array.isArray(scores) &&
    scores.length === 30 &&
    [x["reviewed"], x["flagged"]].every(
      (list) =>
        list === undefined ||
        (Array.isArray(list) && list.every((i) => Number.isInteger(i) && i >= 0 && i < 30)),
    ) &&
    scores.every((n, i) => (phase === "writing" ? n === -1 : answers[i]?.trim() || n === 0)) &&
    scores.every((n) => Number.isInteger(n) && n >= (phase === "result" ? 0 : -1) && n <= 2)
  );
}
function readProgress(raw: unknown): Record<string, ItemProgress> {
  const out: Record<string, ItemProgress> = {};
  if (!isObj(raw)) return out;
  for (const [k, x] of Object.entries(raw)) {
    if (!isObj(x)) continue;
    const { attempts, correct, last, stage, due, lastAt, points, maxPoints } = x;
    if (typeof attempts !== "number" || typeof correct !== "number" || typeof stage !== "number")
      continue;
    if ((last !== "ok" && last !== "bad") || typeof due !== "string") continue;
    out[k] = {
      ...(validMemory(x["memory"]) ? { memory: x["memory"] } : {}),
      attempts,
      correct,
      last,
      stage,
      due,
      lastAt: typeof lastAt === "string" ? lastAt : due,
      ...(typeof points === "number" ? { points } : {}),
      ...(typeof maxPoints === "number" ? { maxPoints } : {}),
    };
  }
  return out;
}

function validVideoNotes(value: unknown): value is Record<string, string> {
  return (
    isObj(value) &&
    Object.entries(value).every(
      ([id, note]) => /^[A-Za-z0-9_-]{11}$/.test(id) && typeof note === "string",
    )
  );
}
const flags = (raw: unknown): Record<string, true> =>
  isObj(raw)
    ? Object.fromEntries(
        Object.keys(raw)
          .filter((k) => raw[k] === true)
          .map((k) => [k, true as const]),
      )
    : {};
const strings = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];

const date = (s: unknown) =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && addDays(s, 0) === s;
function validTasks(raw: unknown): raw is NonNullable<AppData["tasks"]> {
  if (!Array.isArray(raw)) return false;
  const ids = new Set<string>();
  return raw.every((task: unknown) => {
    if (!isObj(task) || typeof task["id"] !== "string" || !task["id"] || ids.has(task["id"]))
      return false;
    ids.add(task["id"]);
    return (
      date(task["day"]) &&
      typeof task["done"] === "boolean" &&
      typeof task["text"] === "string" &&
      !!task["text"].trim() &&
      task["text"].length <= 150
    );
  });
}

/** Odczyt całego stanu aplikacji – z localStorage albo z kopii zapasowej. */
export function readData(raw: unknown): BackupResult {
  if (!isObj(raw)) return { ok: false, errors: ["Nieprawidłowa struktura danych."] };
  const v = new V();
  const lessons = lessonList(v, raw["lessons"], "lessons");
  if (v.errors.length) return { ok: false, errors: v.errors };
  const s = isObj(raw["settings"]) ? raw["settings"] : {};
  const examDate = s["examDate"];
  const hiddenHome = readHiddenHome(s["hiddenHome"]);
  return {
    ok: true,
    data: {
      lessons,
      ...(validPaper(raw["paper"]) ? { paper: raw["paper"] } : {}),
      ...(validFocus(raw["focus"]) ? { focus: raw["focus"] } : {}),
      progress: readProgress(raw["progress"]),
      ...(validTasks(raw["tasks"]) ? { tasks: raw["tasks"] } : {}),
      ...(validVideoNotes(raw["videoNotes"]) ? { videoNotes: raw["videoNotes"] } : {}),
      ...(raw["planDone"] !== undefined ? { planDone: flags(raw["planDone"]) } : {}),
      masteredReqs: flags(raw["masteredReqs"]),
      completed: flags(raw["completed"]),
      recent: strings(raw["recent"]),
      studyDays: strings(raw["studyDays"]),
      settings: {
        ...(typeof s["grade"] === "number" && [1, 2, 3, 4].includes(s["grade"])
          ? { grade: s["grade"] }
          : {}),
        ...(s["studyMode"] === "book" || s["studyMode"] === "biolca" || s["studyMode"] === "biopola"
          ? { studyMode: s["studyMode"] }
          : {}),
        ...(validOrder(s["blockOrder"]) ? { blockOrder: s["blockOrder"] } : {}),
        ...(s["welcomeHome"] === true ? { welcomeHome: true } : {}),
        ...(hiddenHome ? { hiddenHome } : {}),
        name: typeof s["name"] === "string" ? s["name"] : "",
        examDate:
          typeof examDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(examDate)
            ? examDate
            : DEFAULT_EXAM_DATE,
      },
    },
  };
}

export function parseBackup(text: string): BackupResult {
  const json = parseJson(text);
  if (!json.ok) return { ok: false, errors: [json.error] };
  const raw = json.value;
  if (!isObj(raw) || raw["kind"] !== "biomatura-backup") {
    return {
      ok: false,
      errors: [
        "To nie jest kopia zapasowa aplikacji Biolca. Pliki z lekcjami wczytaj w sekcji „Import lekcji”.",
      ],
    };
  }
  const v = new V();
  checkVersion(v, raw);
  if (v.errors.length) return { ok: false, errors: v.errors };
  const d = raw["data"];
  const invalid = {
    ok: false as const,
    errors: ["Kopia jest niepełna lub zawiera nieprawidłowe wyniki, ustawienia albo daty."],
  };
  if (
    !isObj(d) ||
    (d["tasks"] !== undefined && !validTasks(d["tasks"])) ||
    (d["videoNotes"] !== undefined && !validVideoNotes(d["videoNotes"])) ||
    (d["planDone"] !== undefined &&
      (!isObj(d["planDone"]) || Object.values(d["planDone"]).some((x) => x !== true))) ||
    (d["paper"] !== undefined && !validPaper(d["paper"])) ||
    (d["focus"] !== undefined && !validFocus(d["focus"])) ||
    !isObj(d["settings"]) ||
    (d["settings"]["grade"] !== undefined &&
      (typeof d["settings"]["grade"] !== "number" ||
        ![1, 2, 3, 4].includes(d["settings"]["grade"]))) ||
    (d["settings"]["studyMode"] !== undefined &&
      d["settings"]["studyMode"] !== "book" &&
      d["settings"]["studyMode"] !== "biopola" &&
      d["settings"]["studyMode"] !== "biolca") ||
    (d["settings"]["blockOrder"] !== undefined && !validOrder(d["settings"]["blockOrder"])) ||
    (d["settings"]["hiddenHome"] !== undefined && !validHiddenHome(d["settings"]["hiddenHome"])) ||
    !date(d["settings"]["examDate"]) ||
    typeof d["settings"]["name"] !== "string" ||
    !isObj(d["progress"]) ||
    Object.values(d["progress"]).some(
      (x) => isObj(x) && x["memory"] !== undefined && !validMemory(x["memory"]),
    ) ||
    !Array.isArray(d["studyDays"]) ||
    !d["studyDays"].every(date) ||
    !Array.isArray(d["recent"]) ||
    !d["recent"].every((x) => typeof x === "string")
  )
    return invalid;
  for (const flags of [d["completed"], d["masteredReqs"]])
    if (!isObj(flags) || Object.values(flags).some((x) => x !== true)) return invalid;
  const result = readData(d);
  if (!result.ok) return result;
  if (Object.keys(result.data.progress).length !== Object.keys(d["progress"]).length)
    return invalid;
  for (const p of Object.values(result.data.progress)) {
    if (
      !date(p.due) ||
      !date(p.lastAt) ||
      !Number.isSafeInteger(p.stage) ||
      p.stage < 0 ||
      p.stage >= INTERVALS.length ||
      !Number.isSafeInteger(p.attempts) ||
      !Number.isSafeInteger(p.correct) ||
      p.attempts < 1 ||
      p.correct < 0 ||
      p.correct > p.attempts ||
      ((p.points !== undefined || p.maxPoints !== undefined) &&
        (!Number.isSafeInteger(p.points) ||
          !Number.isSafeInteger(p.maxPoints) ||
          p.points! < 0 ||
          p.maxPoints! < 1 ||
          p.points! > p.maxPoints!))
    )
      return invalid;
  }
  return result;
}
