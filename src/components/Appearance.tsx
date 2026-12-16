import { useState, useEffect } from "react";
import { Palette, Sprout, Check, RotateCcw, Minus, Plus } from "lucide-react";
import { Modal, Button } from "./ui-kit";
import { Dial } from "./Dial";
import {
  readAppearance,
  applyAppearance,
  defaults,
  saveAppearance,
  type Appearance,
} from "@/lib/appearance";

const presets = [
  ["Szałwia", null],
  ["Morski", 195],
  ["Błękit", 250],
  ["Fiolet", 300],
  ["Malina", 355],
  ["Koral", 32],
  ["Miód", 80],
  ["Limonka", 125],
] as const;
export function AppearanceButton() {
  useEffect(() => () => applyAppearance(readAppearance()), []);
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState(readAppearance);
  const [error, setError] = useState(false);
  const { hue, scale } = prefs;
  function preview(next: Appearance) {
    setPrefs(next);
    applyAppearance(next);
  }
  function close() {
    preview(readAppearance());
    setError(false);
    setOpen(false);
  }
  return (
    <>
      <button
        data-guide="palette"
        className="stamp ml-auto"
        aria-label="Wygląd"
        title="Wygląd"
        onClick={() => setOpen(true)}
      >
        <Palette size={21} />
      </button>
      <Modal
        open={open}
        onClose={close}
        title="Wygląd"
        description="Przesuń palcem po kole lub wybierz gotowy kolor."
      >
        <div className="flex items-center justify-center gap-3 sm:gap-6">
          <Dial color value={hue ?? 149} onChange={(value) => preview({ ...prefs, hue: value })}>
            <span className="flex flex-col items-center text-primary text-xs font-semibold gap-1">
              <Sprout size={28} />
              {hue === null ? "Szałwia" : hue + "°"}
            </span>
          </Dial>
          <div className="grid grid-cols-2 gap-0.5">
            {presets.map(([label, h]) => (
              <button
                key={label}
                aria-label={label}
                title={label}
                aria-pressed={hue === h}
                onClick={() => preview({ ...prefs, hue: h })}
                className="grid place-items-center size-10 rounded-full aria-pressed:ring-2 ring-primary"
              >
                <span
                  className="size-8 grid place-items-center rounded-full text-white"
                  style={{ background: h === null ? "#487650" : "oklch(52% .135 " + h + ")" }}
                >
                  {hue === h && <Check size={17} />}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="border-t pt-3 flex items-center justify-between font-semibold text-sm">
          <span>Rozmiar interfejsu</span>
          <span className="text-primary tabular-nums">{scale}%</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="stamp"
            aria-label="Zmniejsz interfejs"
            disabled={scale <= 90}
            onClick={() => preview({ ...prefs, scale: Math.max(90, scale - 5) })}
          >
            <Minus size={17} />
          </button>
          <input
            aria-label="Rozmiar interfejsu"
            type="range"
            min={90}
            max={115}
            step={5}
            value={scale}
            onChange={(e) => preview({ ...prefs, scale: Number(e.target.value) })}
            className="flex-1 min-w-0 h-10 accent-primary"
          />
          <button
            className="stamp"
            aria-label="Powiększ interfejs"
            disabled={scale >= 115}
            onClick={() => preview({ ...prefs, scale: Math.min(115, scale + 5) })}
          >
            <Plus size={17} />
          </button>
        </div>
        <button className="plain justify-center" onClick={() => preview(defaults)}>
          <RotateCcw size={15} />
          Przywróć domyślne
        </button>
        {error && <p role="alert">Nie udało się zapisać ustawień na urządzeniu.</p>}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={close}>
            Anuluj
          </Button>
          <Button
            onClick={() => {
              if (saveAppearance(prefs)) {
                setOpen(false);
                setError(false);
              } else setError(true);
            }}
          >
            Zapisz
          </Button>
        </div>
      </Modal>
    </>
  );
}
