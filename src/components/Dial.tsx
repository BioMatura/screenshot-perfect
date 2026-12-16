import { useRef, type PointerEvent, type ReactNode } from "react";
import { angleAt, startMinutes, turnMinutes } from "@/lib/dial";
type Props = {
  value: number;
  onChange: (v: number) => void;
  onCommit?: (v: number) => void;
  color?: boolean;
  children?: ReactNode;
};

export function Dial({ value, onChange, onCommit, color = false, children }: Props) {
  const start = useRef(value);
  const latest = useRef(value);
  const min = color ? 0 : 1,
    max = color ? 359 : 120;
  const angle = color ? value : (value % 60) * 6;
  const drag = useRef<{ last: number; total: number; origin: number; travel: number } | null>(null);
  function move(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2,
      y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.19) {
      if (drag.current) drag.current.last = NaN;
      return;
    }
    const deg = angleAt(x, y);
    let next = Math.round(deg) % 360;
    if (!color) {
      const d = drag.current;
      if (!d) {
        const total = startMinutes(start.current, deg);
        drag.current = { last: deg, total, origin: total, travel: 0 };
      } else {
        if (Number.isFinite(d.last)) {
          d.total = turnMinutes(d.total, d.last, deg);
          d.travel = Math.max(d.travel, Math.abs(d.total - d.origin));
        }
        d.last = deg;
      }
      next = Math.max(1, Math.round(drag.current!.total));
    }
    if (next !== latest.current) {
      latest.current = next;
      onChange(next);
    }
  }
  return (
    <div
      role="slider"
      aria-label={color ? "Odcień motywu" : "Czas skupienia w minutach"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={color ? value + "°" : value + " min"}
      aria-description={
        color ? undefined : "Jeden obrót to 60 minut. Obróć dwa razy, aby ustawić 120 minut."
      }
      tabIndex={0}
      className={color ? "dial hue-wheel" : "dial minute-dial"}
      onKeyDown={(e) => {
        const keys: Record<string, number> = {
          ArrowLeft: value - 1,
          ArrowDown: value - 1,
          ArrowUp: value + 1,
          ArrowRight: value + 1,
          Home: min,
          End: max,
          PageUp: value + (color ? 15 : 5),
          PageDown: value - (color ? 15 : 5),
        };
        const next = keys[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const v = Math.max(min, Math.min(max, next));
        onChange(v);
        onCommit?.(v);
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        drag.current = null;
        start.current = latest.current = value;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.isPrimary && e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
      onPointerUp={(e) => {
        if (!e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const d = drag.current;
        // A tap on twelve selects the end of the lap. Turning from twelve starts it.
        if (
          d &&
          d.travel < 0.5 &&
          d.origin % 60 === 0 &&
          start.current !== 1 &&
          start.current !== d.origin
        ) {
          latest.current = start.current > 60 ? 120 : 60;
          onChange(latest.current);
        }
        onCommit?.(latest.current);
      }}
      onPointerCancel={(e) => {
        if (e.isPrimary) onChange(start.current);
      }}
    >
      {color ? (
        children
      ) : (
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="75" fill="var(--card)" />
          <g transform="rotate(-90 80 80)" fill="none" strokeLinecap="round">
            <circle cx="80" cy="80" r="68" stroke="var(--border)" strokeWidth="6" />
            <circle
              cx="80"
              cy="80"
              r="68"
              stroke="var(--primary)"
              strokeWidth="6"
              pathLength="60"
              strokeDasharray={Math.min(60, value) + " 60"}
            />
            {value > 60 && (
              <circle
                cx="80"
                cy="80"
                r="60"
                stroke="var(--primary)"
                strokeWidth="5"
                pathLength="60"
                strokeDasharray={value - 60 + " 60"}
              />
            )}
          </g>
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1={80}
              x2={80}
              y1={25}
              y2={i % 5 === 0 ? 31 : 28}
              stroke="var(--muted-foreground)"
              strokeWidth={i % 5 === 0 ? 1.8 : 0.8}
              transform={`rotate(${i * 6} 80 80)`}
            />
          ))}
          <g fill="var(--muted-foreground)" textAnchor="middle" fontSize="11" fontWeight="600">
            <text x="80" y="44">
              60
            </text>
            <text x="121" y="84">
              15
            </text>
            <text x="80" y="124">
              30
            </text>
            <text x="39" y="84">
              45
            </text>
          </g>
          <g fill="currentColor" textAnchor="middle" fontWeight="600">
            <text x="80" y="84" fontSize={value >= 100 ? 29 : 34} letterSpacing="-1">
              {value}
            </text>
            <text x="80" y="101" fontSize="13" fill="var(--primary)">
              min
            </text>
          </g>
        </svg>
      )}
      <span className="dial-arm" style={{ transform: "rotate(" + angle + "deg)" }}>
        <span style={color ? undefined : { top: value > 60 ? "12.5%" : "7.5%" }} />
      </span>
    </div>
  );
}
