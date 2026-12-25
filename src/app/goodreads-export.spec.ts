import { NotAnExportError, parseGoodreadsExport } from './goodreads-export';

const HEADER =
  'Book Id,Title,Author,Author l-f,Additional Authors,ISBN,ISBN13,My Rating,Average Rating,Publisher,Binding,Number of Pages,Year Published,Original Publication Year,Date Read,Date Added,Bookshelves,Bookshelves with positions,Exclusive Shelf,My Review,Spoiler,Private Notes,Read Count,Owned Copies';
const LONG_SHIPS =
  '10081041,The Long Ships,Frans G.  Bengtsson,"Bengtsson, Frans G.",,"=""1590173465""","=""9781590173466""",5,4.38,NYRB,Paperback,528,2010,1941,2026/08/18,2026/09/11,"adventure, norway","adventure (#1), norway (#2)",read,"Loved it,\n""truly"" a saga",,secret,1,0';
const NO_READ_DATE =
  '1,Unrated,Anon,Anon,,"=""""","=""""",0,0.0,,Kindle Edition,,,,,2025/03/01,,,read,,,,1,0';
const WANTED =
  '2,Wanted,Anon,Anon,,"=""""","=""""",0,3.5,,,100,,,,2025/03/01,to-read,to-read (#1),to-read,,,,0,0';

function parse(...rows: string[]) {
  return parseGoodreadsExport([HEADER, ...rows].join('\n'));
}

describe('parseGoodreadsExport', () => {
  it('reads a book, without the review and private notes', () => {
    expect(parse(LONG_SHIPS)).toEqual([
      {
        id: '10081041',
        title: 'The Long Ships',
        author: 'Frans G. Bengtsson',
        isbn: '9781590173466',
        pages: 528,
        rating: 5,
        read: new Date(2026, 7, 18, 12),
        averageRating: 4.38,
        published: 1941,
        shelves: ['adventure', 'norway'],
      },
    ]);
  });

  it('falls back to the date added, and copes with missing details', () => {
    const [book] = parse(NO_READ_DATE);
    expect(book.read).toEqual(new Date(2025, 2, 1, 12));
    expect(book.isbn).toBeUndefined();
    expect(book.published).toBeUndefined();
    expect(book.shelves).toEqual([]);
    expect(book.pages).toBe(0);
    expect(book.rating).toBe(0);
  });

  it('takes only the read shelf, and keeps reading after a review with line breaks', () => {
    expect(parse(LONG_SHIPS, WANTED, NO_READ_DATE).map((book) => book.id)).toEqual([
      '10081041',
      '1',
    ]);
  });

  it('copes with a byte order mark, Windows line ends and a trailing line', () => {
    const csv = `\uFEFF${[HEADER, NO_READ_DATE].join('\r\n')}\r\n`;
    expect(parseGoodreadsExport(csv)).toHaveLength(1);
  });

  it('rejects any other file', () => {
    expect(() => parseGoodreadsExport('Date,Amount\n2026-01-01,5')).toThrow(NotAnExportError);
    expect(() => parseGoodreadsExport('')).toThrow(NotAnExportError);
  });
});
