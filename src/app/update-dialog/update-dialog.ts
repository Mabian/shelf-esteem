import { DatePipe } from '@angular/common';
import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { ImportSteps } from '../import-steps/import-steps';
import { LibraryService } from '../library.service';

@Component({
  selector: 'app-update-dialog',
  imports: [DatePipe, ImportSteps],
  templateUrl: './update-dialog.html',
  styleUrl: './update-dialog.scss',
})
export class UpdateDialog {
  private readonly libraryService = inject(LibraryService);

  readonly importedAt = input.required<Date>();
  readonly removed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  // The steps take files dropped anywhere on the page, so they only exist while the dialog is open
  protected readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected remove(): void {
    this.close();
    this.libraryService.clear();
    this.removed.emit();
  }
}
