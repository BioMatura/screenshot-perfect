import { updateSettings, useAppData } from "@/lib/store";
export function GradeTabs({ onSelect }: { onSelect: () => void }) {
  const { data } = useAppData();
  return (
    <div role="group" aria-label="Część podręcznika" className="switcher grid-cols-4">
      {[1, 2, 3, 4].map((grade) => (
        <button
          key={grade}
          aria-pressed={(data.settings.grade ?? 1) === grade}
          onClick={() => {
            updateSettings({ grade });
            onSelect();
          }}
          className="text-xs sm:text-sm"
        >
          Część {grade}
        </button>
      ))}
    </div>
  );
}
