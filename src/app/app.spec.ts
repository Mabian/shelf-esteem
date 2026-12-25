import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { LibraryService } from './library.service';
import { exportFile } from './testing';

describe('App routes', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  const url = () => TestBed.inject(Router).url;

  async function choose(page: HTMLElement, file: File) {
    const input = page.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    input.dispatchEvent(new Event('change'));
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  it('starts with the import, also for shelf links from before', async () => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('Shelf Esteem');
    expect(page.querySelector('a[target]')?.getAttribute('href')).toBe(
      'https://www.goodreads.com/review/import',
    );

    for (const old of [
      '/shelf',
      '/shelf/123-cooluser?bookcase=oak',
      '/shelf/123-cooluser/book/1',
    ]) {
      await harness.navigateByUrl(old);
      expect(url().split('?')[0]).toBe('/');
    }
  });

  it('opens the shelf once a file is chosen', async () => {
    const harness = await RouterTestingHarness.create('/');
    await choose(harness.routeNativeElement as HTMLElement, exportFile('111', '222'));
    await harness.fixture.whenStable();
    expect(url()).toBe('/shelf');
    const shelf = harness.routeNativeElement as HTMLElement;
    expect(shelf.querySelector('h1')?.textContent).toContain('2 books');
    expect(shelf.querySelectorAll('.shelf-book')).toHaveLength(2);
  });

  it('explains what is wrong with another file', async () => {
    const harness = await RouterTestingHarness.create('/');
    const page = harness.routeNativeElement as HTMLElement;
    await choose(page, new File(['Date,Amount'], 'bank-statement.csv'));
    await harness.fixture.whenStable();
    expect(url()).toBe('/');
    expect(page.querySelector('[role=alert]')?.textContent).toContain('bank-statement.csv');
  });

  it('skips the import when there are books already', async () => {
    await TestBed.inject(LibraryService).import(exportFile('111'));
    await RouterTestingHarness.create('/');
    expect(url()).toBe('/shelf');
  });
});
