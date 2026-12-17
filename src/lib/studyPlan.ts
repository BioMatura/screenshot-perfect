// Accept the block order from older local saves and backup files.
export function validOrder(order: unknown): order is number[] {
  return (
    Array.isArray(order) &&
    order.length === 8 &&
    [11, 12, 13, 14, 15, 16, 17, 18].every((id) => order.includes(id))
  );
}
