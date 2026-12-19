import { ArrowDown, ArrowRight } from "lucide-react";

function Marked({ text }: { text: string }) {
  // Only render text nodes. Imported lessons never provide HTML or image URLs.
  const chunks = text.split(
    /(\*\*[^*\n]+\*\*|\b(?:NADPH|NADP⁺|NADH|ATP|ADP|DNA|RNA|mRNA|tRNA|rRNA|CO₂|H₂O|O₂|H⁺|PSII|PSI|PGAL|G3P)(?![\p{L}\d]))/gu,
  );
  return (
    <>
      {chunks.map((x, i) =>
        i % 2 ? (
          <strong key={i} className="font-semibold text-note bg-note/10 rounded px-0.5">
            {x.startsWith("**") ? x.slice(2, -2) : x}
          </strong>
        ) : (
          x
        ),
      )}
    </>
  );
}

const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("pl", { granularity: "sentence" })
    : null;
function Line({ line }: { line: string }) {
  const step = line.match(/^(?:(\d{1,2})[.)]|[-•*])\s+(.+)$/);
  if (step)
    return (
      <span className="flex items-start gap-2 text-left">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {step[1] ?? "•"}
        </span>
        <span>
          <Marked text={step[2]!} />
        </span>
      </span>
    );
  const nodes = line.split(/→|->/).map((x) => x.trim());
  if (
    nodes.length > 1 &&
    nodes.length <= 14 &&
    nodes.every((x) => x && x.length <= 60 && x.split("**").length % 2 === 1)
  ) {
    const short = line.length <= 24 && nodes.length <= 3 && nodes.every((x) => x.length <= 10);
    const Arrow = short ? ArrowRight : ArrowDown;
    return (
      <span
        className={short ? "flex items-center justify-center gap-1" : "flex flex-col items-center"}
      >
        {nodes.map((node, i) => (
          <span key={i} className="contents">
            {i > 0 && (
              <>
                <Arrow aria-hidden size={18} className="shrink-0 text-muted-foreground" />
                <span className="sr-only"> → </span>
              </>
            )}
            <span
              className={`min-w-0 max-w-full text-center rounded-xl px-2.5 py-1.5 font-semibold text-sm ${i === 0 ? "bg-note/10 text-note" : i === nodes.length - 1 ? "bg-complete/15 text-complete" : "border bg-card"}`}
            >
              <Marked text={node} />
            </span>
          </span>
        ))}
      </span>
    );
  }
  if (line.length > 155 && segmenter && !line.includes("**")) {
    const blocks: string[] = [];
    for (const { segment } of segmenter.segment(line)) {
      const i = blocks.length - 1;
      if (i >= 0 && (blocks[i]!.length < 80 || segment.length < 38)) blocks[i] += segment;
      else blocks.push(segment);
    }
    return (
      <span className="grid gap-2 text-left">
        {blocks.map((x, i) => (
          <span key={i}>
            <Marked text={x} />
          </span>
        ))}
      </span>
    );
  }
  return (
    <span>
      <Marked text={line} />
    </span>
  );
}

export function StudyText({ text }: { text: string }) {
  const lines = text
    .split(/\n+/)
    .map((x) => x.trim())
    .filter(Boolean);
  return (
    <span className="block space-y-2 [overflow-wrap:anywhere]">
      {lines.map((line, i) => {
        const cells = line.split(" | ").map((x) => x.trim());
        if (cells.length === 2 && cells.every(Boolean)) {
          const header = !lines[i - 1]?.includes(" | ") && lines[i + 1]?.includes(" | ");
          return (
            <span
              key={i}
              className={`grid grid-cols-2 text-left gap-1.5 text-sm leading-relaxed ${header ? "font-bold" : ""}`}
            >
              <span className="bg-note/10 p-2 rounded-lg">
                <Marked text={cells[0]!} />
              </span>
              <span className="bg-question/10 p-2 rounded-lg">
                <Marked text={cells[1]!} />
              </span>
            </span>
          );
        }
        return (
          <span key={i} className="block">
            <Line line={line} />
          </span>
        );
      })}
    </span>
  );
}
