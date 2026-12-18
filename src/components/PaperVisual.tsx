import { useState } from "react";
import { Maximize2 } from "lucide-react";
import { Button, Modal } from "./ui-kit";
import yeast from "@/assets/exam/yeast.webp";
import bloom from "@/assets/exam/bloom.webp";
import stoma from "@/assets/exam/stoma.webp";
import lichen from "@/assets/exam/lichen.webp";

const photos: Record<number, [string, string, string, string, boolean]> = {
  9: [yeast, "Drożdże pod mikroskopem", "Ganesh Mohan T", "Yeast 01.jpg", true],
  11: [
    lichen,
    "Plecha porostu na betonie",
    "Pseudopanax",
    "Orange lichen (Xanthoria parietina) on concrete.jpg",
    false,
  ],
  12: [stoma, "Aparat szparkowy w skórce liścia", "Judyta Dulnik", "Stoma.jpg", true],
  29: [
    bloom,
    "Zakwit wody w jeziorze Erie",
    "T. Joyce / NOAA GLERL",
    "Algal Bloom - Kelly's Island, Lake Erie (6267289360).jpg",
    false,
  ],
};
// Wspólna skala dla obu odcinków: 7 jednostek SVG na mm wydruku.
function Cell() {
  return (
    <svg
      viewBox="0 0 300 128"
      className="w-full max-w-lg mx-auto"
      role="img"
      aria-label="Schemat komórki o długości 36 mm na wydruku. Podziałka 10 mikrometrów ma na nim 8 mm."
    >
      <g stroke="currentColor" fill="none" strokeWidth="1.25">
        <path d="M24 13v11m0-5h100m52 0h100m0-6v11" />
        <path d="M24 29v34M276 29v34" strokeDasharray="2 3" opacity=".55" />
        <g className="text-primary">
          <path
            d="M24 59C24 39 83 32 148 32S276 38 276 59S210 86 148 86S24 79 24 59Z"
            fill="currentColor"
            fillOpacity=".14"
            strokeWidth="2"
          />
          <ellipse cx="145" cy="58" rx="22" ry="17" fill="currentColor" fillOpacity=".26" />
          <circle cx="151" cy="55" r="6" fill="currentColor" />
          {[53, 81, 106, 185, 211, 241].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i % 2 ? 54 : 64}) rotate(${i % 2 ? -26 : 22})`}>
              <ellipse rx="10" ry="4.5" />
              <path d="M-5 0l3 -2 4 4 3 -2" />
            </g>
          ))}
        </g>
        <path d="M24 99v12m0-6h56m0-6v12" strokeWidth="2.5" />
      </g>
      <g fill="currentColor" fontSize="13" fontWeight="600">
        <text x="150" y="23" textAnchor="middle">
          36 mm
        </text>
        <text x="90" y="110">
          10 µm
        </text>
        <text x="276" y="110" textAnchor="end" fontSize="12">
          8 mm na wydruku
        </text>
      </g>
    </svg>
  );
}
const data: Record<number, string[][]> = {
  1: [
    ["Grupa I", "Woda", "12 h światła"],
    ["Grupa II", "Roztwór soli", "8 h światła"],
  ],
  3: [
    ["Przed", "5,0 g"],
    ["Po", "4,4 g"],
  ],
  7: [
    ["Światło", "+6 jedn. O₂/h"],
    ["Ciemność", "−2 jedn. O₂/h"],
  ],
  16: [
    ["Spoczynek", "60/min", "70 ml"],
    ["Po biegu", "150/min", "100 ml"],
  ],
  21: [["Nić matrycowa DNA", "3′ – TAC   GGA   ACT – 5′"]],
  24: [
    ["AaBb", "420"],
    ["aabb", "430"],
    ["Aabb", "70"],
    ["aaBb", "80"],
  ],
  30: [
    ["Oznakowano", "80 ryb"],
    ["Druga próba", "100 ryb, w tym 20 znakowanych"],
  ],
};
export function PaperVisual({ index }: { index: number }) {
  const [open, set] = useState(false);
  const n = index + 1,
    photo = photos[n],
    rows = data[n];
  if (rows)
    return (
      <div className="grid gap-1 text-sm bg-secondary/60 rounded-xl px-3 py-2">
        {rows.map(([name, ...values]) => (
          <div key={name} className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">{name}</span>
            <strong className="tabular-nums text-right">{values.join(" · ")}</strong>
          </div>
        ))}
      </div>
    );
  if (n !== 2 && !photo) return null;
  const title = photo?.[1] ?? "Schemat komórki";
  return (
    <>
      <button
        type="button"
        className="block rounded-xl overflow-hidden w-full bg-secondary/55 text-left"
        aria-label={"Powiększ · " + title}
        onClick={() => set(true)}
      >
        {photo ? (
          <img
            src={photo[0]}
            alt={title}
            loading="lazy"
            className="w-full object-cover h-32 sm:h-44"
          />
        ) : (
          <Cell />
        )}
        <span className="px-3 py-2 flex items-center justify-between gap-1 text-xs text-muted-foreground">
          {title}
          <Maximize2 size={15} />
        </span>
      </button>
      <Modal
        open={open}
        onClose={() => set(false)}
        title={title}
        description={
          photo
            ? "Zdjęcie poglądowe"
            : "Porównaj oba odcinki. Podane wymiary dotyczą wydruku, a nie ekranu telefonu."
        }
        hideDescription={!!photo}
      >
        {photo ? (
          <>
            <img src={photo[0]} alt={title} className="w-full rounded-xl" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              {photo[2]} ·{" "}
              <a
                target="_blank"
                rel="noreferrer"
                className="underline"
                href={
                  "https://commons.wikimedia.org/wiki/File:" +
                  encodeURIComponent(photo[3].replaceAll(" ", "_"))
                }
              >
                Wikimedia Commons
              </a>{" "}
              ·{" "}
              {photo[4] ? (
                <a
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                  href="https://creativecommons.org/licenses/by-sa/4.0/"
                >
                  CC BY-SA 4.0
                </a>
              ) : (
                "Domena publiczna"
              )}
              . Zmniejszono i zapisano jako WebP.
            </p>
          </>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[30rem]">
              <Cell />
            </div>
          </div>
        )}
        <Button onClick={() => set(false)}>Zamknij</Button>
      </Modal>
    </>
  );
}
