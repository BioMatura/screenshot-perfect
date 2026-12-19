import { afterEach, expect, it } from "vitest";
import { cleanup, render, fireEvent, screen } from "@testing-library/react";
import { StudyHelp } from "@/components/StudyTips";
afterEach(cleanup);
it("otwiera porady na żądanie i pozwala wrócić do lekcji", () => {
  render(<StudyHelp />);
  const tap = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
  expect(screen.queryByRole("dialog")).toBeNull();
  tap(/Jak się uczyć/);
  expect(screen.getByRole("dialog")).toBeVisible();
  expect(screen.queryByText(/Zacznij od Gemini/)).toBeNull();
  tap(/Jak zrobić lekcję/);
  tap(/Który czat/);
  expect(screen.getByText(/Zacznij od Gemini/)).toBeVisible();
  tap(/Przykładowa sesja/);
  expect(screen.getByText(/Ustaw 25 minut/)).toBeVisible();
  tap(/^Zamknij$/);
  expect(screen.queryByRole("dialog")).toBeNull();
});
