export interface Book {
  id: string;
  title: string;
  author: string;
  /** Missing for many e-books and audiobooks. Covers are found by it. */
  isbn?: string;
  /** 0 when Goodreads has no page count. */
  pages: number;
  /** The user's own rating */
  rating: number;
  /** When the user read the book, or added it to the shelf if no read date was entered. */
  read: Date;
  /** The Goodreads community average, 0 when nobody rated it */
  averageRating: number;
  /** Year of first publication, undefined when Goodreads does not know it. */
  published?: number;
  /** The user's own shelf tags besides "read" */
  shelves: string[];
  /** Missing until the cover has been looked up, and when there is none. */
  coverUrl?: string;
  thumbnailUrl?: string;
}
