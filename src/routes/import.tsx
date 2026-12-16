import { Emoji } from "@/components/Emoji";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { ClipboardPaste, Download, Upload, ArchiveRestore } from "lucide-react";
import { Back } from "@/components/catalog";
import { Card, Button, Modal, ErrorList, buttonClass } from "@/components/ui-kit";
import { importLessons, restoreBackup, backupJson, useAppData } from "@/lib/store";
import { parseImport, parseBackup, readData } from "@/lib/validate";
import { mergeLessons, todayStr, type ConflictMode } from "@/lib/logic";
import { SAMPLE_JSON, FORMAT_DOC } from "@/lib/demo";
import { deliverFile } from "@/lib/download";
import { pageHead } from "@/lib/head";
import type { AppData, Lesson } from "@/lib/types";
export const Route = createFileRoute("/import")({
  component: Import,
  head: () => pageHead("Import", "Lekcje JSON i kopia zapasowa"),
});

function Import() {
  const { data, saveError } = useAppData();
  const pasteField = useRef<HTMLTextAreaElement>(null);
  const [pasteHint, setPasteHint] = useState("");
  async function pasteAnswer() {
    try {
      const answer = await navigator.clipboard.readText();
      if (!answer.trim()) throw new Error();
      setRaw(answer);
      setMessage("");
      setErrors([]);
      setPasteHint("Wklejono. Sprawdź treść przed importem.");
    } catch {
      setPasteHint("Wklej kod ręcznie w polu poniżej.");
      pasteField.current?.focus();
    }
  }
  const [raw, setRaw] = useState(""),
    [errors, setErrors] = useState<string[]>([]),
    [message, setMessage] = useState("");
  const [pending, setPending] = useState<Lesson[]>([]),
    [backup, setBackup] = useState<AppData | null>(null);
  const conflicts = pending.filter((l) => data.lessons.some((x) => x.id === l.id));
  function report(err: string[], msg = "") {
    setErrors(err);
    setMessage(msg);
    window.scrollTo(0, 0);
  }
  function apply(lessons: Lesson[], mode: ConflictMode) {
    setPending([]);
    const merged = mergeLessons(data.lessons, lessons, mode);
    const checked = readData({ ...data, lessons: merged });
    if (!checked.ok) {
      report(checked.errors);
      return;
    }
    importLessons(lessons, mode);
    setRaw("");
    setPasteHint("");
    report([], "Gotowe. Liczba lekcji w bibliotece: " + merged.length + ".");
  }
  function check(text: string) {
    setMessage("");
    setErrors([]);
    const result = parseImport(text, data.lessons);
    if (!result.ok) {
      report(result.errors);
      return;
    }
    if (result.lessons.some((l) => data.lessons.some((x) => x.id === l.id)))
      setPending(result.lessons);
    else apply(result.lessons, "merge");
  }
  async function file(f: File, restore: boolean) {
    setMessage("");
    setErrors([]);
    try {
      const text = await f.text();
      if (!restore) {
        setRaw(text);
        check(text);
        return;
      }
      const res = parseBackup(text);
      if (!res.ok) report(res.errors);
      else setBackup(res.data);
    } catch {
      report(["Nie można odczytać pliku. Wybierz plik JSON zapisany w UTF-8."]);
    }
  }
  function picker(restore: boolean) {
    return (
      <label
        className={buttonClass(
          "outline",
          "md",
          "relative w-full cursor-pointer focus-within:ring-2",
        )}
      >
        <Upload size={18} />
        {restore ? "Wczytaj kopię" : "Wybierz plik JSON"}
        <input
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void file(f, restore);
          }}
        />
      </label>
    );
  }
  function save(content: string, name: string) {
    void deliverFile(
      content,
      name,
      name.endsWith(".md") ? "text/markdown" : "application/json",
    ).catch(() => report(["Nie udało się pobrać pliku."]));
  }
  return (
    <div className="stack">
      <Back />
      <h1>
        <Emoji>📥</Emoji> Import lekcji
      </h1>
      <ErrorList errors={errors} />
      {message && (
        <div role="status" className="rounded-2xl bg-secondary p-4">
          {saveError ? "Zmiany są tylko w pamięci. Pobierz kopię przed zamknięciem." : message}
          <Link className="plain" to="/lekcje">
            Pokaż lekcje
          </Link>
        </div>
      )}
      <Card className="space-y-4">
        {picker(false)}
        <Button
          data-guide="paste"
          className="w-full"
          variant="secondary"
          size="md"
          onClick={pasteAnswer}
        >
          <ClipboardPaste size={17} />
          Wklej ze schowka
        </Button>
        {pasteHint && (
          <p className="hint" role="status">
            {pasteHint}
          </p>
        )}
        <label className="block">
          Kod JSON
          <textarea
            ref={pasteField}
            rows={5}
            value={raw}
            onChange={(e) => {
              setPasteHint("");
              setRaw(e.target.value);
              setMessage("");
              setErrors([]);
            }}
            placeholder='{"schemaVersion": 1, "lessons": […]}'
            className="field mt-2 font-mono"
            spellCheck={false}
          />
        </label>
        <Button className="w-full" disabled={!raw.trim()} onClick={() => check(raw)}>
          Sprawdź i importuj
        </Button>
      </Card>
      <section data-guide="format">
        <h2>
          <Emoji>📄</Emoji> Format JSON · wersja 1
        </h2>
        <p className="hint mt-2">
          Dołącz oba pliki do materiałów BIOPoli w wybranym czacie. Dla nowego tematu użyj nowego ID
          i pomiń pole demo.
        </p>
        <button className="plain" onClick={() => save(SAMPLE_JSON, "Biolca_przyklad_importu.json")}>
          <Download size={17} />
          Pobierz przykład JSON
        </button>
        <button className="plain" onClick={() => save(FORMAT_DOC, "Biolca_format_importu.md")}>
          <Download size={17} />
          Pobierz dokumentację
        </button>
      </section>
      <Card className="space-y-3">
        <h2 id="kopia" className="row">
          <ArchiveRestore />
          Kopia zapasowa
        </h2>
        <p className="hint">
          Dane są tylko w tej przeglądarce. Przed wyczyszczeniem pamięci lub zmianą urządzenia
          pobierz kopię z lekcjami, planerem, ustawieniami i postępami. Na drugim urządzeniu wczytaj
          ten plik.
        </p>
        <Button
          size="md"
          className="w-full"
          onClick={() => save(backupJson(), "Biolca-" + todayStr() + ".json")}
        >
          Pobierz kopię
        </Button>
        {picker(true)}
      </Card>
      <Modal
        open={!!pending.length}
        onClose={() => setPending([])}
        title="Lekcje o tych ID już istnieją"
        description="Dołączenie aktualizuje elementy o tym samym ID, dane tematu oraz przesłane notatki. Zastąpienie usuwa pominięte elementy i ich wyniki. Zgodne ID zachowują postępy."
      >
        <ul>
          {conflicts.map((l) => (
            <li key={l.id}>
              {l.topic} ({l.id})
            </li>
          ))}
        </ul>
        <Button onClick={() => apply(pending, "merge")}>Dołącz nowe materiały</Button>
        <Button variant="danger" onClick={() => apply(pending, "replace")}>
          Zastąp istniejące lekcje
        </Button>
        {pending.length > conflicts.length && (
          <Button variant="outline" onClick={() => apply(pending, "skip")}>
            Dodaj tylko nowe lekcje
          </Button>
        )}
        <Button variant="ghost" onClick={() => setPending([])}>
          Anuluj
        </Button>
      </Modal>
      <Modal
        open={!!backup}
        onClose={() => setBackup(null)}
        title="Nadpisać wszystkie dane?"
        description={
          "Kopia zastąpi wszystkie obecne lekcje, wyniki i ustawienia. Liczba lekcji w kopii: " +
          backup?.lessons.length +
          "."
        }
      >
        <Button
          variant="danger"
          onClick={() => {
            if (backup) {
              restoreBackup(backup);
              setBackup(null);
              setRaw("");
              report([], "Przywrócono kopię.");
            }
          }}
        >
          Nadpisz i przywróć
        </Button>
        <Button variant="outline" onClick={() => setBackup(null)}>
          Anuluj
        </Button>
      </Modal>
    </div>
  );
}
