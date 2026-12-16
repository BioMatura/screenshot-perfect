import { useRef, useState, type PointerEvent } from "react";
import { plants } from "@/lib/focus";
import { pulse } from "@/lib/haptics";

function clamp(value: number) {
  return Math.max(0, Math.min(plants.length - 1, value));
}

export function PlantPicker({
  plant,
  onSelect,
}: {
  plant: number;
  onSelect: (index: number) => void;
}) {
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    width: number;
    dragging: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  const [preview, setPreview] = useState<number | null>(null);
  function reset() {
    gesture.current = null;
    setPreview(null);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      skipClick.current = true;
      if (Math.abs(dx) < 1.4 * Math.abs(dy)) return reset();
      g.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const position = clamp(plant + dx / g.width);
    e.currentTarget.style.setProperty("--position", String(position));
    setPreview(Math.round(position));
  }
  return (
    <div
      role="group"
      aria-label="Wybór drzewka"
      data-picker=""
      data-sliding={preview !== null ? "" : undefined}
      className="relative isolate grid grid-cols-3 rounded-2xl bg-background p-1 select-none"
      onPointerDown={(e) => {
        if (!e.isPrimary) {
          reset();
          return;
        }
        if (e.button !== 0) return;
        skipClick.current = false;
        gesture.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          width: (e.currentTarget.clientWidth - 8) / plants.length,
          dragging: false,
        };
      }}
      onPointerMove={move}
      onPointerCancel={reset}
      onPointerLeave={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) reset();
      }}
      onPointerUp={(e) => {
        const g = gesture.current;
        if (!g || g.id !== e.pointerId) return;
        if (g.dragging) {
          const dx = e.clientX - g.x;
          const steps =
            Math.abs(dx) < Math.min(32, g.width * 0.4)
              ? 0
              : Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / g.width));
          const next = clamp(plant + steps);
          if (next !== plant) {
            pulse(10);
            onSelect(next);
          }
        }
        reset();
      }}
      onClickCapture={(e) => {
        if (skipClick.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
          skipClick.current = false;
        }
      }}
    >
      <span
        aria-hidden
        className="plant-tab"
        style={{
          transform:
            preview === null
              ? "translateX(" + plant * 100 + "%)"
              : "translateX(calc(var(--position) * 100%))",
        }}
      />
      {plants.map((name, i) => (
        <button
          key={name}
          type="button"
          aria-pressed={i === plant}
          onClick={() => onSelect(i)}
          className={`min-h-10 rounded-xl text-sm ${(preview ?? plant) === i ? "text-primary font-semibold" : "font-medium"}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
