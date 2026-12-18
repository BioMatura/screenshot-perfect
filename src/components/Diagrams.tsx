import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Card, Button } from "./ui-kit";

const charts: [string, string[][]][] = [
  [
    "Mitoza",
    [
      [
        "Profaza",
        "Chromatyna kondensuje. Każdy z widocznych chromosomów składa się z dwóch chromatyd siostrzanych.",
      ],
      [
        "Metafaza",
        "Chromosomy ustawiają się w płaszczyźnie równikowej. Mikrotubule z przeciwnych biegunów łączą się z kinetochorami chromatyd.",
      ],
      [
        "Anafaza",
        "Chromatydy siostrzane rozdzielają się. Jako chromosomy potomne wędrują ku przeciwnym biegunom.",
      ],
      [
        "Telofaza",
        "Wokół obu zestawów chromosomów odtwarzają się otoczki jądrowe. Chromosomy ulegają dekondensacji. Cytokineza dzieli cytoplazmę.",
      ],
    ],
  ],
  [
    "Ekspresja genu",
    [
      ["DNA", "W jądrze komórki eukariotycznej jedna nić DNA stanowi matrycę do syntezy RNA."],
      [
        "pre-mRNA",
        "Podczas transkrypcji polimeraza RNA syntetyzuje komplementarny transkrypt w kierunku 5′ → 3′.",
      ],
      [
        "mRNA",
        "Podczas obróbki wycinane są introny, a eksony łączone. Dojrzałe mRNA przechodzi do cytoplazmy.",
      ],
      [
        "Polipeptyd",
        "Rybosom odczytuje kodony mRNA. tRNA dostarczają aminokwasy, między którymi powstają wiązania peptydowe.",
      ],
    ],
  ],
  [
    "Cykl Krebsa",
    [
      [
        "Cytrynian",
        "Do szczawiooctanu (4C) dołącza grupa acetylowa (2C) z acetylo-CoA. Powstaje cytrynian (6C).",
      ],
      ["Izocytrynian", "Cytrynian ulega izomeryzacji. Liczba atomów węgla pozostaje taka sama."],
      [
        "α-ketoglutaran",
        "Dekarboksylacja oksydacyjna izocytrynianu daje związek pięciowęglowy, CO₂ i NADH.",
      ],
      [
        "Bursztynylo-CoA",
        "Kolejna dekarboksylacja oksydacyjna prowadzi do powstania związku czterowęglowego, CO₂ i NADH.",
      ],
      [
        "Bursztynian",
        "Energia przemiany umożliwia fosforylację substratową i powstanie GTP lub ATP.",
      ],
      ["Fumaran", "Bursztynian ulega utlenieniu, a FAD związany z enzymem ulega redukcji."],
      ["Jabłczan", "Do fumaranu przyłącza się woda."],
      [
        "Szczawiooctan",
        "Utlenienie jabłczanu odtwarza szczawiooctan i daje NADH. Możliwy jest kolejny obrót cyklu.",
      ],
    ],
  ],
];
function Drawing({ kind, i }: { kind: number; i: number }) {
  return (
    <svg
      viewBox="0 0 300 172"
      className="w-full max-w-sm mx-auto text-primary"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    >
      {kind === 0 ? (
        <>
          <ellipse cx="150" cy="86" rx="132" ry="74" className="fill-secondary" />
          {i === 3 && [80, 220].map((x) => <circle key={x} cx={x} cy="86" r="44" />)}
          {[0, 1, 2].map((n) => (
            <g
              key={n}
              className={["text-note", "text-question", "text-review"][n]}
              transform={`translate(150 ${52 + 34 * n})`}
            >
              {i === 1 && (
                <path d={`M-126 ${34 - 34 * n} L0 0 L126 ${34 - 34 * n}`} opacity=".45" />
              )}
              {i < 2 ? (
                <path
                  strokeWidth="5"
                  transform={i === 0 ? `translate(${[-48, 36, -8][n]} 0) rotate(25)` : ""}
                  d="M-8 -11L8 11M-8 11L8 -11"
                />
              ) : (
                <path
                  strokeWidth="4"
                  d={
                    i === 2
                      ? "M-42 -10L-58 0L-42 10M42 -10L58 0L42 10"
                      : "M-83 0q6 -10 13 0t13 0 M57 0q6 -10 13 0t13 0"
                  }
                />
              )}
            </g>
          ))}
        </>
      ) : kind === 1 ? (
        <>
          {["DNA", "pre-mRNA", "mRNA", "Polipeptyd"].map((x, n) => (
            <g key={x} transform={`translate(150 ${22 + n * 43})`}>
              {n > 0 && <path d="M0 -28v11m-4 -4l4 4 4 -4" />}
              <rect
                x="-68"
                y="-14"
                width="136"
                height="28"
                rx="10"
                className={i === n ? "fill-primary" : "fill-card"}
              />
              <text
                stroke="none"
                textAnchor="middle"
                y="5"
                fontSize="14"
                className={i === n ? "fill-primary-foreground" : "fill-foreground"}
              >
                {x}
              </text>
            </g>
          ))}
        </>
      ) : (
        <>
          <circle cx="150" cy="86" r="67" />
          <text
            x="150"
            y="91"
            textAnchor="middle"
            stroke="none"
            className="fill-foreground"
            fontSize="14"
          >
            Obrót ↻
          </text>
          {[6, 6, 5, 4, 4, 4, 4, 4].map((c, n) => (
            <g key={n} transform={`rotate(${n * 45} 150 86)`}>
              <path d="M170 19l6 5-8 1" />
              <circle cx="150" cy="19" r="16" className={i === n ? "fill-primary" : "fill-card"} />
              <text
                transform={`rotate(${-n * 45} 150 19)`}
                x="150"
                y="23"
                textAnchor="middle"
                fontSize="12"
                stroke="none"
                className={i === n ? "fill-primary-foreground" : "fill-foreground"}
              >
                {c}C
              </text>
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
export function Diagrams() {
  const [kind, pick] = useState(0),
    [i, step] = useState(0);
  const steps = charts[kind]![1];
  return (
    <div className="stack">
      <Link className="plain" to="/lekcje">
        ← Lekcje
      </Link>
      <h1>Schematy</h1>
      <select
        aria-label="Schemat"
        className="field"
        value={kind}
        onChange={(e) => {
          pick(+e.target.value);
          step(0);
        }}
      >
        {charts.map(([name], n) => (
          <option key={name} value={n}>
            {name}
          </option>
        ))}
      </select>
      <Card className="space-y-4">
        <Drawing kind={kind} i={i} />
        <div className="flex flex-wrap justify-center gap-1">
          {steps.map(([name], n) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={i === n}
              onClick={() => step(n)}
              className="min-w-8 min-h-11 rounded-xl text-sm aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {n + 1}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h2>{steps[i]![0]}</h2>
          <p className="mt-2">{steps[i]![1]}</p>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" disabled={!i} onClick={() => step(i - 1)}>
          Wstecz
        </Button>
        <Button onClick={() => step((i + 1) % steps.length)}>
          {i === steps.length - 1 ? "Od początku" : "Dalej"}
        </Button>
      </div>
    </div>
  );
}
