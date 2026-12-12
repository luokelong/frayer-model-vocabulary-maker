/**
 * Deterministic font-metric text wrapper for pure SVG output.
 * Calibrated for PDF-safe font families (Helvetica, Times, Courier)
 * so preview wrapping matches svg2pdf.js export without <foreignObject>.
 */

export type PdfFontKind = 'sans' | 'serif' | 'mono';

function getCharWidthFactor(ch: string, kind: PdfFontKind): number {
  if (kind === 'mono') {
    return 0.605;
  }

  if (ch === ' ') return kind === 'serif' ? 0.25 : 0.28;
  if ('ilIjtfr1.,;:\'"|!·'.includes(ch)) return kind === 'serif' ? 0.27 : 0.28;
  if ('mwMW@#%&—–'.includes(ch)) return kind === 'serif' ? 0.84 : 0.86;
  if ('ABCDEFGHKNOPQRSTUVXYZ'.includes(ch)) return kind === 'serif' ? 0.68 : 0.7;
  if ('023456789'.includes(ch)) return kind === 'serif' ? 0.52 : 0.56;
  if ('•→←'.includes(ch)) return 0.56;
  if ('()[]{}/\\-'.includes(ch)) return 0.34;
  return kind === 'serif' ? 0.49 : 0.53;
}

export function estimateTextWidthPt(
  text: string,
  fontSizePt: number,
  kind: PdfFontKind,
  isBold = false
): number {
  const boldBoost = isBold ? 1.055 : 1;
  let total = 0;
  for (let i = 0; i < text.length; i += 1) {
    total += getCharWidthFactor(text[i], kind);
  }
  return total * fontSizePt * boldBoost;
}

export function clampSingleLine(
  text: string,
  maxWidthPt: number,
  fontSizePt: number,
  kind: PdfFontKind,
  isBold = false
): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (estimateTextWidthPt(cleaned, fontSizePt, kind, isBold) <= maxWidthPt) {
    return cleaned;
  }

  let lo = 1;
  let hi = cleaned.length;
  let best = '';
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const candidate = `${cleaned.slice(0, mid).trimEnd()}…`;
    if (estimateTextWidthPt(candidate, fontSizePt, kind, isBold) <= maxWidthPt) {
      best = candidate;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best || `${cleaned.slice(0, 1)}…`;
}

export function wrapTextLines(
  rawText: string,
  maxWidthPt: number,
  fontSizePt: number,
  maxLines: number,
  kind: PdfFontKind,
  isBold = false
): string[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized || maxLines <= 0 || maxWidthPt <= fontSizePt) {
    return [];
  }

  const paragraphs = normalized.split('\n');
  const lines: string[] = [];
  let truncated = false;

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const paragraph = paragraphs[pIdx].trim();
    if (!paragraph) {
      continue;
    }

    const words = paragraph.split(/\s+/);
    let currentLine = '';

    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const token = words[wIdx];
      const candidate = currentLine ? `${currentLine} ${token}` : token;

      if (estimateTextWidthPt(candidate, fontSizePt, kind, isBold) <= maxWidthPt) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          if (lines.length >= maxLines) {
            truncated = true;
            break;
          }
          currentLine = '';
        }

        if (estimateTextWidthPt(token, fontSizePt, kind, isBold) <= maxWidthPt) {
          currentLine = token;
        } else {
          // Break unusually long unspaced tokens cleanly
          let chunk = '';
          for (let cIdx = 0; cIdx < token.length; cIdx += 1) {
            const nextChunk = chunk + token[cIdx];
            if (estimateTextWidthPt(nextChunk, fontSizePt, kind, isBold) <= maxWidthPt) {
              chunk = nextChunk;
            } else {
              if (chunk) {
                lines.push(chunk);
                if (lines.length >= maxLines) {
                  truncated = true;
                  break;
                }
              }
              chunk = token[cIdx];
            }
          }
          if (truncated) {
            break;
          }
          currentLine = chunk;
        }
      }
    }

    if (truncated) {
      break;
    }

    if (currentLine) {
      lines.push(currentLine);
      if (lines.length >= maxLines) {
        if (pIdx < paragraphs.length - 1 && paragraphs.slice(pIdx + 1).some((p) => p.trim())) {
          truncated = true;
        }
        break;
      }
    }
  }

  if (truncated && lines.length > 0) {
    const lastIdx = lines.length - 1;
    lines[lastIdx] = clampSingleLine(
      `${lines[lastIdx]}…`,
      maxWidthPt,
      fontSizePt,
      kind,
      isBold
    );
  }

  return lines;
}

export function fitSingleLineFontSize(
  text: string,
  maxWidthPt: number,
  preferredSizePt: number,
  minSizePt: number,
  kind: PdfFontKind,
  isBold = true
): number {
  const cleaned = text.trim();
  if (!cleaned) return preferredSizePt;
  let size = preferredSizePt;
  while (
    size > minSizePt &&
    estimateTextWidthPt(cleaned, size, kind, isBold) > maxWidthPt
  ) {
    size = Number((size - 0.5).toFixed(1));
  }
  return size;
}
