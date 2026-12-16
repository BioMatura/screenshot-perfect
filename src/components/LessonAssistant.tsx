import gemini from "@/assets/chat/gemini-color.svg";
import chatGPT from "@/assets/chat/openai.svg";
import claude from "@/assets/chat/claude-color.svg";
import { Reveal } from "@/components/Reveal";
import { useState, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, FileInput, Sparkles } from "lucide-react";
import { Modal, buttonClass } from "./ui-kit";
import { lessonPrompt } from "@/lib/lessonPrompt";
import type { Film } from "@/lib/videos";

export function LessonAssistant({ film, topic }: { film: Film; topic: number }) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState<"copying" | "copied" | "manual">("copying");
  const [preview, setPreview] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    const text = prompt || lessonPrompt(film, topic);
    setOpen(true);
    setPrompt(text);
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("manual");
      setPreview(true);
      requestAnimationFrame(() => input.current?.select());
    }
  }
  return (
    <>
      <button
        className="shrink-0 flex min-h-11 items-center justify-center gap-1 px-2 text-xs max-[420px]:flex-col max-[420px]:gap-0.5 max-[420px]:text-[11px] max-[420px]:px-1.5 font-semibold rounded-xl bg-secondary text-primary"
        aria-haspopup="dialog"
        aria-label={"Utwórz lekcję · " + film.title}
        data-guide="assistant"
        onClick={() => {
          setPreview(false);
          void copy();
        }}
      >
        <Sparkles size={15} />
        Lekcja
      </button>
      {prompt && (
        <Modal
          open={open}
          onClose={() => {
            setOpen(false);
          }}
          title="Utwórz lekcję"
          description={film.title}
        >
          <p role="status" className="rounded-xl bg-secondary text-sm font-medium p-3">
            {status === "copied"
              ? "Skopiowano link i polecenie."
              : status === "manual"
                ? "Zaznacz i skopiuj całe polecenie poniżej."
                : "Kopiowanie…"}
          </p>
          <div className="flex items-center justify-between gap-2">
            <button
              className="plain text-xs"
              aria-expanded={preview}
              onClick={() => setPreview(!preview)}
            >
              {preview ? "Ukryj polecenie" : "Pokaż polecenie"}
            </button>
            <button className="plain text-xs" onClick={() => void copy()}>
              <Copy size={15} />
              Kopiuj
            </button>
          </div>
          <Reveal open={preview}>
            <textarea
              ref={input}
              readOnly
              aria-label="Polecenie do czatu"
              className="field h-32"
              value={prompt}
              onFocus={(e) => e.currentTarget.select()}
              onClick={(e) => e.currentTarget.select()}
            />
          </Reveal>
          <p className="text-sm">
            1. Wklej polecenie do czatu i wyślij. Jeśli czat poprosi, dodaj transkrypcję filmu.
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["Gemini", "https://gemini.google.com/app", gemini],
                // ChatGPT registers /#native for new chats on iOS. The bare URL stays in Safari.
                ["ChatGPT", "https://chatgpt.com/#native", chatGPT],
                ["Claude", "https://claude.ai/new", claude],
              ] as const
            ).map(([name, url, icon]) => (
              <a
                key={name}
                aria-label={name}
                title={name}
                className={buttonClass("outline", "md", "min-h-14 px-0 shadow-sm")}
                target="_blank"
                rel="noopener noreferrer"
                href={url}
              >
                <img
                  src={icon}
                  width={30}
                  height={30}
                  alt=""
                  className={icon === chatGPT ? "dark:invert" : undefined}
                />
              </a>
            ))}
          </div>
          <p className="text-sm">2. Pobierz JSON lub skopiuj kod z czatu, potem wróć tutaj.</p>
          <Link className={buttonClass("outline", "md")} to="/import">
            <FileInput size={17} />
            Importuj lekcję
          </Link>
          <p className="text-xs text-muted-foreground">
            Sprawdź treść przed nauką. Biolca nie wysyła Twoich danych do czatu.
          </p>
          <button
            className="plain justify-center"
            onClick={() => {
              setOpen(false);
            }}
          >
            Zamknij
          </button>
        </Modal>
      )}
    </>
  );
}
