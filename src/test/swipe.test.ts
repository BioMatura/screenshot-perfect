import { describe, expect, it } from "vitest";
import { swipeDirection } from "@/hooks/useSwipe";

describe("Przesuwanie palcem", () => {
  it("pomija ruch pionowy, ukośny i drobne ruchy przy dotknięciu", () => {
    expect(swipeDirection(8, 3, 36)).toBe(0);
    expect(swipeDirection(80, -90, 36)).toBe(0);
    expect(swipeDirection(-80, 55, 36)).toBe(0);
  });
  it("wymaga dłuższego gestu do oceny fiszki niż do zmiany drzewka", () => {
    expect(swipeDirection(-45, 2, 36)).toBe(-1);
    expect(swipeDirection(-45, 2, 64)).toBe(0);
    expect(swipeDirection(90, 10, 64)).toBe(1);
    expect(swipeDirection(-90, -10, 64)).toBe(-1);
  });
});
