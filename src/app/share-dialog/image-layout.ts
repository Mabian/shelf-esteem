import { Book } from '../book';
import { spineWidth } from '../shelf-book/spine';
import { ShelfGroup } from '../shelf-page/shelf-groups';

export const ROW_HEIGHT = 178;
export const DIVIDER_WIDTH = 46;
const GAP = 3;

const MIN_WIDTH = 420;
const WIDTH_STEP = 20;
const MIN_ROWS = 2;
// Height to width of the books on the picture. Upright, so it fills a phone screen in a chat
const MAX_RATIO = 1.3;

export type ShelfItem = { x: number } & ({ book: Book } | { label: string; count: number });

export interface ImageLayout {
  /** Width of the space for books, in CSS pixels */
  width: number;
  rows: ShelfItem[][];
}

/**
 * Places every book for the picture. Unlike the page, whose shelves are as wide as the screen, the
 * bookcase gets wider the more books there are, so it never turns into an endless strip.
 */
export function layOut(groups: ShelfGroup[], newRowPerGroup: boolean): ImageLayout {
  let width = MIN_WIDTH;
  let rows = fillRows(groups, newRowPerGroup, width);
  const fewestRows = newRowPerGroup ? groups.length : 1;
  while (rows.length > fewestRows && (rows.length * ROW_HEIGHT) / width > MAX_RATIO) {
    width += WIDTH_STEP;
    rows = fillRows(groups, newRowPerGroup, width);
  }
  while (rows.length < MIN_ROWS) {
    rows.push([]);
  }
  return { width, rows };
}

function fillRows(groups: ShelfGroup[], newRowPerGroup: boolean, width: number): ShelfItem[][] {
  const rows: ShelfItem[][] = [[]];
  let x = 0;
  const startRow = () => {
    rows.push([]);
    x = 0;
  };
  groups.forEach((group, index) => {
    if (newRowPerGroup && index > 0) {
      startRow();
    }
    if (group.label) {
      // A divider never stands at the end of a shelf without its first book
      if (x + DIVIDER_WIDTH + GAP + spineWidth(group.books[0].pages) > width) {
        startRow();
      }
      rows[rows.length - 1].push({ x, label: group.label, count: group.books.length });
      x += DIVIDER_WIDTH + GAP;
    }
    for (const book of group.books) {
      const bookWidth = spineWidth(book.pages);
      if (x + bookWidth > width) {
        startRow();
      }
      rows[rows.length - 1].push({ x, book });
      x += bookWidth + GAP;
    }
  });
  return rows;
}
