import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LibraryService, NoReadBooksError } from './library.service';
import { coversFor, exportFile } from './testing';

describe('LibraryService', () => {
  beforeEach(() => {
    localStorage.clear();
    start();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  // Like opening the page anew: services start over, localStorage stays
  function start() {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  }

  function service() {
    return TestBed.inject(LibraryService);
  }

  function coverRequest() {
    return TestBed.inject(HttpTestingController).expectOne(
      (req) => req.url === 'https://openlibrary.org/api/books',
    );
  }

  const settled = () => new Promise((resolve) => setTimeout(resolve));

  it('shows the books at once and adds covers when they are found', async () => {
    await service().import(exportFile('111', '222', ''));
    expect(service().library()?.books).toHaveLength(3);
    expect(service().findingCovers()).toBe(true);

    const request = coverRequest();
    expect(request.request.params.get('bibkeys')).toBe('ISBN:111,ISBN:222');
    request.flush(coversFor('111'));
    await settled();

    expect(service().findingCovers()).toBe(false);
    expect(
      service()
        .library()
        ?.books.map((book) => book.coverUrl),
    ).toEqual(['https://covers.openlibrary.org/b/id/111-L.jpg', undefined, undefined]);
  });

  it('asks for covers in batches', async () => {
    await service().import(exportFile(...Array.from({ length: 60 }, (_, i) => `${i + 100}`)));
    const first = coverRequest();
    expect(first.request.params.get('bibkeys')?.split(',')).toHaveLength(50);
    first.flush(coversFor('100'));
    await settled();
    const second = coverRequest();
    expect(second.request.params.get('bibkeys')?.split(',')).toHaveLength(10);
    second.flush(coversFor('150'));
    await settled();
    expect(service().library()?.coversComplete).toBe(true);
  });

  it('remembers the books and covers on the next visit', async () => {
    await service().import(exportFile('111'));
    coverRequest().flush(coversFor('111'));
    await settled();
    const before = service().library();

    start();
    expect(service().library()).toEqual(before);
    expect(service().library()?.books[0].read).toBeInstanceOf(Date);
  });

  it('looks for the covers again on the next visit when Open Library was out of reach', async () => {
    await service().import(exportFile('111'));
    coverRequest().error(new ProgressEvent('error'));
    await settled();
    expect(service().findingCovers()).toBe(false);
    expect(service().library()?.coversComplete).toBe(false);

    start();
    service();
    coverRequest().flush(coversFor('111'));
    await settled();
    expect(service().library()?.books[0].coverUrl).toBeDefined();
  });

  it('keeps the covers found before Open Library answers with nothing, and asks for the rest later', async () => {
    const isbns = Array.from({ length: 60 }, (_, i) => `${i + 100}`);
    await service().import(exportFile(...isbns));
    coverRequest().flush(coversFor(...isbns.slice(0, 50)));
    await settled();
    coverRequest().flush({});
    await settled();
    expect(service().library()?.coversComplete).toBe(false);
    expect(service().library()?.books[49].coverUrl).toBeDefined();

    start();
    service();
    const request = coverRequest();
    expect(request.request.params.get('bibkeys')?.split(',')).toHaveLength(10);
    request.flush(coversFor(...isbns.slice(50)));
    await settled();
    expect(service().library()?.coversComplete).toBe(true);
    expect(
      service()
        .library()
        ?.books.every((book) => book.coverUrl),
    ).toBe(true);
  });

  it('ignores covers that arrive after the books were removed', async () => {
    await service().import(exportFile('111'));
    const request = coverRequest();
    service().clear();
    request.flush(coversFor('111'));
    await settled();
    expect(service().library()).toBeUndefined();
    expect(localStorage).toHaveLength(0);
  });

  it('keeps the current books when a file has no read ones', async () => {
    await service().import(exportFile('111'));
    coverRequest().flush({});
    await settled();
    await expect(service().import(exportFile())).rejects.toBeInstanceOf(NoReadBooksError);
    expect(service().library()?.books).toHaveLength(1);
  });

  it('starts empty when the stored books are unreadable', () => {
    localStorage.setItem('shelf-esteem-library', '{"books":');
    expect(service().library()).toBeUndefined();
  });
});
