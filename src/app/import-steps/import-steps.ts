import { Component, inject, output, signal } from '@angular/core';
import { NotAnExportError } from '../goodreads-export';
import { LibraryService, NoReadBooksError } from '../library.service';

const EXPORT_PAGE = 'www.goodreads.com/review/import';
const POPUP_WIDTH = 520;
const POPUP_HEIGHT = 720;

@Component({
  selector: 'app-import-steps',
  templateUrl: './import-steps.html',
  styleUrl: './import-steps.scss',
  host: {
    '(document:dragover)': 'onDragOver($event)',
    '(document:dragleave)': 'onDragLeave($event)',
    '(document:drop)': 'onDrop($event)',
  },
})
export class ImportSteps {
  private readonly libraryService = inject(LibraryService);

  readonly imported = output<void>();

  /** True while a file is dragged over the page, all of which accepts the drop */
  readonly dragging = signal(false);
  protected readonly goodreadsOpened = signal(false);
  protected readonly error = signal<{ title: string; text: string } | undefined>(undefined);

  protected readonly exportUrl = `https://${EXPORT_PAGE}`;
  // Android hands Goodreads links to the Goodreads app, which cannot download the export. This link
  // names Chrome as the app to open it, so it is only offered there.
  protected readonly chromeUrl = isAndroidChrome()
    ? `intent://${EXPORT_PAGE}#Intent;scheme=https;package=com.android.chrome;end`
    : undefined;

  /** Opens a small window beside the page. Phones, and blocked popups, follow the link to a tab. */
  protected openGoodreads(event: MouseEvent): void {
    this.goodreadsOpened.set(true);
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    const left = window.screenX + Math.max(0, window.outerWidth - POPUP_WIDTH - 40);
    const top = window.screenY + 80;
    const popup = window.open(
      this.exportUrl,
      'goodreads-export',
      `popup,width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${left},top=${top}`,
    );
    if (popup) {
      event.preventDefault();
      popup.focus();
    }
  }

  protected onFileChosen(input: HTMLInputElement): void {
    const file = input.files?.[0];
    // Cleared, so choosing the same file again after an error is noticed too
    input.value = '';
    if (file) {
      this.importFile(file);
    }
  }

  protected onDragOver(event: DragEvent): void {
    if (event.dataTransfer?.types.includes('Files')) {
      // Without this, the browser opens the dropped file instead
      event.preventDefault();
      this.dragging.set(true);
    }
  }

  protected onDragLeave(event: DragEvent): void {
    // Also fires between elements on the page, only leaving the window has no related target
    if (!event.relatedTarget) {
      this.dragging.set(false);
    }
  }

  protected onDrop(event: DragEvent): void {
    this.dragging.set(false);
    const file = event.dataTransfer?.files[0];
    if (file) {
      event.preventDefault();
      this.importFile(file);
    }
  }

  private async importFile(file: File): Promise<void> {
    this.error.set(undefined);
    try {
      await this.libraryService.import(file);
      this.imported.emit();
    } catch (error) {
      this.error.set(describe(error, file.name));
    }
  }
}

function describe(error: unknown, fileName: string): { title: string; text: string } {
  if (error instanceof NotAnExportError) {
    return {
      title: 'That is not a Goodreads export',
      text: `“${fileName}” has no Goodreads books in it. Look for a file called goodreads_library_export.csv.`,
    };
  }
  if (error instanceof NoReadBooksError) {
    return {
      title: 'No books on your “read” shelf yet',
      text: 'The export is fine, but none of its books are marked as read on Goodreads.',
    };
  }
  return { title: 'Could not read the file', text: `Please try “${fileName}” again.` };
}

// Other Android browsers name themselves next to "Chrome", which they are all built on
function isAndroidChrome(): boolean {
  const agent = navigator.userAgent;
  return /Android.*Chrome\//.test(agent) && !/SamsungBrowser|EdgA|OPR|; wv\)/.test(agent);
}
