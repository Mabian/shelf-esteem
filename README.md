# Shelf Esteem

A virtual bookshelf for your Goodreads books. Export your library from Goodreads, drop the CSV file
onto Shelf Esteem, and it puts every book you have read on a drawn bookcase, newest first, with a
divider for each year. Each spine takes its color from the book's cover.
Hover a book to tip it out of the shelf, click it to see its cover large. The bookcase comes in
Walnut, Oak, Lavender and White. "Share shelf" draws the whole bookcase as one picture to send to friends,
with the address of the app on it.

Pages:

- `/`: import your Goodreads library
- `/shelf`: the bookcase
- `/shelf/book/<book-id>`: one opened book

## Where the books come from

Goodreads retired its RSS feeds in October 2026, so the books come from the library export at
`goodreads.com/review/import`. The file is read in the browser and never uploaded. The books on the
"read" shelf are kept in the browser's local storage, reviews and private notes are left out.

The export has no covers. They come from [Open Library](https://openlibrary.org/), looked up by ISBN.
Books without an ISBN, which includes many e-books and audiobooks, get a plain spine.

## Local development

```bash
pnpm install
pnpm start
```

Then open `http://localhost:4200/`.

## Tests

```bash
pnpm test
```

Unit tests run with [Vitest](https://vitest.dev/) through the Angular CLI.

## Building

```bash
pnpm build
```

The build output goes to `dist/`.

## Deployment

The app is served from GitHub Pages at `https://mabian.github.io/shelf-esteem/`. Every push to
`main` builds and deploys it (`.github/workflows/deploy.yml`). The path it is served under is
`BASE_HREF` in that workflow.
