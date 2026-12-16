import { memo } from "react";
import type { Focus } from "@/lib/focus";

function stage(progress: number, start: number, span: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / span));
  return t * t * (3 - 2 * t);
}

const branches = [
  [-28, -42, 17],
  [27, -47, 19],
  [-14, -58, 23],
  [10, -65, 22],
  [-32, -60, 14],
  [30, -66, 15],
  [-14, -79, 19],
  [12, -85, 16],
  [0, -92, 14],
] as const;
function Tree({ plant, growth = 1 }: { plant: number; growth?: number }) {
  const pink = plant === 2;
  const colors = pink
    ? ["#ad5266", "#da737d", "#f69b9c", "#ffc1aa", "#ffe1c9"]
    : ["#225b44", "#387952", "#61a05b", "#94c963", "#d5e889"];
  const height = 0.18 + 0.82 * stage(growth, 0, 0.84);
  const starter = 1 - stage(growth, 0.24, 0.31);
  return (
    <g>
      <ellipse cy={1} rx={10 + growth * 20} ry={3.5} fill="#16392f" opacity=".27" />
      <g className="growing" style={{ transform: `scale(${0.36 + 0.64 * growth},${height})` }}>
        <path d="M-7 1 Q-2 -4 -3 -20 L-1 -88 L2 -57 L3 -18 Q3 -3 8 1Z" fill="#604333" />
        <path d="M-4 0 Q0 -11 -1 -43 L1 -23 L1 0Z" fill="#aa7149" />
      </g>
      <g
        className="growing"
        style={{ transform: `translateY(${-78 * height}px) scale(${starter})` }}
      >
        <path d="M0 0 Q-16 4 -19 -12 Q-1 -13 0 0" fill="#44884c" />
        <path d="M0 0 Q-1 -16 17 -18 Q17 -2 0 0" fill="#8abe53" />
      </g>
      {plant === 1
        ? Array.from({ length: 6 }, (_, i) => {
            const s = stage(growth, 0.1 + i * 0.086, 0.45);
            return (
              <g
                key={i}
                className="growing"
                style={{
                  transform: `translateY(${(-19 - i * 12) * height}px) scale(${s * (1 - i * 0.11)})`,
                }}
              >
                <path
                  d="M0 -54Q-12 -21 -40 0L-25 -3L-32 4L-15 1L-19 6L0 3L22 7L16 1L37 4L31 -2L43 0Q15 -20 0 -54"
                  fill={["#174a3a", "#1b5844", "#22674b", "#2c7952", "#438f62", "#62af6f"][i]}
                />
                <path
                  d="M0 -54Q-13 -21 -40 0L-14 -14L-19 -5L-2 -16L7 -9Z"
                  fill="#cfe785"
                  opacity=".4"
                />
              </g>
            );
          })
        : branches.map(([x, y, r], i) => {
            const s = stage(growth, 0.05 + i * 0.055, 0.36);
            const canopy = stage(growth, 0.14 + i * 0.055, 0.39);
            return (
              <g
                key={i}
                className="growing"
                style={{ transform: `translateY(${(y + 22) * height}px) scale(${s})` }}
              >
                <path
                  d={`M0 0 Q${x * 0.65} -6 ${x} -23`}
                  stroke="#644934"
                  strokeWidth="2.6"
                  fill="none"
                />
                <g
                  className="growing"
                  style={{ transform: `translate(${x}px,-22px) scale(${canopy})` }}
                >
                  <circle r={r} fill={colors[i % 2]} />
                  <circle cx={-r * 0.29} cy={-r * 0.22} r={r * 0.84} fill={colors[1 + (i % 2)]} />
                  <circle cx={r * 0.32} cy={-r * 0.48} r={r * 0.65} fill={colors[2 + (i % 2)]} />
                  {Array.from({ length: 9 }, (_, j) => (
                    <g
                      key={j}
                      className="growing"
                      style={{
                        transform: `translate(${Math.cos(j * 2.4 + i) * r * 0.31 * Math.sqrt(j)}px,${Math.sin(j * 2.4 + i) * r * 0.3 * Math.sqrt(j) - 4}px) rotate(${j * 71}deg) scale(${stage(growth, 0.23 + i * 0.046 + j * 0.026, 0.16)})`,
                      }}
                    >
                      {pink ? (
                        <path
                          d="M0 0C-8 -3 -3 -7 0 -3C4 -8 7 -3 3 0C7 6 0 6 0 2C-6 6 -6 -1 0 0"
                          fill={colors[3 + (j % 2)]}
                        />
                      ) : (
                        <path d="M-4 0Q0 -5 5 -1Q3 4 -4 0" fill={colors[2 + (j % 3)]} />
                      )}
                    </g>
                  ))}
                </g>
              </g>
            );
          })}
    </g>
  );
}
const Scene = memo(function Scene() {
  return (
    <>
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--zen-sky)" />
          <stop offset="1" stopColor="var(--zen-haze)" />
        </linearGradient>
        <linearGradient id="meadow" x2="0" y2="1">
          <stop stopColor="#9abc65" />
          <stop offset="1" stopColor="#4a8252" />
        </linearGradient>
      </defs>
      <rect width="360" height="174" fill="url(#sky)" />
      <g fill="#ffefb4">
        <circle cx="266" cy="50" r="44" opacity=".15" />
        <circle cx="266" cy="50" r="32" opacity=".23" />
        <circle cx="266" cy="50" r="21" />
      </g>
      <path
        className="drift"
        d="M7 47 Q12 38 24 40 C30 17 61 19 68 35 Q88 30 95 47Z M250 68 Q258 61 267 62 Q282 42 302 59 Q317 56 322 68Z"
        fill="white"
        opacity=".49"
      />
      <g fill="none" stroke="#325f55" strokeWidth="1.5" strokeLinecap="round" opacity=".7">
        <path d="M97 52q6 -1 9 4q2 -6 8 -7M113 38q4 -1 7 3q2 -5 7 -5" />
      </g>
      <path d="M0 79 Q36 55 95 91 T222 94 T360 73 V174H0Z" fill="#83ac97" />
      <path d="M0 105 Q68 78 134 107 T270 99 T360 87 V174H0Z" fill="#508873" />
      <path d="M0 110 Q40 92 128 121 T360 97V174H0Z" fill="#366e58" />
      <path d="M0 142Q162 91 360 141V174H0Z" fill="url(#meadow)" />
      <path d="M0 139Q85 132 174 158T360 134V174H0Z" fill="#34724f" />
      <path d="M0 160Q80 171 189 154T360 154V174H0Z" fill="#255d42" />
      {Array.from({ length: 46 }, (_, i) => (
        <g
          key={i}
          transform={`translate(${(i * 83) % 360} ${151 + Math.cos(i * 3.4) * 14}) scale(${0.45 + (i % 5) * 0.1})`}
        >
          <path d="M0 1Q-9 -1 -9 -7Q-2 -6 0 1Q3 -7 8 -6Q7 0 0 1" fill="#a2c87b" />
          <circle cy="-7" r="2.3" fill={i % 2 ? "#ffdb7d" : "#fff7dd"} />
        </g>
      ))}
      <rect width="360" height="174" fill="var(--zen-tint)" />
    </>
  );
});
export function Landscape({
  plant,
  progress,
  paused,
}: {
  plant: number;
  progress: number;
  paused: boolean;
}) {
  return (
    <svg viewBox="0 0 360 174" className={paused ? "landscape still" : "landscape"} aria-hidden>
      <Scene />
      <g transform="translate(180 135)">
        <g key={plant} className="tree-drag">
          <g className="tree-enter">
            <g className="tree-breeze">
              <Tree plant={plant} growth={progress} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
export const Grove = memo(function Grove({ garden }: { garden: Focus["garden"] }) {
  const last = garden.slice(-12);
  return (
    <svg viewBox="0 0 320 96" className="w-full" aria-hidden>
      <ellipse cx="160" cy="68" rx="157" ry="24" fill="#6ba66a" opacity=".42" />
      {last.map((s, i) => {
        const back = i < last.length - 6;
        const count = back ? last.length - 6 : Math.min(6, last.length);
        const col = back ? i : i - (last.length - count);
        return (
          <g
            key={i}
            transform={`translate(${160 + (col - (count - 1) / 2) * 49 + (back ? -9 : 0)} ${back ? 57 : 78}) scale(${back ? 0.42 : 0.57})`}
          >
            <Tree plant={s.plant} />
          </g>
        );
      })}
    </svg>
  );
});
