import { Book } from './book';

export class NotAnExportError extends Error {}

const REQUIRED_COLUMNS = ['Book Id', 'Title', 'Author', 'Exclusive Shelf', 'Date Added'];

/**
 * The books on the "read" shelf of a Goodreads library export. Reviews and private notes are in the
 * file as well, they are left out on purpose.
 */
export function parseGoodreadsExport(csv: string): Book[] {
  const [header, ...rows] = parseCsv(csv.replace(/^\uFEFF/, ''));
  if (!header || !REQUIRED_COLUMNS.every((column) => header.includes(column))) {
    throw new NotAnExportError();
  }
  return rows
    .map((row) => (column: string) => row[header.indexOf(column)]?.trim() ?? '')
    .filter((text) => text('Exclusive Shelf') === 'read' && text('Book Id') !== '')
    .map(parseBook);
}

function parseBook(text: (column: string) => string): Book {
  return {
    id: text('Book Id'),
    title: singleSpaced(text('Title')),
    author: singleSpaced(text('Author')),
    isbn: isbn(text('ISBN13')) ?? isbn(text('ISBN')),
    pages: Number(text('Number of Pages')) || 0,
    rating: Number(text('My Rating')) || 0,
    read: parseDate(text('Date Read')) ?? parseDate(text('Date Added')) ?? new Date(),
    averageRating: Number(text('Average Rating')) || 0,
    published: Number(text('Original Publication Year')) || undefined,
    shelves: text('Bookshelves')
      .split(',')
      .map((shelf) => shelf.trim())
      .filter((shelf) => shelf !== '' && shelf !== 'read'),
  };
}

// Goodreads pads some author names, e.g. "J.K.  Rowling"
function singleSpaced(text: string): string {
  return text.replace(/\s+/g, ' ');
}

// Written as ="9780593135204", so spreadsheets do not turn it into a number
function isbn(text: string): string | undefined {
  return text.replace(/[^\dX]/gi, '') || undefined;
}

// Noon, so the day stays the same when the saved shelf is opened in a nearby time zone
function parseDate(text: string): Date | undefined {
  const match = text.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  return match ? new Date(+match[1], +match[2] - 1, +match[3], 12) : undefined;
}

// Reviews may hold commas, quotes and line breaks, so splitting the text would not do
function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const endRow = () => {
    row.push(field);
    if (row.length > 1 || field !== '') {
      rows.push(row);
    }
    row = [];
    field = '';
  };
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted) {
      if (char !== '"') {
        field += char;
      } else if (csv[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = false;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      endRow();
    } else if (char !== '\r') {
      field += char;
    }
  }
  endRow();
  return rows;
}
