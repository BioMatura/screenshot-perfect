import { useState } from "react";
import { PanelsTopLeft, RotateCcw, X } from "lucide-react";
import { homeGroups, type HomeItem } from "@/lib/homeLayout";
import { updateSettings } from "@/lib/store";
import { Button, Modal } from "./ui-kit";

export function HomeEditor({ hidden }: { hidden: HomeItem[] }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<HomeItem[]>([]);
  return (
    <>
      <button
        data-guide="layout"
        aria-haspopup="dialog"
        className="plain self-center px-3 text-xs"
        onClick={() => {
          setDraft(hidden);
          setOpen(true);
        }}
      >
        <PanelsTopLeft size={16} />
        Edytuj ekran
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edytuj ekran"
        description="Wybierz, co widać na starcie. Ukrycie elementu zachowa wszystkie dane."
      >
        <button
          className="absolute top-4 right-4 stamp"
          aria-label="Anuluj zmiany"
          onClick={() => setOpen(false)}
        >
          <X size={18} />
        </button>
        {homeGroups.map(([group, items]) => (
          <fieldset key={group} className="min-w-0">
            <legend className="eyebrow mb-1">{group}</legend>
            <div className="divide-y">
              {items.map(([id, title]) => (
                <label
                  key={id}
                  className="flex items-center justify-between gap-2 min-h-11 cursor-pointer text-sm"
                >
                  {title}
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-primary"
                    checked={!draft.includes(id)}
                    onChange={() =>
                      setDraft((prev) =>
                        prev.includes(id) ? prev.filter((key) => key !== id) : [...prev, id],
                      )
                    }
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="sticky -bottom-[calc(1.5rem+env(safe-area-inset-bottom))] -mx-6 -mb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-card pt-3 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex gap-2 items-center justify-between border-t">
          <button className="plain text-xs" onClick={() => setDraft([])}>
            <RotateCcw size={15} />
            Pokaż wszystko
          </button>
          <Button
            size="md"
            onClick={() => {
              updateSettings({ hiddenHome: draft });
              setOpen(false);
              window.scrollTo(0, 0);
            }}
          >
            Zapisz
          </Button>
        </div>
      </Modal>
    </>
  );
}
