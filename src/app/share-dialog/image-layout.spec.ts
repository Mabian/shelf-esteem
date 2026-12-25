import { Book } from '../book';
import { ShelfGroup } from '../shelf-page/shelf-groups';
import { layOut, ROW_HEIGHT, ShelfItem } from './image-layout';

function group(label: string, count: number, pages = 350): ShelfGroup {
  const books = Array.from({ length: count }, (_, i) => ({ id: `${label}-${i}`, pages }) as Book);
  return { label, books };
}

const idsOf = (row: ShelfItem[]) => row.map((item) => ('book' in item ? item.book.id : item.label));

describe('layOut', () => {
  it('places every book once and in order', () => {
    const groups = [group('2026', 40), group('2025', 60), group('2024', 1)];
    const placed = layOut(groups, false).rows.flatMap(idsOf);
    expect(placed).toEqual(groups.flatMap((g) => [g.label, ...g.books.map((book) => book.id)]));
  });

  it('makes the bookcase wider the more books there are, so it keeps its shape', () => {
    const small = layOut([group('2026', 60)], false);
    const big = layOut([group('2026', 900)], false);
    expect(big.width).toBeGreaterThan(small.width);
    expect((big.rows.length * ROW_HEIGHT) / big.width).toBeLessThanOrEqual(1.3);
  });

  it('never leaves a divider at the end of a shelf without its first book', () => {
    for (let count = 1; count < 60; count++) {
      const { rows } = layOut([group('2026', count), group('2025', 3)], false);
      for (const row of rows.filter((r) => r.length > 0)) {
        expect('book' in row[row.length - 1]).toBe(true);
      }
    }
  });

  it('starts a new shelf per group when asked to, without widening for nothing', () => {
    const groups = Array.from({ length: 12 }, (_, i) => group(`${2026 - i}`, 2));
    const { rows, width } = layOut(groups, true);
    expect(rows.map((row) => idsOf(row)[0])).toEqual(groups.map((g) => g.label));
    expect(width).toBe(layOut([group('2026', 1)], false).width);
  });

  it('keeps a second shelf for a handful of books', () => {
    expect(layOut([group('2026', 1)], false).rows).toHaveLength(2);
  });
});
