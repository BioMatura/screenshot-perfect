import { updateSettings, useAppData } from "@/lib/store";
export function GradeTabs({ onSelect }: { onSelect: () => void }) {
  const { data } = useAppData();
  return (
    <div
      role="group"
      aria-label="Część podręcznika"
      className="grid grid-cols-4 rounded-2xl bg-secondary p-1 gap-1"
    >
      {[1, 2, 3, 4].map((grade) => (
        <button
          key={grade}
          aria-pressed={(data.settings.grade ?? 1) === grade}
          onClick={() => {
            updateSettings({ grade });
            onSelect();
          }}
          className="min-h-11 rounded-xl whitespace-nowrap max-[380px]:text-xs text-sm font-semibold text-muted-foreground aria-pressed:text-primary aria-pressed:bg-card aria-pressed:shadow-sm"
        >
          Część {grade}
        </button>
      ))}
    </div>
  );
}
