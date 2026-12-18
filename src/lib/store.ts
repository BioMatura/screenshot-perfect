// Jedyny magazyn danych aplikacji: stan w pamięci + zapis do localStorage (brak backendu).
import { useSyncExternalStore } from "react";
import { DEMO_FILE } from "./demo";
import {
  itemKey,
  mergeLessons,
  nextFlashcard,
  nextProgress,
  prune,
  todayStr,
  type ConflictMode,
} from "./logic";
import { emptyData, type AppData, type Lesson } from "./types";
import { readData } from "./validate";

const KEY = "biomatura:v1";

type Snapshot = { ready: boolean; data: AppData; saveError: boolean };

const SERVER: Snapshot = { ready: false, data: emptyData(), saveError: false };
let snap: Snapshot = SERVER;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  let saveError = false;
  let data: AppData = { ...emptyData(), lessons: DEMO_FILE.lessons };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      data.settings.welcomeHome = true;
      data.settings.hiddenHome = ["modules", "backup", "import", "planner", "completed"];
    } else {
      const res = readData(JSON.parse(raw) as unknown);
      if (res.ok) data = res.data;
      else {
        saveError = true;
        localStorage.setItem(`${KEY}:uszkodzone`, raw);
      }
    }
  } catch {
    saveError = true;
  }
  snap = { ready: true, data, saveError };
}

let today = todayStr();
let timer: number;
function refreshDate() {
  const date = todayStr();
  if (date === today) return;
  today = date;
  snap = { ...snap };
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  load();
  listeners.add(cb);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", refreshDate);
    timer = window.setInterval(refreshDate, 60000);
  }
  // Stan zmienił się między renderem a subskrypcją – React porówna migawki i odświeży widok.
  return () => {
    listeners.delete(cb);
    if (!listeners.size) {
      document.removeEventListener("visibilitychange", refreshDate);
      window.clearInterval(timer);
    }
  };
}

function setData(fn: (d: AppData) => AppData) {
  load();
  const data = fn(snap.data);
  let saveError = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    saveError = true;
  }
  snap = { ready: true, data, saveError };
  listeners.forEach((l) => l());
}

export function useAppData(): Snapshot {
  return useSyncExternalStore(
    subscribe,
    () => snap,
    () => SERVER,
  );
}

export function getData(): AppData {
  load();
  return snap.data;
}

export function recordResult(
  lessonId: string,
  id: string,
  ok: boolean,
  extra?: { points: number; maxPoints: number },
  flashcard = false,
) {
  const today = todayStr();
  const key = itemKey(lessonId, id);
  setData((d) => ({
    ...d,
    progress: {
      ...d.progress,
      [key]: flashcard
        ? nextFlashcard(d.progress[key], ok, today)
        : nextProgress(d.progress[key], ok, today, extra),
    },
    studyDays: d.studyDays.includes(today) ? d.studyDays : [...d.studyDays, today],
  }));
}

function toggleFlag(rec: Record<string, true>, key: string): Record<string, true> {
  const next = { ...rec };
  if (next[key]) delete next[key];
  else next[key] = true;
  return next;
}

export function toggleRequirement(lessonId: string, reqId: string) {
  setData((d) => ({ ...d, masteredReqs: toggleFlag(d.masteredReqs, itemKey(lessonId, reqId)) }));
}

export function toggleCompleted(lessonId: string) {
  setData((d) => ({ ...d, completed: toggleFlag(d.completed, lessonId) }));
}

export function touchLesson(lessonId: string) {
  setData((d) =>
    d.recent[0] === lessonId
      ? d
      : { ...d, recent: [lessonId, ...d.recent.filter((x) => x !== lessonId)].slice(0, 5) },
  );
}

export function importLessons(lessons: Lesson[], mode: ConflictMode) {
  setData((d) => prune({ ...d, lessons: mergeLessons(d.lessons, lessons, mode) }));
}

export function deleteLesson(lessonId: string) {
  setData((d) => prune({ ...d, lessons: d.lessons.filter((l) => l.id !== lessonId) }));
}

export function updateSettings(settings: Partial<AppData["settings"]>) {
  setData((d) => ({ ...d, settings: { ...d.settings, ...settings } }));
}

export function restoreBackup(data: AppData) {
  setData(() => prune(data));
}

export function backupJson(): string {
  return JSON.stringify(
    {
      kind: "biomatura-backup",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: getData(),
    },
    null,
    2,
  );
}

export function savePaper(paper: NonNullable<AppData["paper"]>) {
  setData((d) => ({ ...d, paper }));
}
export function saveFocus(focus: import("./focus").Focus) {
  setData((d) => ({ ...d, focus }));
}

export function togglePlan(id: string) {
  setData((d) => ({ ...d, planDone: toggleFlag(d.planDone ?? {}, id) }));
}

export function saveVideoNote(id: string, text: string) {
  setData((d) => {
    const videoNotes = { ...d.videoNotes };
    if (text.trim()) videoNotes[id] = text;
    else delete videoNotes[id];
    return { ...d, videoNotes };
  });
}

export function saveTasks(tasks: import("./types").StudyTask[]) {
  setData((data) => ({ ...data, tasks }));
}
