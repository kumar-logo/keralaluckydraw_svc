import { SlatMatchMode } from '../../../common/enums';
import { SlatProductView } from './game-config.types';
import {
  DEFAULT_SLOT_TICKET_LIMIT,
  countSlotTickets,
  findSlotLimitBreach,
  slotTicketLimit,
} from './slot-ticket-limit';

const slot = (id: number, title: string, limit?: number): SlatProductView => ({
  id,
  digitCount: 4,
  price: 10,
  matchMode: SlatMatchMode.Ladder,
  title,
  status: 1,
  maxTicketsPerUser: limit,
  tiers: [],
});

describe('slot ticket limit', () => {
  it('defaults to 50 when a slot has no limit set', () => {
    expect(DEFAULT_SLOT_TICKET_LIMIT).toBe(50);
    expect(slotTicketLimit({})).toBe(50);
    expect(slotTicketLimit({ maxTicketsPerUser: 5 })).toBe(5);
    expect(slotTicketLimit({ maxTicketsPerUser: 0 })).toBe(0);
  });

  it('counts tickets per slot and ignores plain picks', () => {
    const counts = countSlotTickets([
      { betContent: { slatProductId: 1 }, quantity: 3 },
      { betContent: { slatProductId: 1 }, quantity: 2 },
      { betContent: { slatProductId: 2 }, quantity: 4 },
      { betContent: { numbers: '123' }, quantity: 9 },
    ]);
    expect([...counts.entries()]).toEqual([
      [1, 5],
      [2, 4],
    ]);
  });

  it('allows buying up to the limit for each slot separately', () => {
    const products = [slot(1, 'slot 1', 50), slot(2, 'slot 2', 10)];
    const requested = new Map([
      [1, 20],
      [2, 10],
    ]);
    const existing = new Map([[1, 30]]);
    expect(findSlotLimitBreach(products, requested, existing)).toBeNull();
  });

  it('blocks the slot that goes over and says how many are left', () => {
    const products = [slot(1, 'slot 1', 50), slot(2, 'slot 2', 10)];
    const message = findSlotLimitBreach(
      products,
      new Map([
        [1, 1],
        [2, 4],
      ]),
      new Map([[2, 8]]),
    );
    expect(message).toBe(
      'slot 2: maximum 10 tickets per draw. You already have 8, so you can buy 2 more.',
    );
  });

  it('says the limit is reached when nothing is left', () => {
    const message = findSlotLimitBreach(
      [slot(3, 'slot 3', 50)],
      new Map([[3, 1]]),
      new Map([[3, 50]]),
    );
    expect(message).toBe(
      'slot 3: you have reached the maximum of 50 tickets for this draw.',
    );
  });

  it('treats 0 as no limit', () => {
    expect(
      findSlotLimitBreach(
        [slot(4, 'slot 4', 0)],
        new Map([[4, 5000]]),
        new Map(),
      ),
    ).toBeNull();
  });
});
