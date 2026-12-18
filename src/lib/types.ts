// Format importu Biolca (schemaVersion 1) oraz typy stanu aplikacji.
export const SCHEMA_VERSION = 1;

export type Requirement = { id: string; text: string };

export type NoteSection = {
  heading: string;
  body?: string;
  definitions?: { term: string; definition: string }[];
  examples?: string[];
  keyPoints?: string[];
};

type Base = { id: string; requirementId?: string };

export type Flashcard = Base & { front: string; back: string };
export type QuizQuestion = Base & {
  question: string;
  type: "single" | "multiple";
  options: string[];
  correct: number[];
  explanation: string;
};
export type TrueFalseItem = Base & { statement: string; answer: boolean; explanation: string };
export type MatchingItem = Base & {
  title: string;
  pairs: { left: string; right: string }[];
  explanation?: string;
};
export type MemoryItem = Base & { title: string; pairs: { term: string; definition: string }[] };
export type OrderingItem = Base & { title: string; steps: string[]; explanation: string };
export type ExamTask = Base & {
  prompt: string;
  modelAnswer: string;
  maxPoints: number;
  criteria: string[];
  explanation: string;
};

export type Lesson = {
  id: string;
  moduleNumber: number | string;
  moduleTitle: string;
  topic: string;
  order: number;
  demo?: boolean;
  requirements: Requirement[];
  notes: NoteSection[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  trueFalse: TrueFalseItem[];
  matching: MatchingItem[];
  memory: MemoryItem[];
  ordering: OrderingItem[];
  examTasks: ExamTask[];
};

export type ImportFile = { schemaVersion: number; lessons: Lesson[] };

export const EXERCISE_TYPES = [
  "flashcards",
  "quiz",
  "trueFalse",
  "matching",
  "memory",
  "ordering",
  "examTasks",
] as const;
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

export const EXERCISE_LABELS: Record<ExerciseType, string> = {
  flashcards: "Fiszki",
  quiz: "Quiz",
  trueFalse: "Prawda czy fałsz",
  matching: "Dopasowywanie",
  memory: "Memory",
  ordering: "Ułóż kolejność",
  examTasks: "Zadania maturalne",
};

export type Entry =
  | { lesson: Lesson; type: "flashcards"; item: Flashcard }
  | { lesson: Lesson; type: "quiz"; item: QuizQuestion }
  | { lesson: Lesson; type: "trueFalse"; item: TrueFalseItem }
  | { lesson: Lesson; type: "matching"; item: MatchingItem }
  | { lesson: Lesson; type: "memory"; item: MemoryItem }
  | { lesson: Lesson; type: "ordering"; item: OrderingItem }
  | { lesson: Lesson; type: "examTasks"; item: ExamTask };

export type MemoryState = {
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  reviewed: string;
  interval: number;
};
export type ItemProgress = {
  memory?: MemoryState;
  attempts: number;
  correct: number;
  last: "ok" | "bad";
  stage: number;
  due: string;
  lastAt: string;
  points?: number;
  maxPoints?: number;
};

export type Paper = {
  flagged?: number[];
  reviewed?: number[];
  end: number;
  answers: string[];
  scores: number[];
  phase: "writing" | "grading" | "result";
  index: number;
};
export type AppData = {
  paper?: Paper;
  tasks?: StudyTask[];
  videoNotes?: Record<string, string>;
  planDone?: Record<string, true>;
  focus?: import("./focus").Focus;
  lessons: Lesson[];
  progress: Record<string, ItemProgress>;
  masteredReqs: Record<string, true>;
  completed: Record<string, true>;
  recent: string[];
  studyDays: string[];
  settings: {
    studyMode?: "biopola" | "biolca" | "book";
    grade?: number;
    blockOrder?: number[];
    name: string;
    examDate: string;
    welcomeHome?: boolean;
    hiddenHome?: import("./homeLayout").HomeItem[];
  };
};

export const DEFAULT_EXAM_DATE = "2027-05-10";

export function emptyData(): AppData {
  return {
    lessons: [],
    progress: {},
    masteredReqs: {},
    completed: {},
    recent: [],
    studyDays: [],
    settings: { name: "", examDate: DEFAULT_EXAM_DATE },
  };
}

export type StudyTask = { id: string; day: string; text: string; done: boolean };
