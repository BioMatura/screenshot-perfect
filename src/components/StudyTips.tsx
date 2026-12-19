import { useState } from "react";
import { BookOpen, CircleHelp, X } from "lucide-react";
import { Disclosure } from "./Reveal";
import { Modal } from "./ui-kit";

export function ChatTips() {
  return (
    <Disclosure
      label="Który czat wybrać?"
      className="rounded-2xl bg-secondary px-3 text-sm"
      summaryClass="font-semibold"
    >
      <div className="space-y-2 pb-3 leading-relaxed">
        <p>
          <strong>Masz link do YouTube?</strong> Zacznij od Gemini. Może korzystać z publicznych
          informacji o filmie. Sprawdź, czy odpowiedź dotyczy treści nagrania.
        </p>
        <p>
          <strong>Masz transkrypcję?</strong> Wklej ją razem z poleceniem do ChatGPT, Claude lub
          Gemini. Przy długim filmie wybierz fragment o jednym zagadnieniu.
        </p>
        <p>
          <strong>Czat nie widzi filmu?</strong> W opisie na YouTube poszukaj „Wyświetl
          transkrypcję”. Jeśli jej brakuje, dodaj własne notatki i poproś o lekcję tylko na ich
          podstawie.
        </p>
        <p>
          <strong>Błąd importu?</strong> Wróć do tego samego czatu i wklej komunikat z Biolcy.
          Poproś o cały poprawiony JSON z zachowaniem identyfikatorów.
        </p>
      </div>
    </Disclosure>
  );
}

const steps = [
  [
    "Zacznij od powtórek",
    "W „Powtórkach” odpowiedz z pamięci. Jeśli nic na dziś nie czeka, przejdź od razu do nowego tematu.",
  ],
  [
    "Wybierz jeden cel",
    "W „Wymaganiach” wybierz temat. Przed filmem zadaj sobie pytanie, np. „Dlaczego komórka traci wodę w roztworze hipertonicznym?”.",
  ],
  [
    "Obejrzyj i wyjaśnij",
    "Zatrzymaj film po ważnym fragmencie. Bez zaglądania do podręcznika opowiedz, co się stało i dlaczego. W „Dodaj notatkę” zapisz własne wyjaśnienie i minutę, do której warto wrócić.",
  ],
  [
    "Sprawdź się w lekcji",
    "Najpierw odpowiedz na fiszki, potem rozwiąż quiz. Przy błędzie przeczytaj wyjaśnienie i zajrzyj do konkretnej sekcji notatek. Jeśli masz zadanie maturalne, napisz odpowiedź przed odkryciem wzoru.",
  ],
  [
    "Wróć do trudnych miejsc",
    "Na fiszce wybierz „Do powtórki”, jeśli potrzebujesz podpowiedzi. Przy kolejnej sesji zajrzyj do zeszytu błędów. Odhacz wymaganie, gdy potrafisz je wyjaśnić własnymi słowami.",
  ],
] as const;
export const studyIntro =
  "Na pierwszą sesję wybierz jeden temat. Masz tylko 5 minut? Zrób same powtórki.";
export function StudyTips() {
  return (
    <>
      <ol className="space-y-4">
        {steps.map(([title, text], i) => (
          <li className="flex items-start gap-3" key={title}>
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-primary"
            >
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm leading-relaxed mt-1">{text}</p>
              {i === 2 && (
                <Disclosure
                  className="mt-2 border rounded-2xl px-3 text-sm"
                  summaryClass="font-semibold text-primary"
                  label={
                    <>
                      <BookOpen size={16} /> Jak zrobić lekcję z filmu?
                    </>
                  }
                >
                  <div className="space-y-2 pb-3 leading-relaxed">
                    <p>
                      Przy filmie wybierz „Utwórz lekcję”. Jeśli przycisk jest ukryty, rozwiń
                      „Więcej”. Wklej skopiowane polecenie do czatu i wyślij.
                    </p>
                    <ChatTips />
                    <p>
                      Pobierz plik JSON lub skopiuj sam kod. Wróć do Biolcy i wybierz „Importuj
                      lekcję”. Przy wklejaniu kodu użyj „Sprawdź i importuj”.
                    </p>
                    <p>
                      Porównaj odpowiedzi z filmem lub podręcznikiem. Poprawny format pliku nie
                      gwarantuje poprawności treści.
                    </p>
                  </div>
                </Disclosure>
              )}
            </div>
          </li>
        ))}
      </ol>
      <Disclosure
        label="Przykładowa sesja · 25 min"
        className="border-t text-sm"
        summaryClass="font-semibold"
      >
        <p className="leading-relaxed">
          Ustaw 25 minut w „Skupieniu”. Przeznacz 5 minut na powtórki, 10 na fragment filmu, 5 na
          wyjaśnienie go z pamięci i 5 na sprawdzenie odpowiedzi. Jeśli temat jest trudny, wróć do
          niego jutro.
        </p>
      </Disclosure>
    </>
  );
}
export function StudyHelp() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="plain text-sm min-h-11"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <CircleHelp size={17} />
        Jak się uczyć?
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Jak się uczyć?"
        description={studyIntro}
        focusDialogOnOpen
      >
        <button
          className="stamp absolute top-3 right-3"
          aria-label="Zamknij poradnik nauki"
          onClick={() => setOpen(false)}
        >
          <X size={18} />
        </button>
        <StudyTips />
        <button className="plain justify-center" onClick={() => setOpen(false)}>
          Zamknij
        </button>
      </Modal>
    </>
  );
}
