import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// Keep children mounted during collapse. Reversing a gesture starts at the
// current height rather than snapping to either end of the animation.
export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const previous = useRef(open);
  const animation = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || previous.current === open) return;
    previous.current = open;

    const from = animation.current ? el.getBoundingClientRect().height : open ? 0 : el.scrollHeight;
    animation.current?.cancel();
    animation.current = null;
    if (!el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMounted(open);
      return;
    }
    setMounted(true);
    const to = open ? el.scrollHeight : 0;
    const effect = el.animate([{ height: from + "px" }, { height: to + "px" }], {
      duration: open ? 290 : 215,
      fill: open ? "none" : "forwards",
      easing: "cubic-bezier(.22,.75,.22,1)",
    });
    animation.current = effect;
    effect.onfinish = () => {
      if (animation.current !== effect) return;
      animation.current = null;
      if (!open) setMounted(false);
    };
  }, [open]);
  useLayoutEffect(
    () => () => {
      animation.current?.cancel();
    },
    [],
  );
  if (!open && !mounted) return null;
  return (
    <div ref={ref} className="reveal-panel" inert={!open}>
      {children}
    </div>
  );
}

export function Disclosure({
  label,
  children,
  className = "",
  summaryClass = "",
}: {
  label: ReactNode;
  children: ReactNode;
  className?: string;
  summaryClass?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={className} data-expanded={open}>
      <button
        type="button"
        className={"disclosure flex w-full items-center gap-2 text-left min-h-11 " + summaryClass}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label}
        <ChevronDown size={16} className={"shrink-0 ml-auto " + (open ? "rotate-180" : "")} />
      </button>
      <Reveal open={open}>{children}</Reveal>
    </div>
  );
}
