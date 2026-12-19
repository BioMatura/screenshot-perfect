function drawingFor(title: string) {
  const s = title.toLowerCase();
  if (/budowa błony komórkowej|model płynnej mozaiki|dwuwarstw[aę] fosfolipid/.test(s))
    return "membrane";
  if (/chloroplast|tylakoid|lumen.*h⁺/.test(s)) return "chloroplast";
  if (/osmoz[aęy]|roztwór hipotoniczny/.test(s)) return "osmosis";
  if (/transport bierny i aktywny|transport aktywny od dyfuzji/.test(s)) return "transport";
  return null;
}
const names = {
  membrane:
    "Dwuwarstwa fosfolipidowa z zanurzonym białkiem. Główki są po obu stronach, ogony wewnątrz.",
  chloroplast: "Chloroplast. Stos tylakoidów tworzy granum, które otacza stroma.",
  osmosis:
    "Przepływ netto wody przez błonę półprzepuszczalną od wyższego do niższego potencjału wody.",
  transport:
    "Transport bierny zgodnie z gradientem stężeń. Aktywny wbrew gradientowi, z użyciem energii. Przykład dla cząsteczek obojętnych.",
};
export function StudyDrawing({ title }: { title: string }) {
  const kind = drawingFor(title);
  if (!kind) return null;
  return (
    <svg
      viewBox="0 0 300 116"
      role="img"
      aria-label={names[kind]}
      className="w-full max-w-sm mx-auto block rounded-2xl bg-note/5 text-foreground"
      fill="currentColor"
      fontWeight="500"
      fontSize="12"
      textAnchor="middle"
    >
      {kind === "membrane" ? (
        <>
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(0 116) scale(1 -1)" : undefined}>
              {Array.from({ length: 18 }, (_, i) => (
                <g key={i} transform={`translate(${22 + i * 15} 33)`}>
                  <path
                    d="M-3 4v15M3 4v8l4 7"
                    className="text-complete"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle r="6" className="text-note" />
                </g>
              ))}
            </g>
          ))}
          <path
            d="M195 26C202 9 235 20 229 40S244 86 224 94 191 86 196 70 186 45 195 26"
            className="text-question"
          />
          <text x="64" y="18">
            Główki
          </text>
          <text x="215" y="14">
            Białko
          </text>
          <path d="M64 20v7M105 99V55" stroke="currentColor" fill="none" />
          <text x="105" y="111">
            Ogony
          </text>
        </>
      ) : kind === "chloroplast" ? (
        <>
          {[0, 4].map((d) => (
            <ellipse
              key={d}
              cx="150"
              cy="58"
              rx={137 - d}
              ry={49 - d}
              className="text-complete"
              fillOpacity=".08"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          ))}
          <path d="M70 58H232" stroke="currentColor" strokeWidth="4" className="text-complete" />
          {[75, 147, 221].map((x, i) => (
            <g key={x}>
              {Array.from({ length: i === 1 ? 6 : 4 }, (_, j) => (
                <rect
                  key={j}
                  x={x - 22}
                  y={j * 8 + (i === 1 ? 35 : 43)}
                  width="44"
                  height="6"
                  rx="3"
                  className={i === 2 && j === 0 ? "text-question" : "text-complete"}
                />
              ))}
            </g>
          ))}
          <text x="96" y="34">
            Stroma
          </text>
          <text x="150" y="97">
            Granum
          </text>
          <text x="217" y="36">
            Tylakoid
          </text>
          <path d="M221 38v6" stroke="currentColor" />
        </>
      ) : kind === "osmosis" ? (
        <>
          <rect x="12" y="27" width="276" height="61" rx="10" className="text-note" opacity=".12" />
          <path d="M150 24v68" stroke="currentColor" strokeDasharray="4 3" strokeWidth="3" />
          {[25, 52, 198, 226, 255, 270].map((x) => (
            <g key={x} className="text-question">
              <circle cx={x} cy="43" r="4" />
              <circle cx={x + 8} cy="73" r="4" />
            </g>
          ))}
          <path
            d="M81 58H180l-8 -7m8 7-8 7"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
            className="text-note"
          />
          <text x="113" y="50">
            H₂O
          </text>
          <text x="77" y="18">
            Wyższy potencjał
          </text>
          <text x="222" y="18">
            Niższy potencjał
          </text>
          <text x="150" y="106">
            Błona półprzepuszczalna
          </text>
        </>
      ) : (
        <>
          {[0, 1].map((i) => (
            <g
              key={i}
              transform={`translate(${i * 150} 0)`}
              className={i ? "text-question" : "text-note"}
            >
              <text x="75" y="20">
                {i ? "Aktywny" : "Bierny"}
              </text>
              <rect x="8" y="28" width="134" height="55" rx="10" fillOpacity=".1" />
              {[21, 35, 49, 126].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="43" r="4" />
                  <circle cx={x} cy="67" r="4" />
                </g>
              ))}
              <path d="M75 28V83" stroke="currentColor" strokeWidth="5" opacity=".4" />
              <path
                d="M58 55h48l-7 -7m7 7-7 7"
                transform={i ? "translate(164 0) scale(-1 1)" : undefined}
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
              />
              <text x="75" y="103">
                {i ? "Wymaga energii" : "Bez nakładu energii"}
              </text>
            </g>
          ))}
        </>
      )}
    </svg>
  );
}
