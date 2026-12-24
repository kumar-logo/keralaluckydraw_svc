import {
  DrawTimed,
  drawTimeKey,
  sortByDrawTime,
  sortByDrawTimeWithinGroups,
} from './draw-time-order';

let nextId = 1;
const daily = (groupName: string, hhmm: string, day = '23'): DrawTimed => ({
  id: nextId++,
  gameType: 'three_digit',
  groupName,
  drawInterval: 0,
  scheduledDrawTime: new Date(`2026-12-${day}T${hhmm}:00+05:30`),
});
const quick = (
  groupName: string | null,
  sec: number,
  gameType = 'three_digit',
): DrawTimed => ({
  id: nextId++,
  gameType,
  groupName,
  drawInterval: sec,
  scheduledDrawTime: null,
});
const times = (list: DrawTimed[]) =>
  list.map((g) => {
    const [kind, v] = drawTimeKey(g);
    return kind === 0
      ? `${g.groupName} ${String(Math.floor(v / 3600)).padStart(2, '0')}:${String((v / 60) % 60).padStart(2, '0')}`
      : `${g.groupName ?? g.gameType} ${v}s`;
  });

describe('draw time order', () => {
  it('uses the India time of day, whatever the date of the next draw', () => {
    expect(drawTimeKey(daily('A', '15:02'))).toEqual([0, 15 * 3600 + 2 * 60]);
    expect(drawTimeKey(daily('A', '15:02', '24'))).toEqual([
      0,
      15 * 3600 + 2 * 60,
    ]);
    expect(drawTimeKey(daily('A', '00:30'))).toEqual([0, 30 * 60]);
    expect(drawTimeKey(quick('Q', 180))).toEqual([1, 180]);
    expect(
      drawTimeKey({ ...daily('A', '10:00'), scheduledDrawTime: null }),
    ).toEqual([2, 0]);
  });

  it('keeps each group in place and sorts its games by draw time', () => {
    const list = [
      daily('KL DEAR 3DIGIT', '12:56'),
      daily('KL DEAR 3DIGIT', '17:56'),
      daily('KL DEAR 3DIGIT', '19:56'),
      daily('Goa King', '16:55'),
      daily('Goa King', '20:55'),
      daily('KL DEAR 3DIGIT', '15:02'),
      daily('Goa King', '11:55'),
      quick('Quick 3D', 300),
      quick('Quick 3D', 180),
    ];
    expect(times(sortByDrawTimeWithinGroups(list))).toEqual([
      'KL DEAR 3DIGIT 12:56',
      'KL DEAR 3DIGIT 15:02',
      'KL DEAR 3DIGIT 17:56',
      'KL DEAR 3DIGIT 19:56',
      'Goa King 11:55',
      'Goa King 16:55',
      'Goa King 20:55',
      'Quick 3D 180s',
      'Quick 3D 300s',
    ]);
  });

  it('keeps the original order for equal times, so the first K3 game stays first', () => {
    const list = [
      quick(null, 60, 'k3'),
      quick(null, 180, 'k3'),
      quick(null, 60, 'race'),
      quick(null, 60, 'race'),
    ];
    const ids = list.map((g) => g.id);
    expect(sortByDrawTimeWithinGroups(list).map((g) => g.id)).toEqual(ids);
  });

  it('sorts a flat list: daily draws by time of day, then quick games by interval', () => {
    const list = [
      quick('Quick 3D', 300),
      daily('Manipur', '18:55'),
      daily('KL DEAR 3DIGIT', '12:56'),
      quick('Quick 3D', 180),
      daily('Goa King', '11:55'),
    ];
    expect(times(sortByDrawTime(list))).toEqual([
      'Goa King 11:55',
      'KL DEAR 3DIGIT 12:56',
      'Manipur 18:55',
      'Quick 3D 180s',
      'Quick 3D 300s',
    ]);
  });
});
