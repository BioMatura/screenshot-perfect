import { describe, it, expect } from "vitest";
import { angleAt, startMinutes, turnMinutes } from "@/lib/dial";
describe("Tarcza minutnika", () => {
  it("mierzy kąt od góry zgodnie z ruchem wskazówek", () => {
    expect([angleAt(0, -1), angleAt(1, 0), angleAt(0, 1), angleAt(-1, 0)]).toEqual([
      0, 90, 180, 270,
    ]);
  });
  it("liczy dwa obroty po 60 minut i pozwala cofnąć oba", () => {
    let total = startMinutes(25, 0);
    for (let i = 1; i <= 720; i++) {
      total = turnMinutes(total, (i - 1) % 360, i % 360);
      expect(total).toBeCloseTo(i / 6);
    }
    for (let i = 720; i > 0; i--) {
      total = turnMinutes(total, i % 360, (i - 1) % 360);
      expect(total).toBeCloseTo((i - 1) / 6);
    }
  });
  it("wznawia obrót po puszczeniu na godzinie 12 i nie przeskakuje na końcach", () => {
    expect(turnMinutes(startMinutes(60, 0), 0, 90)).toBe(75);
    expect(turnMinutes(startMinutes(60, 0), 0, 354)).toBe(59);
    expect(turnMinutes(120, 0, 6)).toBe(120);
    expect(turnMinutes(0, 0, 354)).toBe(0);
    expect(startMinutes(75, 90)).toBe(75);
    expect(startMinutes(25, 90)).toBe(15);
  });
});
