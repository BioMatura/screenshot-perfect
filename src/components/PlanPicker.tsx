import { Disclosure } from "./Reveal";
import { useState } from "react";
import { ArrowUp, ArrowDown, SlidersHorizontal } from "lucide-react";
import { blocks, studyPlan } from "@/lib/studyPlan";
import { useAppData, updateSettings } from "@/lib/store";
import { Button, Modal } from "./ui-kit";

export function PlanPicker() {
  const {
    data: { settings },
  } = useAppData();
  const [open, setOpen] = useState(false);
  const custom = settings.studyMode === "biolca";
  const [mode, setMode] = useState(custom);
  const [order, setOrder] = useState<number[]>([]);
  function move(i: number, by: number) {
    const next = order.slice();
    next.splice(i + by, 0, ...next.splice(i, 1));
    setOrder(next);
  }
  return (
    <>
      <button
        className="plain text-xs gap-1"
        aria-haspopup="dialog"
        onClick={() => {
          setMode(custom);
          setOrder(studyPlan({ ...settings, studyMode: "biolca" }).map((b) => b.number));
          setOpen(true);
        }}
      >
        <SlidersHorizontal size={15} />
        Plan {custom ? "Biolca" : "BIOPoli"}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Plan nauki"
        description="Wybór zmienia kolejność w Wymaganiach i Filmach. Zaznaczenia i notatki są wspólne."
      >
        <div
          role="group"
          aria-label="Wybierz plan"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-secondary p-1"
        >
          {["BIOPoli", "Biolca"].map((name, i) => (
            <button
              key={name}
              aria-pressed={mode === (i === 1)}
              className="min-h-11 rounded-xl text-sm font-semibold aria-pressed:bg-card aria-pressed:shadow-sm"
              onClick={() => setMode(i === 1)}
            >
              {name}
            </button>
          ))}
        </div>
        {mode ? (
          <>
            <p className="hint">
              Plan Biolca łączy części tego samego tematu i grupuje pasujące filmy. Fizjologia
              człowieka jest w czwartym bloku domyślnego planu.
            </p>
            <Disclosure
              label="Zmień kolejność bloków"
              className="rounded-2xl bg-secondary px-3"
              summaryClass="text-sm font-semibold"
            >
              <ol className="divide-y">
                {order.map((id, i) => {
                  const title = blocks.find((b) => b.number === id)!.title;
                  return (
                    <li key={id} className="flex items-center gap-1 text-sm">
                      <span className="text-muted-foreground w-5">{i + 1}.</span>
                      <span className="flex-1">{title}</span>
                      {[-1, 1].map((by) => (
                        <button
                          key={by}
                          className="grid size-11 place-items-center text-primary disabled:opacity-20"
                          disabled={i + by < 0 || i + by >= order.length}
                          aria-label={title + (by < 0 ? " w górę" : " w dół")}
                          onClick={() => move(i, by)}
                        >
                          {by < 0 ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
                        </button>
                      ))}
                    </li>
                  );
                })}
              </ol>
              <button
                className="plain text-xs"
                onClick={() => setOrder(blocks.map((b) => b.number))}
              >
                Przywróć kolejność Biolca
              </button>
            </Disclosure>
          </>
        ) : (
          <p className="hint">
            Jeśli uczysz się z kursu BIOPoli, wybierz ten plan. Zachowuje podział na 7 modułów i 55
            części według @biopola_matura.
          </p>
        )}
        <div className="sticky bottom-0 bg-card flex gap-2 py-1">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Anuluj
          </Button>
          <Button
            className="flex-1"
            onClick={() => {
              updateSettings({
                studyMode: mode ? "biolca" : "biopola",
                ...(mode ? { blockOrder: order } : {}),
              });
              setOpen(false);
            }}
          >
            Zapisz plan
          </Button>
        </div>
      </Modal>
    </>
  );
}
