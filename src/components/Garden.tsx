import type { Focus } from "@/lib/focus";

function Tree({ plant, growth = 1 }: { plant: number; growth?: number }) {
  const pink = plant === 2;
  const leaves = pink ? ["#c25676", "#f08da3", "#ffd0cc"] : ["#226750", "#43935e", "#9bcc69"];
  return (
    <g>
      <ellipse cy={1} rx={23} ry={4} fill="#174438" opacity=".22" />
      <g style={{ transform: "scale(" + growth + ")", transition: "transform 1s linear" }}>
        {plant === 1 ? (
          <g>
            <path d="M-4 0L0 -80L4 0" fill="#795135" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(0 ${-12 - i * 17}) scale(${1 - i * 0.14})`}>
                <path
                  d="M-39 0 Q-12 -21 0 -57 Q14 -20 39 0 Q0 11 -39 0"
                  fill={["#145644", "#227261", "#358e71", "#66b582"][i]}
                />
                <path d="M-39 0 Q-12 -21 0 -57 L0 -5 L-12 -10Z" fill="#bce9a0" opacity=".44" />
              </g>
            ))}
          </g>
        ) : (
          <>
            {[
              [0, -54, 36],
              [-23, -43, 20],
              [24, -48, 19],
              [-21, -62, 19],
              [15, -70, 20],
              [-5, -79, 19],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={leaves[i < 3 ? 0 : i < 5 ? 1 : 2]} />
            ))}
            <path
              d="M-5 0Q-1 -24 -4 -32L-23 -52L-3 -38L0 -76L3 -47L22 -64L3 -40Q1 -20 5 0Z"
              fill="#66452d"
            />
            <path d="M0 -21 Q17 -31 26 -45 Q14 -32 0 -27" fill="#66452d" />
            {Array.from({ length: 24 }, (_, i) => (
              <ellipse
                key={i}
                cx={Math.sin(i * 2.4) * Math.sqrt(i) * 7}
                cy={-60 + Math.cos(i * 2.4) * Math.sqrt(i) * 6}
                rx={pink ? 2.3 : 3.3}
                ry={pink ? 2.3 : 1.55}
                fill={i % 3 ? leaves[2] : "#fff2c2"}
                opacity=".8"
              />
            ))}
          </>
        )}
      </g>
    </g>
  );
}
export function Landscape({ plant, progress }: { plant: number; progress: number }) {
  return (
    <svg viewBox="0 0 320 154" className="w-full max-w-[330px] mx-auto" aria-hidden>
      <circle cx="221" cy="50" r="28" fill="#f3c779" />
      <g fill="currentColor" opacity=".13">
        <path d="M17 76 Q40 52 60 60 Q100 23 140 74 T300 67 L300 112 H17Z" />
        <path d="M0 94Q59 66 138 89T320 72V120H0Z" />
      </g>
      <path d="M0 111Q35 89 120 102 T320 95V154H0Z" fill="#629868" />
      <path d="M0 125Q123 89 320 127V154H0Z" fill="#93b96b" />
      <path d="M0 127Q80 114 155 140T320 124V155H0Z" fill="#508658" />
      <g transform="translate(160 121)">
        <Tree plant={plant} growth={0.32 + 0.68 * progress} />
      </g>
      {[
        [32, 133],
        [51, 119],
        [84, 141],
        [116, 126],
        [208, 132],
        [230, 144],
        [263, 120],
        [289, 138],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M0 1 Q-9 -1 -9 -7Q-2 -6 0 1 Q3 -7 8 -6 Q7 0 0 1" fill="#275f46" />
          <circle cy="-7" r="2.6" fill={i % 2 ? "#ffdb7d" : "#fff7dd"} />
        </g>
      ))}
    </svg>
  );
}
export function Grove({ garden }: { garden: Focus["garden"] }) {
  return (
    <svg viewBox="0 0 320 92" className="w-full" aria-hidden>
      <ellipse cx="160" cy="67" rx="157" ry="24" fill="#6ba66a" opacity=".42" />
      {garden.slice(-12).map((s, i) => (
        <g
          key={i}
          transform={`translate(${26 + (i % 6) * 50 + (i >= 6 ? 14 : 0)} ${i >= 6 ? 78 : 60}) scale(${i >= 6 ? 0.53 : 0.42})`}
        >
          <Tree plant={s.plant} />
        </g>
      ))}
    </svg>
  );
}
