import { SlatProductView } from './game-config.types';

export const DEFAULT_SLOT_TICKET_LIMIT = 50;
export const MAX_SLOT_TICKET_LIMIT = 100000;

export function slotTicketLimit(
  product: Pick<SlatProductView, 'maxTicketsPerUser'>,
): number {
  const raw = product.maxTicketsPerUser;
  if (raw === undefined || raw === null) return DEFAULT_SLOT_TICKET_LIMIT;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0
    ? Math.floor(n)
    : DEFAULT_SLOT_TICKET_LIMIT;
}

export function countSlotTickets(
  orders: { betContent: unknown; quantity: number }[],
): Map<number, number> {
  const counts = new Map<number, number>();
  for (const order of orders) {
    const content = order.betContent as { slatProductId?: unknown } | null;
    const id = Number(content?.slatProductId);
    if (content?.slatProductId == null || !Number.isFinite(id)) continue;
    counts.set(
      id,
      (counts.get(id) ?? 0) + Math.max(1, Number(order.quantity) || 1),
    );
  }
  return counts;
}

export function findSlotLimitBreach(
  products: SlatProductView[],
  requested: Map<number, number>,
  existing: Map<number, number>,
): string | null {
  for (const [productId, wanted] of requested) {
    const product = products.find((p) => p.id === productId);
    if (!product) continue;
    const limit = slotTicketLimit(product);
    if (limit <= 0) continue;
    const already = existing.get(productId) ?? 0;
    if (already + wanted <= limit) continue;
    const name = product.title?.trim() || 'this slot';
    const left = Math.max(0, limit - already);
    return left > 0
      ? `${name}: maximum ${limit} tickets per draw. You already have ${already}, so you can buy ${left} more.`
      : `${name}: you have reached the maximum of ${limit} tickets for this draw.`;
  }
  return null;
}
