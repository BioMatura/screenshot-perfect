import { useRef, type PointerEvent, type ReactNode } from "react";
import { angleAt, minutesAt } from "@/lib/dial";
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
  const angle = color ? value : value * 2.5 - 150;
  function move(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2,
      y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < box.width * 0.19) return;
    const deg = angleAt(x, y);
    const next = color ? Math.round(deg) % 360 : minutesAt(deg);
    if (!color && y > 0 && Math.abs(deg - 180) < 30 && Math.abs(next - latest.current) > 90) return;
    latest.current = next;
    onChange(next);
  }
  return (
    <div
      role="slider"
      aria-label={color ? "Odcień motywu" : "Czas skupienia w minutach"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={color ? value + "°" : value + " min"}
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
        start.current = latest.current = value;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
      onPointerUp={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) onCommit?.(latest.current);
      }}
      onPointerCancel={(e) => {
        if (e.isPrimary) onChange(start.current);
      }}
    >
      {color ? (
        children
      ) : (
        <svg viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="73" fill="var(--card)" opacity=".87" />
          <g transform="rotate(120 80 80)" fill="none" strokeLinecap="round" strokeWidth="8">
            <circle
              cx="80"
              cy="80"
              r="66"
              stroke="var(--border)"
              pathLength="360"
              strokeDasharray="300 360"
            />
            <circle
              cx="80"
              cy="80"
              r="66"
              stroke="var(--primary)"
              pathLength="360"
              strokeDasharray={value * 2.5 + " 360"}
            />
          </g>
          {Array.from({ length: 25 }, (_, i) => (
            <line
              key={i}
              x1={80}
              x2={80}
              y1={23}
              y2={i % 6 === 0 ? 30 : 26}
              stroke="var(--muted-foreground)"
              strokeWidth={i % 6 === 0 ? 2 : 1}
              transform={`rotate(${i * 12.5 - 150} 80 80)`}
            />
          ))}
          <g fill="currentColor" textAnchor="middle" fontWeight="600">
            <text x="80" y="89" fontSize="39" letterSpacing="-2">
              {value}
            </text>
            <text x="80" y="106" fontSize="14">
              min
            </text>
            <text x="80" y="139" fontSize="10" fill="var(--primary)">
              Obróć
            </text>
          </g>
        </svg>
      )}
      <span className="dial-arm" style={{ transform: "rotate(" + angle + "deg)" }}>
        <span />
      </span>
    </div>
  );
}
