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
// A single drawing per cluster, shared by every stage of growth.
const Foliage = memo(function Foliage({ pink, variant }: { pink: boolean; variant: number }) {
  const shade = pink ? ["#ac5066", "#ce657b"] : ["#205943", "#32734d"];
  const mid = pink ? ["#e87f92", "#ee91a0"] : ["#418757", "#579855"];
  const light = pink ? ["#ffacb0", "#ffc5bd"] : ["#77b456", "#91c761"];
  return (
    <>
      <path
        d="M-17 1Q-22-9-13-12Q-10-21 1-17Q11-21 15-12Q23-9 17 2Q21 11 10 13Q5 21-4 16Q-15 19-16 9Q-22 6-17 1"
        fill={shade[variant]}
      />
      <path
        d="M-17-2Q-22-10-12-13Q-8-21 1-17Q12-22 15-11Q22-6 15 0Q15 6 8 6Q5 13-3 8Q-12 11-13 4Q-19 4-17-2"
        fill={mid[variant]}
      />
      <path
        d="M-15-9Q-14-14-9-14Q-6-21 2-17Q12-21 14-12Q19-9 14-6Q11-4 8-7Q5-1 0-5Q-4 0-8-6Q-15-3-15-9"
        fill={light[variant]}
      />
      <path
        fill={pink ? "#ffebd4" : "#d4e988"}
        d={
          pink
            ? "M-9-9q-6-2-2-5q3-4 4 2q6-1 2 3q-2 5-4 0M5-13q-4-3 0-4q3-2 3 2q5 1 0 3q-2 4-3-1M2 1q-5-2-2-4q3-3 4 1q5 1 0 3q-2 4-2 0M11 5q-3-3 1-3q4 2-1 3M-12 4q-5-3 1-4q4 2-1 4"
            : "M-12-8q0-6 6-5q-1 5-6 5M-4-10q-3-5-7-5q2 5 7 5M1-13q3-6 8-3q-2 4-8 3M8-7q0-4 5-4q0 4-5 4M-5 1q2-5 7-4q-2 4-7 4M-10 5q-4 0-5-4q4 0 5 4"
        }
      />
    </>
  );
});
const needles = ["#174c40", "#195944", "#20674c", "#257451", "#31845b", "#429560", "#57a864"];

// Each whorl opens at the stem first. Older branches broaden and bend down
// while the leading shoot keeps gaining height.
function Spruce({ growth, height, leader }: { growth: number; height: number; leader: number }) {
  const tip = 0.46 + 0.54 * stage(growth, 0, 1);
  return (
    <>
      {needles.map((color, i) => {
        const start = 0.015 + i * 0.103;
        const open = stage(growth, start, 0.23);
        const settle = stage(growth, start + 0.06, 0.3);
        const width = height * (1 - 0.115 * i) * (0.63 * open + 0.37 * settle);
        const depth = height * (1 - 0.075 * i) * (0.32 * open + 0.68 * settle);
        return (
          <g
            key={color}
            className="growing"
            style={{
              transform: `translateY(${-(37 + i * 10) * height}px) scale(${i % 2 ? -width : width},${depth})`,
            }}
          >
            <path
              fill={color}
              d="M0 -12Q-6 -1 -17 3L-13 4Q-25 12 -35 11L-30 14Q-38 19 -45 17Q-40 24 -26 20L-30 24Q-17 24 -10 19L-13 23Q-6 22 0 18Q9 25 19 23L15 19Q28 25 37 22L33 19Q41 21 45 16Q35 18 27 11L32 11Q18 7 11 1L15 2Q5 -4 0 -12Z"
            />
            <path
              fill="#092f31"
              opacity=".32"
              d="M0 -4Q9 10 24 13L20 14Q31 20 41 18L33 19L37 22Q28 25 15 19L19 23Q9 25 0 18L-6 20Q1 13 0 -4Z"
            />
            <path
              fill="#b9e583"
              opacity=".55"
              d="M0 -10Q-8 3 -23 9L-17 9L-33 16Q-19 15 -9 8L-13 14Q-4 10 0 3L7 9Z"
            />
          </g>
        );
      })}
      <g className="growing" style={{ transform: `translateY(${-leader}px) scale(${tip})` }}>
        <path
          fill="#438e56"
          d="M0 -17Q-2 -6 -9 0L-5 -1L-14 8Q-6 7 0 4Q6 8 13 7L5 -1L8 0Q2 -6 0 -17Z"
        />
        <path fill="#a0d96d" d="M0 -17Q-2 -6 -9 0L-3 -3L-6 3L0 -1Z" />
      </g>
    </>
  );
}
function Tree({ plant, growth = 1 }: { plant: number; growth?: number }) {
  const pink = plant === 2;
  const height = 0.13 + 0.47 * Math.sqrt(growth) + 0.4 * stage(growth, 0.05, 0.94);
  const leader = (44 + growth * 54) * height;
  const starter = 1 - stage(growth, 0.18, 0.27);
  return (
    <g>
      <ellipse cy={1} rx={10 + growth * 20} ry={3.5} fill="#16392f" opacity=".27" />
      <g
        className="growing"
        style={{
          transform: `scale(${0.36 + 0.64 * growth},${plant === 1 ? leader / 88 : height})`,
        }}
      >
        <path d="M-7 1 Q-2 -4 -3 -20 L-1 -88 L2 -57 L3 -18 Q3 -3 8 1Z" fill="#604333" />
        <path d="M-4 0 Q0 -11 -1 -43 L1 -23 L1 0Z" fill="#aa7149" />
      </g>
      {plant !== 1 && (
        <g
          className="growing"
          style={{
            transform: `translateY(${-83 * height}px) scale(${starter * (0.65 + 0.35 * stage(growth, 0, 0.14))})`,
          }}
        >
          <path d="M0 0 Q-16 4 -19 -12 Q-1 -13 0 0" fill="#44884c" />
          <path d="M0 0 Q-1 -16 17 -18 Q17 -2 0 0" fill="#8abe53" />
        </g>
      )}
      {plant === 1 ? (
        <Spruce growth={growth} height={height} leader={leader} />
      ) : (
        branches.map(([x, y, r], i) => {
          const s = stage(growth, 0.025 + i * 0.067, 0.37);
          const canopy = stage(growth, 0.085 + i * 0.064, 0.403);
          return (
            <g
              key={i}
              className="growing"
              style={{ transform: `translateY(${(y + 22) * height}px) scale(${s})` }}
            >
              <path d={`M0 2Q${x * 0.68} -4 ${x} -23 Q${x * 0.6} -9 0 -2Z`} fill="#624632" />
              <path
                d={`M${x * 0.56} -10 q${x * -0.1} -5 ${x * 0.02} -12`}
                fill="none"
                stroke="#624632"
                strokeWidth="1.25"
              />
              <g
                className="growing"
                style={{
                  transform: `translate(${x}px,-22px) scale(${(canopy * r) / 18}) rotate(${(1 - canopy) * (i % 2 ? 18 : -18)}deg)`,
                }}
              >
                <Foliage pink={pink} variant={i % 2} />
              </g>
            </g>
          );
        })
      )}
    </g>
  );
}
// Two fixed, seamless 180-unit tiles. Only the paths move during playback.
function showers(count: number, length: number, seed: number) {
  let d = "";
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * 420) - 30;
    const y = Math.floor(random() * 180);
    const h = Math.round(length * (0.55 + random() * 0.9));
    const dx = -(h * 24) / 180;
    for (let row = y + h > 180 ? -2 : -1; row <= 0; row++) {
      d += `M${x - 24 * row} ${y + 180 * row}l${dx.toFixed(2)} ${h}`;
    }
  }
  return d;
}
const drizzle = showers(9, 5, 124),
  fineRain = showers(57, 6, 421),
  nearRain = showers(28, 12, 571);
const flowers = Array.from({ length: 46 }, (_, i) => (
  <g
    key={i}
    transform={`translate(${(i * 83) % 360} ${151 + Math.cos(i * 3.4) * 14}) scale(${0.45 + (i % 5) * 0.1})`}
  >
    <path d="M0 1Q-9 -1 -9 -7Q-2 -6 0 1Q3 -7 8 -6Q7 0 0 1" fill="#a2c87b" />
    <circle cy="-7" r="2.3" fill={i % 2 ? "#ffdb7d" : "#fff7dd"} />
  </g>
));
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
        <radialGradient id="skyGlow">
          <stop stopColor="#fff8d5" stopOpacity=".72" />
          <stop offset="1" stopColor="#fff3ba" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cloudBank" x2="0" y2="1">
          <stop stopColor="#48647b" stopOpacity="0" />
          <stop offset=".54" stopColor="#526d83" stopOpacity=".56" />
          <stop offset="1" stopColor="#819aaa" stopOpacity=".06" />
        </linearGradient>
        <linearGradient id="rainMist" x2="0" y2="1">
          <stop stopColor="var(--zen-haze)" stopOpacity=".54" />
          <stop offset=".55" stopColor="#456779" stopOpacity=".32" />
          <stop offset="1" stopColor="#163e51" stopOpacity=".42" />
        </linearGradient>
      </defs>
      <rect width="360" height="174" fill="url(#sky)" />
      <g className="wet-weather" fill="url(#cloudBank)">
        <path d="M0 0H360V51Q332 61 291 54T229 58Q201 70 161 59T96 55Q63 70 0 57Z" />
        <path d="M0 1H360V37Q330 47 316 39Q291 48 256 38T192 41Q172 47 150 40Q122 51 84 41Q32 58 0 43Z" />
        <path
          opacity=".6"
          d="M0 23Q29 19 52 33T121 39Q170 49 184 70Q145 61 119 67T59 68Q22 75 0 71Z"
        />
      </g>
      <g className="fair-weather">
        <g fill="#ffefb4" className="daylight">
          <circle cx="266" cy="50" r="65" fill="url(#skyGlow)" />
          <circle cx="266" cy="50" r="21" />
        </g>
        <g className="moonlight" fill="#fff3c9">
          <circle cx="266" cy="50" r="49" fill="url(#skyGlow)" opacity=".42" />
          <path d="M272 31A20 20 0 1 0 285 59A19 19 0 0 1 272 31" />
          <path d="M55 15v6m-3-3h6M135 38v4m-2-2h4M311 21v5m-2.5-2.5h5" stroke="#fff3c9" />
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
      </g>
      <path d="M0 79 Q36 55 95 91 T222 94 T360 73 V174H0Z" fill="#83ac97" />
      <path d="M0 105 Q68 78 134 107 T270 99 T360 87 V174H0Z" fill="#508873" />
      <path d="M0 110 Q40 92 128 121 T360 97V174H0Z" fill="#366e58" />
      <path d="M0 142Q162 91 360 141V174H0Z" fill="url(#meadow)" />
      <path d="M0 139Q85 132 174 158T360 134V174H0Z" fill="#34724f" />
      <path d="M0 160Q80 171 189 154T360 154V174H0Z" fill="#255d42" />
      {flowers.slice(0, 20)}
      <g className="fair-weather">{flowers.slice(20)}</g>
      <rect width="360" height="174" fill="var(--zen-tint)" />
      <g className="wet-weather">
        <path d="M0 79 Q36 55 95 91 T222 94 T360 73 V174H0Z" fill="url(#rainMist)" />
        <g className="shower distant" stroke="#d7f0ff" opacity=".46" strokeWidth=".72">
          <path className="wet-weather drizzle" d={drizzle} />
          <path className="wet-weather steady-rain" d={fineRain} />
        </g>
      </g>
    </>
  );
});
export const Landscape = memo(function Landscape({
  preview,
  plant,
  progress,
  paused,
}: {
  plant: number;
  progress: number;
  paused: boolean;
  preview: boolean;
}) {
  return (
    <svg viewBox="0 0 360 174" className={paused ? "landscape still" : "landscape"} aria-hidden>
      <Scene />
      <g transform="translate(180 135)">
        <g key={plant} className="tree-drag">
          <g className="tree-enter">
            <g className="tree-breeze">
              <Tree key={preview ? "preview" : "session"} plant={plant} growth={progress} />
            </g>
          </g>
        </g>
      </g>
      <g className="wet-weather rainfall" stroke="#e1f6ff" fill="none" strokeLinecap="round">
        <path className="shower" d={nearRain} strokeWidth=".94" opacity=".52" />
      </g>
      <g className="wet-weather puddles" stroke="#e1f6ff" fill="none">
        <path
          fill="#b7d9e3"
          stroke="none"
          opacity=".22"
          d="M47 151q8-5 25-4t27 3q-25 5-52 1M218 157q19-7 44-3t13 4q-28 3-57-1"
        />
        <ellipse className="ripples" cx="70" cy="150" rx="11" ry="1.9" />
        <ellipse className="ripples late" cx="252" cy="156" rx="14" ry="2.3" />
      </g>
    </svg>
  );
});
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
