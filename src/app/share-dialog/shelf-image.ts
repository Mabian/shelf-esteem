import { Book } from '../book';
import { inkFor, loadImage, Rgb, toCss } from '../cover-color.service';
import {
  spineHeight,
  spineLettering,
  SpineStyle,
  spineStyle,
  spineTitle,
  spineWidth,
  surname,
} from '../shelf-book/spine';
import { DIVIDER_WIDTH, ImageLayout, ROW_HEIGHT } from './image-layout';

// Draws the shelf by hand instead of capturing the page: browsers offer no way to do that which
// also works in Safari. The measures repeat those in shelf-page.scss and shelf-book.scss, the
// colors and textures are read from the page.

export interface ShelfImage {
  title: string;
  count: string;
  invitation: string;
  address: string;
  layout: ImageLayout;
  colors: Map<string, Rgb>;
}

const MARGIN = 28;
const HEADER = 84;
const FOOTER = 132;
// On pictures wider than this, the title and invitation grow along to stay readable in a chat
const LETTERING_WIDTH = 640;
const CASE_TOP = 26;
const CASE_SIDE = 20;
const CASE_BOTTOM = 34;
const SHELF_PADDING = 16;
const PLANK = 24;

const MAX_SCALE = 3;
// Safari on iPhones draws nothing on canvases with more than 16,777,216 pixels
const MAX_PIXELS = 16_000_000;

interface Font {
  weight: number;
  family: string;
  spacing: number;
  uppercase?: boolean;
  italic?: boolean;
}

const DISPLAY = "Fredoka, 'Trebuchet MS', sans-serif";
const BODY = "'DM Sans', system-ui, sans-serif";
const SERIF = "'Playfair Display', Georgia, serif";

const TITLE_FONTS: Record<SpineStyle, Font> = {
  serif: { weight: 700, family: SERIF, spacing: 0.02 },
  classic: {
    weight: 700,
    family: "'Libre Baskerville', Georgia, serif",
    spacing: 0.06,
    uppercase: true,
  },
  condensed: {
    weight: 500,
    family: "Oswald, 'Arial Narrow', sans-serif",
    spacing: 0.05,
    uppercase: true,
  },
  display: { weight: 400, family: "'Bebas Neue', Impact, sans-serif", spacing: 0.06 },
  sans: { weight: 700, family: BODY, spacing: 0.02 },
};
const AUTHOR_FONT: Font = { weight: 500, family: BODY, spacing: 0.08, uppercase: true };
const AUTHOR_SERIF_FONT: Font = { weight: 600, family: SERIF, spacing: 0.02, italic: true };

/** @param page the element that carries the bookcase and room colors as custom properties */
export async function drawShelfImage(image: ShelfImage, page: Element): Promise<Blob> {
  const styles = getComputedStyle(page);
  const color = (name: string) => styles.getPropertyValue(name).trim();
  const [wood, paper] = await Promise.all([
    loadTexture(color('--bookcase-wood')),
    loadTexture(color('--texture-paper')),
    loadFonts(image),
  ]);

  const { rows, width: shelfWidth } = image.layout;
  const innerWidth = shelfWidth + 2 * SHELF_PADDING;
  const caseWidth = innerWidth + 2 * CASE_SIDE;
  const innerHeight = rows.length * ROW_HEIGHT;
  const caseHeight = innerHeight + CASE_TOP + CASE_BOTTOM;
  const width = caseWidth + 2 * MARGIN;
  const enlarged = Math.max(1, width / LETTERING_WIDTH);
  const header = HEADER * enlarged;
  const footer = FOOTER * enlarged;
  const height = header + caseHeight + footer;
  const scale = Math.min(MAX_SCALE, Math.sqrt(MAX_PIXELS / (width * height)));

  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  const context = canvas.getContext('2d')!;
  context.scale(scale, scale);

  const fill = (style: string | CanvasGradient, x: number, y: number, w: number, h: number) => {
    context.fillStyle = style;
    context.fillRect(x, y, w, h);
  };
  const texture = (tile: CanvasImageSource | undefined, tileWidth: number, area: Area) => {
    if (tile) {
      drawTiled(context, tile, tileWidth, area);
    }
  };

  drawRoom();
  drawHeader();
  drawBookcase();
  drawFooter();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be saved'))),
      'image/jpeg',
      0.92,
    ),
  );

  function drawRoom(): void {
    const floorTop = height - footer - 20;
    fill(color('--room-wall'), 0, 0, width, height);
    for (let x = 0; x < width; x += 64) {
      fill('rgb(255 255 255 / 12%)', x, 0, 32, floorTop);
    }
    fill(color('--room-floor'), 0, floorTop, width, height - floorTop);
    for (let y = floorTop + 34; y < height; y += 24) {
      fill('rgb(0 0 0 / 14%)', 0, y, width, 2);
    }
    fill(
      gradient(0, floorTop, 0, floorTop + 60, ['rgb(0 0 0 / 30%)', 'rgb(0 0 0 / 0%)']),
      0,
      floorTop,
      width,
      60,
    );
    // Baseboard
    fill(color('--room-wall'), 0, floorTop, width, 10);
    fill('rgb(255 255 255 / 45%)', 0, floorTop, width, 10);
    fill('rgb(0 0 0 / 25%)', 0, floorTop + 10, width, 2);
  }

  function drawHeader(): void {
    context.save();
    context.translate(MARGIN, 0);
    context.scale(enlarged, enlarged);
    context.textBaseline = 'alphabetic';
    context.textAlign = 'left';
    context.font = `600 34px ${DISPLAY}`;
    context.fillStyle = color('--room-ink');
    context.fillText(image.title, 0, 55);
    const x = context.measureText(`${image.title} `).width;
    context.font = `500 34px ${DISPLAY}`;
    context.fillStyle = color('--room-ink-muted');
    context.fillText(`· ${image.count}`, x, 55);
    context.restore();
  }

  function drawBookcase(): void {
    const frame: Area = [MARGIN, header, caseWidth, caseHeight];
    context.save();
    withShadow('rgb(0 0 0 / 45%)', 0, 14, 26, () => {
      context.fillStyle = color('--bookcase-frame');
      context.beginPath();
      context.roundRect(...frame, [8, 8, 4, 4]);
      context.fill();
    });
    context.clip();
    fill(
      gradient(0, header, 0, header + caseHeight, [
        'rgb(255 255 255 / 10%)',
        'rgb(255 255 255 / 0%)',
        'rgb(0 0 0 / 8%)',
      ]),
      ...frame,
    );
    texture(wood, 2400, frame);
    fill(color('--bookcase-frame-edge'), MARGIN, header + caseHeight - 6, caseWidth, 6);

    context.restore();
    context.save();
    const [left, top] = [MARGIN + CASE_SIDE, header + CASE_TOP];
    const inside: Area = [left, top, innerWidth, innerHeight];
    context.beginPath();
    context.rect(...inside);
    context.clip();
    rows.forEach((_, index) => {
      const y = top + index * ROW_HEIGHT;
      const wall = color('--bookcase-wall');
      fill(wall, left, y, innerWidth, 148);
      fill(
        gradient(0, y, 0, y + 34, [color('--bookcase-wall-shadow'), wall]),
        left,
        y,
        innerWidth,
        34,
      );
      fill(color('--bookcase-plank-top'), left, y + 148, innerWidth, 12);
      fill(color('--bookcase-plank-front'), left, y + 160, innerWidth, 18);
      fill(color('--bookcase-plank-shadow'), left, y + 176, innerWidth, 2);
    });
    texture(wood, 2400, inside);
    const dark = 'rgb(0 0 0 / 22%)';
    const clear = 'rgb(0 0 0 / 0%)';
    fill(gradient(left, 0, left + 22, 0, [dark, clear]), left, top, 22, innerHeight);
    const right = left + innerWidth;
    fill(gradient(right - 22, 0, right, 0, [clear, dark]), right - 22, top, 22, innerHeight);

    rows.forEach((row, index) => {
      const ground = top + (index + 1) * ROW_HEIGHT - PLANK;
      for (const item of row) {
        const x = left + SHELF_PADDING + item.x;
        if ('book' in item) {
          drawBook(item.book, x, ground);
        } else {
          drawDivider(item.label, item.count, x, ground);
        }
      }
    });
    context.restore();
  }

  function drawDivider(label: string, count: number, x: number, ground: number): void {
    const [cardWidth, cardHeight] = [DIVIDER_WIDTH - 12, 146];
    const top = ground - cardHeight;
    withShadow('rgb(0 0 0 / 45%)', 0, 4, 6, () => {
      context.fillStyle = color('--bookcase-divider');
      context.beginPath();
      context.roundRect(x + 6, top, cardWidth, cardHeight, [10, 10, 3, 3]);
      context.fill();
    });
    const center = x + DIVIDER_WIDTH / 2;
    context.fillStyle = color('--bookcase-divider-ink');
    context.textBaseline = 'middle';
    context.save();
    context.translate(center, top + 10);
    context.rotate(-Math.PI / 2);
    context.font = `600 16.8px ${DISPLAY}`;
    const length = spacedWidth(context, label, 0.67);
    drawSpaced(context, label, -length, 0, 0.67);
    context.restore();
    context.font = `700 11.5px ${BODY}`;
    context.textAlign = 'center';
    context.fillText(`${count}`, center, top + 10 + length + 14);
    context.textAlign = 'left';
  }

  function drawBook(book: Book, x: number, ground: number): void {
    const [bookWidth, bookHeight] = [spineWidth(book.pages), spineHeight(book.id)];
    const top = ground - bookHeight;
    const cover = image.colors.get(book.id);

    withShadow('rgb(0 0 0 / 40%)', 3, 1, 5, () => {
      context.fillStyle = cover ? toCss(cover) : color('--color-spine-empty');
      context.beginPath();
      context.roundRect(x, top, bookWidth, bookHeight, 2);
      context.fill();
    });
    context.save();
    context.clip();
    fill('rgb(0 0 0 / 12%)', x, top + 9, bookWidth, 2);
    fill('rgb(0 0 0 / 12%)', x, ground - 11, bookWidth, 2);
    const rounding = context.createLinearGradient(x, 0, x + bookWidth, 0);
    rounding.addColorStop(0, 'rgb(0 0 0 / 16%)');
    rounding.addColorStop(0.22, 'rgb(0 0 0 / 0%)');
    rounding.addColorStop(0.221, 'rgb(255 255 255 / 0%)');
    rounding.addColorStop(0.48, 'rgb(255 255 255 / 14%)');
    rounding.addColorStop(0.7, 'rgb(255 255 255 / 0%)');
    rounding.addColorStop(0.701, 'rgb(0 0 0 / 0%)');
    rounding.addColorStop(1, 'rgb(0 0 0 / 20%)');
    fill(rounding, x, top, bookWidth, bookHeight);
    texture(paper, 120, [x, top, bookWidth, bookHeight]);

    const title = spineTitle(book.title);
    const author = surname(book.author);
    const lettering = spineLettering(spineStyle(book.id), title, author, bookWidth, bookHeight);
    context.fillStyle = cover ? inkFor(cover) : color('--color-ink');
    context.textBaseline = 'middle';
    // From here on x runs down the spine, and y from its right edge to its left
    context.translate(x + bookWidth / 2, top + 14);
    context.rotate(Math.PI / 2);
    let room = bookHeight - 26;

    const titleFont = TITLE_FONTS[lettering.style];
    const titleText = letters(titleFont, title);
    const titleSpacing = useFont(context, titleFont, lettering.fontSize);
    if (lettering.showsAuthor) {
      const left = room - spacedWidth(context, titleText, titleSpacing) - 8;
      const serif = lettering.style === 'serif';
      const font = serif ? AUTHOR_SERIF_FONT : AUTHOR_FONT;
      const size = serif ? 10 : 9;
      const spacing = useFont(context, font, size);
      const text = shorten(context, letters(font, author), left, spacing);
      const length = spacedWidth(context, text, spacing);
      context.globalAlpha = 0.85;
      drawSpaced(context, text, room - length, 0, spacing);
      context.globalAlpha = 1;
      room -= length + 8;
    }

    context.font = css(titleFont, lettering.fontSize);
    const lines =
      lettering.lines === 2 ? breakInTwo(context, titleText, titleSpacing) : [titleText];
    lines.forEach((line, index) => {
      const shown = shorten(context, line, room, titleSpacing);
      drawSpaced(
        context,
        shown,
        (room - spacedWidth(context, shown, titleSpacing)) / 2,
        ((lines.length - 1) / 2 - index) * lettering.fontSize,
        titleSpacing,
      );
    });
    context.restore();
  }

  function drawFooter(): void {
    context.save();
    context.translate(width / 2, height - footer);
    context.scale(enlarged, enlarged);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `600 25px ${DISPLAY}`;
    context.fillStyle = color('--room-floor-ink');
    context.fillText(image.invitation, 0, 40);

    context.font = `600 17px ${DISPLAY}`;
    const pillWidth = context.measureText(image.address).width + 40;
    const pill = (y: number, style: string) => {
      context.fillStyle = style;
      context.beginPath();
      context.roundRect(-pillWidth / 2, y, pillWidth, 38, 19);
      context.fill();
    };
    pill(69, color('--color-ink'));
    pill(66, color('--color-sticker'));
    context.fillStyle = color('--color-ink');
    context.fillText(image.address, 0, 86);
    context.restore();
  }

  function gradient(x0: number, y0: number, x1: number, y1: number, stops: string[]) {
    const result = context.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((stop, index) => result.addColorStop(index / (stops.length - 1), stop));
    return result;
  }

  // Canvas shadows ignore the scale
  function withShadow(style: string, x: number, y: number, blur: number, draw: () => void): void {
    context.shadowColor = style;
    context.shadowOffsetX = x * scale;
    context.shadowOffsetY = y * scale;
    context.shadowBlur = blur * scale;
    draw();
    context.shadowColor = 'transparent';
  }
}

type Area = [x: number, y: number, width: number, height: number];

function drawTiled(
  context: CanvasRenderingContext2D,
  tile: CanvasImageSource,
  tileWidth: number,
  [x, y, width, height]: Area,
): void {
  const image = tile as HTMLImageElement;
  const tileHeight = (image.naturalHeight / image.naturalWidth) * tileWidth;
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  for (let top = y; top < y + height; top += tileHeight) {
    for (let left = x; left < x + width; left += tileWidth) {
      context.drawImage(image, left, top, tileWidth, tileHeight);
    }
  }
  context.restore();
}

/** Loads the image of a CSS background. The picture does without it where that fails. */
async function loadTexture(background: string): Promise<HTMLImageElement | undefined> {
  const url = /url\((["']?)(.*?)\1\)/s.exec(background)?.[2];
  return url ? loadImage(new URL(url, document.baseURI).href).catch(() => undefined) : undefined;
}

// The page only loads the fonts and characters it has shown so far
async function loadFonts(image: ShelfImage): Promise<void> {
  const text = [
    image.title,
    image.count,
    image.invitation,
    image.address,
    ...image.layout.rows.flat().map((item) => {
      if (!('book' in item)) {
        return item.label;
      }
      const words = `${item.book.title}${item.book.author}`;
      return words + words.toUpperCase();
    }),
  ].join('');
  const characters = [...new Set(text + '0123456789…')].join('');
  const fonts = [
    `600 20px ${DISPLAY}`,
    `500 20px ${DISPLAY}`,
    ...[...Object.values(TITLE_FONTS), AUTHOR_FONT, AUTHOR_SERIF_FONT].map((font) => css(font, 20)),
  ];
  await Promise.all(
    fonts.map((font) => document.fonts.load(font, characters).catch(() => undefined)),
  );
}

function css(font: Font, size: number): string {
  return `${font.italic ? 'italic ' : ''}${font.weight} ${size}px ${font.family}`;
}

function letters(font: Font, text: string): string {
  return font.uppercase ? text.toUpperCase() : text;
}

/** Returns the letter spacing in pixels */
function useFont(context: CanvasRenderingContext2D, font: Font, size: number): number {
  context.font = css(font, size);
  return font.spacing * size;
}

// Not every browser has context.letterSpacing, so letters are placed one by one, each where it
// stands in the whole text to keep the kerning
function drawSpaced(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
): void {
  let before = '';
  [...text].forEach((letter, index) => {
    const offset = context.measureText(before + letter).width - context.measureText(letter).width;
    context.fillText(letter, x + offset + index * spacing, y);
    before += letter;
  });
}

function spacedWidth(context: CanvasRenderingContext2D, text: string, spacing: number): number {
  return context.measureText(text).width + [...text].length * spacing;
}

function shorten(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
  spacing: number,
): string {
  if (spacedWidth(context, text, spacing) <= width) {
    return text;
  }
  const kept = [...text];
  while (kept.length > 0 && spacedWidth(context, `${kept.join('')}…`, spacing) > width) {
    kept.pop();
  }
  return `${kept.join('').trimEnd()}…`;
}

/** Breaks at the space that leaves both lines closest in length */
function breakInTwo(context: CanvasRenderingContext2D, text: string, spacing: number): string[] {
  const words = text.split(' ');
  let best = [text];
  let shortest = Infinity;
  for (let i = 1; i < words.length; i++) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const longest = Math.max(...lines.map((line) => spacedWidth(context, line, spacing)));
    if (longest < shortest) {
      [best, shortest] = [lines, longest];
    }
  }
  return best;
}
