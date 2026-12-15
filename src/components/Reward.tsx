import { Trophy } from "lucide-react";
import type { CSSProperties } from "react";

export function Reward() {
  return (
    <div
      aria-hidden
      className="relative mx-auto grid size-24 place-items-center rounded-full bg-secondary text-primary"
    >
      {Array.from({ length: 16 }, (_, i) => (
        <i
          key={i}
          className="spark"
          style={
            {
              "--angle": i * 22.5 + "deg",
              "--reach": (i % 2 ? 78 : 100) + "px",
              animationDelay: (i % 3) * 45 + "ms",
            } as CSSProperties
          }
        />
      ))}
      <Trophy className="score-pop" size={44} strokeWidth={1.7} />
    </div>
  );
}
