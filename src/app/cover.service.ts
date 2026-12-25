import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface Cover {
  coverUrl: string;
  thumbnailUrl: string;
}

export interface CoverSearch {
  /** The covers found, by ISBN */
  covers: Map<string, Cover>;
  /** False when Open Library failed before every ISBN was looked up */
  complete: boolean;
}

const BATCH_SIZE = 50;
// Of this many books, Open Library practically always knows one
const SUSPICIOUS_WHEN_EMPTY = 5;

/**
 * Finds covers on Open Library. Asking for the image by ISBN directly would be simpler, but is
 * limited to 100 books per 5 minutes. Images requested by cover ID, as returned here, are not.
 */
@Service()
export class CoverService {
  private readonly http = inject(HttpClient);

  async find(isbns: string[]): Promise<CoverSearch> {
    const covers = new Map<string, Cover>();
    // One batch after the other, to go easy on a free service
    for (let i = 0; i < isbns.length; i += BATCH_SIZE) {
      const batch = isbns.slice(i, i + BATCH_SIZE);
      const found = await this.lookUp(batch).catch(() => undefined);
      if (!found) {
        return { covers, complete: false };
      }
      for (const isbn of batch) {
        const thumbnailUrl = found[`ISBN:${isbn}`]?.thumbnail_url;
        if (thumbnailUrl) {
          covers.set(isbn, { thumbnailUrl, coverUrl: thumbnailUrl.replace(/-S\.jpg$/, '-L.jpg') });
        }
      }
    }
    return { covers, complete: true };
  }

  private async lookUp(isbns: string[]): Promise<Record<string, { thumbnail_url?: string }>> {
    const found = await firstValueFrom(
      this.http.get<Record<string, { thumbnail_url?: string }>>(
        'https://openlibrary.org/api/books',
        { params: { bibkeys: isbns.map((isbn) => `ISBN:${isbn}`).join(','), format: 'json' } },
      ),
    );
    // When its search is overloaded, Open Library answers as if it knew none of the books
    if (isbns.length >= SUSPICIOUS_WHEN_EMPTY && Object.keys(found).length === 0) {
      throw new Error('Open Library returned nothing');
    }
    return found;
  }
}
