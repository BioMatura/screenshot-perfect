// Angles grow clockwise from twelve o'clock.
export function angleAt(x: number, y: number) {
  return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
}

export function minuteDelta(from: number, to: number) {
  return (((to - from + 540) % 360) - 180) / 6;
}

// Keep fractional minutes until rendering so tiny finger movements accumulate.
export function turnMinutes(total: number, from: number, to: number) {
  return Math.max(0, Math.min(120, total + minuteDelta(from, to)));
}

export function startMinutes(current: number, angle: number) {
  // A slightly imprecise grab of the handle must not change the selected time.
  if (Math.abs(minuteDelta((current % 60) * 6, angle)) < 2) {
    return current === 1 && Math.abs(minuteDelta(0, angle)) < 0.5 ? 0 : current;
  }
  const base = current > 60 ? 60 : 0;
  return base + (Math.abs(minuteDelta(0, angle)) < 0.5 ? 0 : angle / 6);
}
