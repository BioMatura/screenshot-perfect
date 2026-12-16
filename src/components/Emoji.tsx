import type { ExerciseType } from "@/lib/types";

const exerciseSymbols: Record<ExerciseType, string> = {
  flashcards: "🗂️",
  quiz: "💡",
  trueFalse: "⚖️",
  matching: "🧩",
  memory: "🧠",
  ordering: "🔢",
  examTasks: "📝",
};

export function Emoji({ children }: { children: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 text-[1em] font-normal leading-none tracking-normal"
    >
      {children}
    </span>
  );
}

export function ExerciseEmoji({ type }: { type: ExerciseType }) {
  return <Emoji>{exerciseSymbols[type]}</Emoji>;
}
