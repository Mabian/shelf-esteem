/** A Goodreads export with one read book per ISBN. An empty one stands for a book without. */
export function exportFile(...isbns: string[]): File {
  const rows = isbns.map(
    (isbn, i) => `${i + 1},Book ${i + 1},Ann Author,"=""${isbn}""",read,2026/0${i + 1}/01`,
  );
  const csv = ['Book Id,Title,Author,ISBN13,Exclusive Shelf,Date Added', ...rows].join('\n');
  return new File([csv], 'goodreads_library_export.csv', { type: 'text/csv' });
}

/** The answer of Open Library with a cover for each of the ISBNs */
export function coversFor(...isbns: string[]) {
  return Object.fromEntries(
    isbns.map((isbn) => [
      `ISBN:${isbn}`,
      { thumbnail_url: `https://covers.openlibrary.org/b/id/${isbn}-S.jpg` },
    ]),
  );
}
