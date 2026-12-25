import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  resource,
  signal,
  viewChild,
} from '@angular/core';
import { CoverColorService, Rgb } from '../cover-color.service';
import { ShelfGroup } from '../shelf-page/shelf-groups';
import { layOut } from './image-layout';
import { drawShelfImage } from './shelf-image';

const INVITATION = 'Want to make your own?';

@Component({
  selector: 'app-share-dialog',
  templateUrl: './share-dialog.html',
  styleUrl: './share-dialog.scss',
})
export class ShareDialog {
  private readonly coverColorService = inject(CoverColorService);
  private readonly host: Element = inject(ElementRef).nativeElement;

  readonly groups = input.required<ShelfGroup[]>();
  readonly newShelfPerGroup = input(false);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly isOpen = signal(false);
  protected readonly shareFailed = signal(false);

  private readonly appUrl = document.baseURI;

  // Drawn before the share button can be pressed: browsers only open the share menu right after a
  // click. Drawn again when covers arrive while the dialog is open.
  protected readonly image = resource({
    params: () =>
      this.isOpen() ? { groups: this.groups(), breaks: this.newShelfPerGroup() } : undefined,
    loader: async ({ params: { groups, breaks } }) => {
      const books = groups.flatMap((group) => group.books);
      const blob = await drawShelfImage(
        {
          title: 'My shelf',
          count: `${books.length} ${books.length === 1 ? 'book' : 'books'}`,
          invitation: INVITATION,
          address: this.appUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''),
          layout: layOut(groups, breaks),
          colors: await this.colorsOf(groups),
        },
        this.host,
      );
      return new File([blob], 'my-shelf.jpg', { type: blob.type });
    },
  });
  protected readonly imageUrl = signal<string | undefined>(undefined);
  protected readonly canShare = computed(
    () => this.image.hasValue() && !!navigator.canShare?.({ files: [this.image.value()] }),
  );

  constructor() {
    effect((onCleanup) => {
      const url = this.image.hasValue() ? URL.createObjectURL(this.image.value()) : undefined;
      this.imageUrl.set(url);
      onCleanup(() => url && URL.revokeObjectURL(url));
    });
  }

  open(): void {
    this.shareFailed.set(false);
    this.isOpen.set(true);
    this.dialog().nativeElement.showModal();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected async share(): Promise<void> {
    this.shareFailed.set(false);
    try {
      // The link is part of the text, as many apps drop a separate URL when there is a file
      await navigator.share({
        files: [this.image.value()!],
        text: `My bookshelf. ${INVITATION} ${this.appUrl}`,
      });
    } catch (error) {
      // Closing the share menu without picking an app is no failure
      this.shareFailed.set((error as Error).name !== 'AbortError');
    }
  }

  private async colorsOf(groups: ShelfGroup[]): Promise<Map<string, Rgb>> {
    const colors = new Map<string, Rgb>();
    await Promise.all(
      groups
        .flatMap((group) => group.books)
        .map(async (book) => {
          const color =
            book.thumbnailUrl &&
            (await this.coverColorService.colorOf(book.thumbnailUrl).catch(() => undefined));
          if (color) {
            colors.set(book.id, color);
          }
        }),
    );
    return colors;
  }
}
