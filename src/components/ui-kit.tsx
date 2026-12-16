import * as Dialog from "@radix-ui/react-dialog";
import { memo, type ButtonHTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "md" | "lg";

export function buttonClass(variant: Variant = "primary", size: Size = "lg", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    size === "lg"
      ? "min-h-12 px-4 text-sm sm:min-h-14 sm:px-5 sm:text-base"
      : "min-h-11 px-4 text-sm",
    variant === "primary" && "bg-primary text-primary-foreground shadow-soft hover:bg-primary/90",
    variant === "secondary" && "bg-secondary text-secondary-foreground hover:bg-secondary/70",
    variant === "outline" && "border border-border bg-card text-foreground hover:bg-secondary/60",
    variant === "ghost" && "text-foreground hover:bg-secondary/70",
    variant === "danger" && "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };

export function Button({
  variant = "primary",
  size = "lg",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-3xl border border-border bg-card p-5 shadow-soft", className)}>
      {children}
    </div>
  );
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-2.5 w-full overflow-hidden rounded-full bg-secondary"
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 font-display text-xl font-semibold text-foreground">{children}</h2>;
}

// Dialog stays mounted for the exit animation. Keep its last visible content
// even when the caller clears a pending import or confirmation on close.
const SheetBody = memo(
  ({ children }: { open: boolean; children: ReactNode }) => <>{children}</>,
  (_, next) => !next.open,
);

export function Modal({
  open,
  onClose,
  title,
  description,
  hideDescription = false,
  focusDialogOnOpen = false,
  restoreFocus,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  hideDescription?: boolean;
  focusDialogOnOpen?: boolean;
  restoreFocus?: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 modal-shade" />
        <Dialog.Content
          onOpenAutoFocus={(event) => {
            if (focusDialogOnOpen && event.currentTarget instanceof HTMLElement) {
              event.preventDefault();
              event.currentTarget.focus({ preventScroll: true });
            }
          }}
          onCloseAutoFocus={(event) => {
            if (restoreFocus) {
              event.preventDefault();
              restoreFocus();
            }
          }}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-card p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-xl modal-sheet sm:bottom-6 sm:rounded-3xl"
        >
          <SheetBody open={open}>
            <Dialog.Title className="font-display text-xl font-semibold">{title}</Dialog.Title>
            <Dialog.Description
              className={hideDescription ? "sr-only" : "mt-2 text-sm text-muted-foreground"}
            >
              {description}
            </Dialog.Description>
            <div className="mt-5 flex flex-col gap-3">{children}</div>
          </SheetBody>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ErrorList({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  const shown = errors.slice(0, 12);
  return (
    <div
      role="alert"
      className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm"
    >
      <p className="font-semibold text-destructive">Nie udało się wczytać danych</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-foreground">
        {shown.map((e, i) => (
          <li key={i} className="break-words">
            {e}
          </li>
        ))}
      </ul>
      {errors.length > shown.length ? (
        <p className="mt-2 text-muted-foreground">
          …oraz {errors.length - shown.length} kolejnych błędów.
        </p>
      ) : null}
    </div>
  );
}
