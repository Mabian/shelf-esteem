import { inject, Service, signal } from '@angular/core';
import { Book } from './book';
import { CoverService } from './cover.service';
import { parseGoodreadsExport } from './goodreads-export';
import { readStorage, removeStorage, writeStorage } from './storage';

export interface Library {
  books: Book[];
  importedAt: Date;
  /** False until Open Library has been asked for every cover, the next visit asks for the rest */
  coversComplete: boolean;
}

export class NoReadBooksError extends Error {}

const STORAGE_KEY = 'shelf-esteem-library';

/** The imported books. They live in this browser only. */
@Service()
export class LibraryService {
  private readonly coverService = inject(CoverService);

  private readonly current = signal<Library | undefined>(load());
  readonly library = this.current.asReadonly();
  readonly findingCovers = signal(false);
  // The library whose covers were asked for last, an import can overtake a running lookup
  private lookup?: Library;
  /** True from an import until the shelf page's message about it is closed */
  readonly justImported = signal(false);
  /** False when the browser refused to keep the books, so they are gone once the page is closed */
  readonly saved = signal(true);

  constructor() {
    this.findCovers();
  }

  async import(file: File): Promise<void> {
    const books = parseGoodreadsExport(await file.text());
    if (books.length === 0) {
      throw new NoReadBooksError();
    }
    this.update({ books, importedAt: new Date(), coversComplete: false });
    this.justImported.set(true);
    this.findCovers();
  }

  clear(): void {
    this.current.set(undefined);
    removeStorage(STORAGE_KEY);
  }

  // Not awaited by the import: the shelf shows at once, and its spines take on color as they are found
  private async findCovers(): Promise<void> {
    const library = this.current();
    if (!library || library.coversComplete) {
      return;
    }
    this.lookup = library;
    this.findingCovers.set(true);
    // Those found on an earlier visit are not asked for again
    const missing = library.books
      .filter((book) => !book.coverUrl)
      .flatMap((book) => book.isbn ?? []);
    const { covers, complete } = await this.coverService.find([...new Set(missing)]);
    // Another file may have been imported, or the books removed, in the meantime
    if (this.current() === library) {
      this.update({
        ...library,
        books: library.books.map((book) => ({ ...book, ...covers.get(book.isbn ?? '') })),
        coversComplete: complete,
      });
    }
    if (this.lookup === library) {
      this.findingCovers.set(false);
    }
  }

  private update(library: Library): void {
    this.current.set(library);
    this.saved.set(writeStorage(STORAGE_KEY, JSON.stringify(library)));
  }
}

function load(): Library | undefined {
  try {
    const stored = JSON.parse(readStorage(STORAGE_KEY) ?? '') as Library;
    return {
      ...stored,
      importedAt: new Date(stored.importedAt),
      books: stored.books.map((book) => ({ ...book, read: new Date(book.read) })),
    };
  } catch {
    // Nothing stored yet, or nothing readable
    return undefined;
  }
}
