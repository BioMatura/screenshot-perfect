import { describe, it, expect } from "vitest";
import { angleAt, minutesAt } from "@/lib/dial";
describe("Tarcze", () => {
  it("mierzy kąt od góry zgodnie z ruchem wskazówek", () => {
    expect([angleAt(0, -1), angleAt(1, 0), angleAt(0, 1), angleAt(-1, 0)]).toEqual([
      0, 90, 180, 270,
    ]);
  });
  it("pozwala ustawić każdą minutę od 1 do 120", () => {
    for (let m = 1; m <= 120; m++) {
      const angle = ((m * 2.5 - 150) * Math.PI) / 180;
      expect(minutesAt(angleAt(Math.sin(angle), -Math.cos(angle)))).toBe(m);
    }
    expect(minutesAt(181)).toBe(1);
    expect(minutesAt(179)).toBe(120);
  });
});
