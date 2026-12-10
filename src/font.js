// Tiny 5x7 bitmap font. Each glyph is 7 chars, one per row, base 32 (5 bits per row, MSB on the left).
// Upper case only: lower case text is drawn as upper case.
const GLYPHS = {
  ' ': '0000000', A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg',
  G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh',
  N: 'hpljhhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444',
  U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllrh', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
  0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'u11e11u', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe',
  7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c',
  '.': '00000cc', ',': '0000c48', '!': '4444404', '?': 'eh12404', "'": '4480000', ':': '0cc0cc0',
  '-': '000v000', '+': '044v440', '/': '122488g', '(': '2488842', ')': '8422248', '"': 'aa00000',
  '&': 'cik8lid', '%': 'pq248bj', '*': '0level0', '>': '8421248', '<': '248g842', _: '000000v',
  '[': 'e88888e', ']': 'e22222e',
};

export const GW = 6;   // advance per glyph at scale 1
export const GH = 7;

// Glyph atlas, tinted per colour on demand and cached.
const atlases = {};
function atlas(color) {
  if (atlases[color]) return atlases[color];
  const keys = Object.keys(GLYPHS);
  const c = document.createElement('canvas');
  c.width = keys.length * GW; c.height = GH + 1;
  const g = c.getContext('2d');
  g.fillStyle = color;
  keys.forEach((k, i) => {
    GLYPHS[k].split('').forEach((ch, row) => {
      const bits = parseInt(ch, 32);
      for (let col = 0; col < 5; col++) if (bits & (16 >> col)) g.fillRect(i * GW + col, row, 1, 1);
    });
  });
  return (atlases[color] = { c, index: Object.fromEntries(keys.map((k, i) => [k, i])) });
}

export function textWidth(str, scale = 1) {
  return Math.max(0, String(str).length * GW - 1) * scale;
}

/** Draw text. opts: scale, color, align ('left'|'center'|'right'), shadow (colour string). */
export function drawText(ctx, str, x, y, opts = {}) {
  const { scale = 1, color = '#fff8e8', align = 'left', shadow = null } = opts;
  str = String(str).toUpperCase();
  const w = textWidth(str, scale);
  if (align === 'center') x -= Math.round(w / 2);
  else if (align === 'right') x -= w;
  x = Math.round(x); y = Math.round(y);
  const pass = (col, dx, dy) => {
    const a = atlas(col);
    for (let i = 0; i < str.length; i++) {
      const gi = a.index[str[i]];
      if (gi === undefined || str[i] === ' ') continue;
      ctx.drawImage(a.c, gi * GW, 0, 5, GH, x + dx + i * GW * scale, y + dy, 5 * scale, GH * scale);
    }
  };
  if (shadow) pass(shadow, scale, scale);
  pass(color, 0, 0);
}

/** Word wrap to a pixel width. Returns an array of lines. */
export function wrapText(str, maxW, scale = 1) {
  const words = String(str).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (textWidth(test, scale) <= maxW || !cur) cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Draw wrapped text, returns the height used. */
export function drawWrapped(ctx, str, x, y, maxW, opts = {}) {
  const scale = opts.scale || 1;
  const lh = (GH + 3) * scale;
  const lines = wrapText(str, maxW, scale);
  const align = opts.align || 'left';
  lines.forEach((l, i) => drawText(ctx, l, align === 'center' ? x + maxW / 2 : x, y + i * lh, opts));
  return lines.length * lh;
}
