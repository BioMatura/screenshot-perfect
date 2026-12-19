import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, fireEvent } from "@testing-library/react";
import { StudyNote } from "@/components/StudyNote";
import { StudyText } from "@/components/StudyText";
import { FlashcardView } from "@/components/exercises";

afterEach(cleanup);
describe("Materiały wizualne", () => {
  it("pokazuje ilustrację dopiero po odsłonięciu karty", () => {
    const view = render(
      <FlashcardView
        item={{
          id: "f",
          front: "Na czym polega model płynnej mozaiki?",
          back: "**Dwuwarstwa** lipidowa.",
        }}
        onDone={() => {}}
      />,
    );
    const card = view.getByRole("button");
    expect(view.queryByRole("img")).toBeNull();
    fireEvent.click(card);
    expect(view.getByRole("img")).toHaveAccessibleName(/Dwuwarstwa/);
    expect(view.getByText("Dwuwarstwa").tagName).toBe("STRONG");
    fireEvent.click(card);
    expect(view.queryByRole("img")).toBeNull();
  });
  it("zachowuje kolejność procesu i wiersze porównania", () => {
    const view = render(<StudyText text={"DNA → mRNA → białko\nA | B\ncecha A | cecha B"} />);
    expect(view.container.textContent).toContain("DNA → mRNA → białko");
    expect(view.getByText("cecha A").parentElement).toHaveTextContent("cecha B");
  });
  it("obsługuje zwykły tekst ze starszej lekcji i nie wykonuje HTML", () => {
    const view = render(
      <StudyNote note={{ heading: "Mapa chloroplastu", body: "1. Stroma\n<img src=x>" }} />,
    );
    expect(view.getByRole("img")).toHaveAccessibleName(/Chloroplast/);
    expect(view.getByText("Stroma", { selector: "span" })).toBeVisible();
    expect(view.getByText("<img src=x>")).toBeVisible();
    expect(view.container.querySelector("img")).toBeNull();
  });
});
