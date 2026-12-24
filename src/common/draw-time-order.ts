import { APP_TIME_ZONE_OFFSET } from '../config/database.config';

export interface DrawTimed {
  id: number;
  gameType: string;
  groupName: string | null;
  drawInterval: number;
  scheduledDrawTime: Date | string | null;
}

const DAY_SEC = 86400;

const offsetSec = (() => {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(APP_TIME_ZONE_OFFSET);
  if (!m) return 0;
  const sec = Number(m[2]) * 3600 + Number(m[3]) * 60;
  return m[1] === '-' ? -sec : sec;
})();

export const drawTimeKey = (g: DrawTimed): [number, number] => {
  if (g.drawInterval > 0) return [1, g.drawInterval];
  if (g.scheduledDrawTime) {
    const ms = new Date(g.scheduledDrawTime).getTime();
    if (!Number.isNaN(ms)) {
      const local = Math.floor(ms / 1000) + offsetSec;
      return [0, ((local % DAY_SEC) + DAY_SEC) % DAY_SEC];
    }
  }
  return [2, 0];
};

const compareKeys = (a: DrawTimed, b: DrawTimed) => {
  const ka = drawTimeKey(a);
  const kb = drawTimeKey(b);
  return ka[0] - kb[0] || ka[1] - kb[1];
};

export const sortByDrawTime = <T extends DrawTimed>(games: T[]): T[] =>
  [...games].sort(compareKeys);

export const sortByDrawTimeWithinGroups = <T extends DrawTimed>(
  games: T[],
): T[] => {
  const groupOf = (g: T) => `${g.gameType}|${g.groupName?.trim() ?? ''}`;
  const rank = new Map<string, number>();
  for (const g of games) {
    const key = groupOf(g);
    if (!rank.has(key)) rank.set(key, rank.size);
  }
  return [...games].sort(
    (a, b) =>
      (rank.get(groupOf(a)) ?? 0) - (rank.get(groupOf(b)) ?? 0) ||
      compareKeys(a, b),
  );
};
