// Angles grow clockwise from twelve o'clock.
export function angleAt(x: number, y: number) {
  return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
}
export function minutesAt(angle: number) {
  const offset = angle >= 180 ? angle - 360 : angle;
  return Math.max(1, Math.min(120, Math.round((offset + 150) / 2.5)));
}
