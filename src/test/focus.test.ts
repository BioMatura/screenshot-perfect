import { clockTicks } from "@/lib/clockAudio";
import { describe, expect, it } from "vitest";
import { advance, displayTime, freshFocus, remaining } from "../lib/focus";
import { emptyData } from "../lib/types";
import { parseBackup } from "../lib/validate";

describe("Skupienie", () => {
  const start = Date.parse("2026-12-16T12:00:00Z");
  const running = advance({ ...freshFocus(), minutes: 1, plant: 2 }, "start", start);
  it("zatrzymuje czas na pauzie i nie gubi części sekundy", () => {
    const paused = advance(running, "pause", start + 14500);
    expect(remaining(paused, start + 90000)).toBe(45500);
    const resumed = advance(paused, "start", start + 90000);
    expect(displayTime(remaining(resumed, start + 91000))).toBe("00:45");
    expect(advance(resumed, "expire", start + 135500).garden).toHaveLength(1);
  });
  it("nalicza dokładnie jedno drzewko po powrocie do aplikacji", () => {
    const finished = advance(running, "expire", start + 600000);
    expect(finished.garden).toEqual([{ day: "2026-12-16", minutes: 1, plant: 2 }]);
    expect(advance(finished, "expire", start + 700000)).toEqual(finished);
    expect(advance(finished, "reset", start + 800000).garden).toHaveLength(1);
  });
  it("nie nagradza przerwanej sesji", () => {
    expect(advance(running, "reset", start + 59999).garden).toHaveLength(0);
  });
  it("obsługuje stare i nowe kopie i odrzuca zły czas", () => {
    function parse(data: unknown) {
      return parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data }));
    }
    expect(parse(emptyData()).ok).toBe(true);
    for (const sound of [undefined, "rain", "clock", "other"]) {
      const backup = { ...emptyData(), focus: { ...running, sound } };
      expect(parse(backup).ok).toBe(sound !== "other");
    }
    const data = { ...emptyData(), focus: advance(running, "expire", start + 60000) };
    expect(parse(data)).toEqual({ ok: true, data });
    expect(parse({ ...data, focus: { ...running, minutes: -5 } }).ok).toBe(false);
  });
});

it("tyka co sekundę, z ciszą między uderzeniami i bez przesterowania", () => {
  const samples = clockTicks();
  const rate = 24000;
  expect(samples.length).toBe(2 * rate);
  for (const start of [0, rate]) {
    const click = samples.slice(start, start + rate * 0.04);
    expect(Math.max(...click.map(Math.abs))).toBeCloseTo(0.44);
    expect(samples.slice(start + click.length, start + rate).every((x) => x === 0)).toBe(true);
  }
  expect(samples.slice(0, 100).some((x, i) => x !== samples[rate + i])).toBe(true);
});
