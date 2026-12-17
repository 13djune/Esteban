import { CommentData } from '../firebase';

interface WallNote {
  author: string;
  text: string;
  emoji: string;
  color: string;
  dateLabel: string;
}

function wrapParagraphs(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = '';
        }
        // Break unusually long single tokens cleanly if needed
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }

    if (current) {
      lines.push(current);
    }
  }

  return lines.length > 0 ? lines : [''];
}

function formatNoteDate(ts?: string): string {
  if (!ts) return 'RECIENTE';
  const parsed = new Date(ts);
  if (Number.isNaN(parsed.getTime())) return 'RECIENTE';
  return parsed
    .toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
    })
    .toUpperCase();
}

export async function downloadDedicationsWallImage(
  comments: CommentData[],
  resolveColor: (color: string | undefined, index: number) => string
): Promise<void> {
  if (comments.length === 0) return;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }

  const notes: WallNote[] = comments.map((c, idx) => ({
    author: (c.author || 'Equipo').trim(),
    text: (c.text || '').trim(),
    emoji: c.emoji || '💛',
    color: resolveColor(c.color, idx),
    dateLabel: formatNoteDate(c.createdAt),
  }));

  const cols = notes.length === 1 ? 1 : notes.length === 2 ? 2 : 3;
  const cardWidth = 440;
  const colGap = 44;
  const rowGap = 46;
  const sidePadding = 84;
  const headerHeight = 220;
  const bottomPadding = 96;

  const gridWidth = cols * cardWidth + (cols - 1) * colGap;
  const canvasWidth = Math.max(760, gridWidth + sidePadding * 2);
  const gridStartX = (canvasWidth - gridWidth) / 2;

  // Measure every note's wrapped lines first using a scratch canvas
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) {
    throw new Error('No se pudo inicializar el lienzo.');
  }

  const bodyFont = '400 18px "Inter", system-ui, -apple-system, sans-serif';
  const bodyLineHeight = 27;
  const cardPadX = 32;
  const cardTopArea = 84; // tape + emoji/date header
  const cardFooterArea = 76; // divider + author name + bottom padding
  const textMaxWidth = cardWidth - cardPadX * 2;

  measureCtx.font = bodyFont;

  const measuredNotes = notes.map((note) => {
    const lines = wrapParagraphs(measureCtx, note.text, textMaxWidth);
    const bodyHeight = Math.max(3, lines.length) * bodyLineHeight;
    const cardHeight = cardTopArea + bodyHeight + cardFooterArea;
    return { note, lines, cardHeight };
  });

  // Keep the first 6 chronological dedications at the top rows, then pack organically underneath
  const colHeights = new Array<number>(cols).fill(headerHeight);
  const colCounts = new Array<number>(cols).fill(0);
  const PINNED_TOP_COUNT = 6;

  const placements = measuredNotes.map((item, idx) => {
    let col = 0;

    if (idx < PINNED_TOP_COUNT) {
      const requiredRow = Math.floor(idx / cols);
      let bestHeight = Infinity;
      for (let c = 0; c < cols; c++) {
        if (colCounts[c] === requiredRow && colHeights[c] < bestHeight) {
          bestHeight = colHeights[c];
          col = c;
        }
      }
    } else {
      for (let c = 1; c < cols; c++) {
        if (colHeights[c] < colHeights[col]) {
          col = c;
        }
      }
    }

    const x = gridStartX + col * (cardWidth + colGap);
    const y = colHeights[col];
    colHeights[col] += item.cardHeight + rowGap;
    colCounts[col] += 1;
    return {
      ...item,
      x,
      y,
      idx,
    };
  });

  const canvasHeight = Math.max(...colHeights) - rowGap + bottomPadding;

  // Keep high-DPI sharpness while staying well inside browser canvas limits
  const maxDim = Math.max(canvasWidth, canvasHeight);
  const scale = maxDim * 2 <= 8192 ? 2 : Math.max(1, 8192 / maxDim);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(canvasWidth * scale);
  canvas.height = Math.round(canvasHeight * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo generar la imagen.');
  }

  ctx.scale(scale, scale);

  // 1. Warm textured studio pin-wall background
  const wallGrad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  wallGrad.addColorStop(0, '#F3EFE6');
  wallGrad.addColorStop(0.5, '#EDE7DA');
  wallGrad.addColorStop(1, '#E6DEC9');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Subtle deterministic wall grain / cork texture
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const grainCount = Math.min(4500, Math.floor((canvasWidth * canvasHeight) / 420));
  for (let i = 0; i < grainCount; i++) {
    const gx = nextRand() * canvasWidth;
    const gy = nextRand() * canvasHeight;
    const r = 0.6 + nextRand() * 1.4;
    const isLight = nextRand() > 0.55;
    ctx.fillStyle = isLight
      ? 'rgba(255, 255, 255, 0.28)'
      : 'rgba(130, 114, 88, 0.09)';
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle architectural double border framing the wall
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, canvasWidth - 48, canvasHeight - 48);

  // 2. Pinned editorial header plaque at top
  const centerX = canvasWidth / 2;

  // Main title (centered cleanly without emblem)
  ctx.fillStyle = '#111111';
  ctx.font = '400 58px "Bebas Neue", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MURO DE DEDICATORIAS', centerX, 84);

  // Subtitle pill bar (clean editorial strip, no rounded pill)
  const subText = 'ESTEBAN DAUDÉN / 2022–2026 / EQUIPO WEB FNAC';
  ctx.font = '700 13px "JetBrains Mono", ui-monospace, monospace';
  const subWidth = ctx.measureText(subText).width + 36;
  ctx.fillStyle = '#111111';
  ctx.fillRect(centerX - subWidth / 2, 126, subWidth, 30);
  ctx.fillStyle = '#FFCC00';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subText, centerX, 142);

  // Subtle horizontal pin-wire under header
  ctx.strokeStyle = 'rgba(17, 17, 17, 0.15)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sidePadding, 182);
  ctx.lineTo(canvasWidth - sidePadding, 182);
  ctx.stroke();

  // 3. Draw each tilted pastel post-it note with masking tape and realistic shadow
  const tiltAngles = [-1.6, 1.35, -1.1, 1.5, -1.35, 1.15];

  for (const item of placements) {
    const { note, lines, x, y, cardHeight, idx } = item;
    const angleDeg = tiltAngles[idx % tiltAngles.length];
    const cx = x + cardWidth / 2;
    const cy = y + cardHeight / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);

    const left = -cardWidth / 2;
    const top = -cardHeight / 2;

    // Wall drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(28, 25, 23, 0.18)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = note.color;
    ctx.fillRect(left, top, cardWidth, cardHeight);
    ctx.restore();

    // Subtle paper shading gradient on post-it
    const noteGrad = ctx.createLinearGradient(left, top, left, top + cardHeight);
    noteGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    noteGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
    noteGrad.addColorStop(1, 'rgba(17, 17, 17, 0.05)');
    ctx.fillStyle = noteGrad;
    ctx.fillRect(left, top, cardWidth, cardHeight);

    // Crisp hairline edge for paper definition
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, cardWidth, cardHeight);

    // Masking tape across top center
    ctx.save();
    ctx.translate(0, top + 2);
    ctx.rotate((((idx % 2 === 0 ? -1 : 1) * 1.4) * Math.PI) / 180);
    ctx.fillStyle = 'rgba(255, 253, 245, 0.78)';
    ctx.fillRect(-52, -13, 104, 26);
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.09)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-52, -13, 104, 26);
    ctx.restore();

    // Emoji (top-left)
    ctx.font = '400 28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(note.emoji, left + cardPadX, top + 46);

    // Date (top-right)
    ctx.fillStyle = 'rgba(17, 17, 17, 0.58)';
    ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(note.dateLabel, left + cardWidth - cardPadX, top + 46);

    // Dedication message lines
    ctx.fillStyle = '#111111';
    ctx.font = bodyFont;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    let textY = top + cardTopArea;
    for (const line of lines) {
      if (line) {
        ctx.fillText(line, left + cardPadX, textY);
      }
      textY += bodyLineHeight;
    }

    // Footer divider
    const dividerY = top + cardHeight - 54;
    ctx.strokeStyle = 'rgba(17, 17, 17, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left + cardPadX, dividerY);
    ctx.lineTo(left + cardWidth - cardPadX, dividerY);
    ctx.stroke();

    // Author name (bottom-left)
    ctx.fillStyle = '#111111';
    ctx.font = '400 26px "Bebas Neue", Impact, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(note.author.toUpperCase(), left + cardPadX, dividerY + 28);

    // Team stamp (bottom-right)
    ctx.fillStyle = 'rgba(17, 17, 17, 0.52)';
    ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('EQUIPO FNAC', left + cardWidth - cardPadX, dividerY + 28);

    ctx.restore();
  }

  // 4. Subtle signature footer at bottom of wall
  ctx.fillStyle = 'rgba(17, 17, 17, 0.45)';
  ctx.font = '600 12px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'HASTA AQUÍ MI CARRITO / HECHO CON CARIÑO POR EL EQUIPO DE LA 2ª PLANTA',
    centerX,
    canvasHeight - 48
  );

  // Trigger PNG download
  await new Promise<void>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('No se pudo exportar la imagen del muro.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'muro-dedicatorias-esteban.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, 'image/png');
  });
}
