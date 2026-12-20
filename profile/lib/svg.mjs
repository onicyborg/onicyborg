import { FONTS, fontFace, measure } from './font.mjs';

export const ACCENT = {
  tangerine: '#FF6A2B',
  cobalt: '#3D5AFE',
  mint: '#34E5A5',
  butter: '#FFD447',
  lilac: '#B9A6FF',
  ink: '#121419',
  cream: '#FFF8EC',
};

export const THEMES = {
  dark: {
    name: 'dark',
    surface: '#14161B',
    raised: '#1B1E25',
    border: '#272B34',
    text: '#F3F1EB',
    muted: '#8D94A2',
    faint: '#252932',
    key: '#B9A6FF',
    string: '#34E5A5',
    literal: '#FF8A57',
    heat: ['#22262E', '#5A2A16', '#9C3E17', '#DB5521', '#FF7A40'],
  },
  light: {
    name: 'light',
    surface: '#FBF9F4',
    raised: '#F2EEE5',
    border: '#E4DED1',
    text: '#15171C',
    muted: '#5D6472',
    faint: '#E9E4D8',
    key: '#5B3FD6',
    string: '#0B8A5E',
    literal: '#D4470E',
    heat: ['#ECE7DC', '#FFD3BD', '#FFA67C', '#FF7A40', '#D9480F'],
  },
};

export const MARGIN = 8;
export const RADIUS = 24;

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const fmt = (n) => Math.round(n).toLocaleString('en-US');

/** <text> in one of the embedded fonts. */
export function text(x, y, content, { font = FONTS.displayMedium, size = 16, fill, anchor, spacing, opacity, cls, style } = {}) {
  const attrs = [`x="${round(x)}"`, `y="${round(y)}"`, `font-family="${font.family}"`, `font-size="${size}"`];
  if (fill) attrs.push(`fill="${fill}"`);
  if (anchor) attrs.push(`text-anchor="${anchor}"`);
  if (spacing) attrs.push(`letter-spacing="${spacing}"`);
  if (opacity !== undefined) attrs.push(`opacity="${opacity}"`);
  if (cls) attrs.push(`class="${cls}"`);
  if (style) attrs.push(`style="${style}"`);
  return `<text ${attrs.join(' ')}>${esc(content)}</text>`;
}

/** Small uppercase mono label, the kicker above most headlines. */
export const kicker = (x, y, content, fill, opts = {}) =>
  text(x, y, content.toUpperCase(), { font: FONTS.mono, size: 12, spacing: 1.6, fill, ...opts });

/** Rounded pill with centered mono text; returns { svg, width }. */
export function pill(x, y, label, { fill, stroke, color, font = FONTS.mono, size = 12, height = 28, padX = 13, spacing = 0.6, dot } = {}) {
  const dotSpace = dot ? 16 : 0;
  const width = measure(label, font, size, spacing) + padX * 2 + dotSpace;
  let svg = `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${height}" rx="${height / 2}" fill="${fill ?? 'none'}"${stroke ? ` stroke="${stroke}"` : ''}/>`;
  if (dot) svg += `<circle class="pulse" cx="${round(x + padX + 4)}" cy="${round(y + height / 2)}" r="4" fill="${dot}"/>`;
  svg += text(x + padX + dotSpace, y + height / 2 + size * 0.36, label, { font, size, fill: color, spacing });
  return { svg, width };
}

/** Arrow-in-a-circle link affordance. */
export function arrow(cx, cy, r, bg, fg) {
  const s = r * 0.36;
  return `<g><circle cx="${round(cx)}" cy="${round(cy)}" r="${r}" fill="${bg}"/><path d="M${round(cx - s)} ${round(cy + s)}L${round(cx + s)} ${round(cy - s)}M${round(cx - s * 0.55)} ${round(cy - s)}H${round(cx + s)}V${round(cy + s * 0.55)}" stroke="${fg}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

/** Four-point sparkle. */
export function sparkle(cx, cy, r, fill, cls = '') {
  const k = r * 0.22;
  return `<path class="${cls}" style="transform-origin:${round(cx)}px ${round(cy)}px" d="M${cx} ${cy - r}C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy}C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r}C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy}C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r}Z" fill="${fill}"/>`;
}

export const round = (n) => Math.round(n * 100) / 100;

const BASE_CSS = `
.rise{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(10px)}}
.fade{animation:fade .6s ease-out both}
@keyframes fade{from{opacity:0}}
.pulse{animation:pulse 1.8s ease-in-out infinite}
@keyframes pulse{50%{opacity:.25}}
.spin{animation:spin 18s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes spin{to{transform:rotate(360deg)}}
.twinkle{animation:twinkle 3.2s ease-in-out infinite}
@keyframes twinkle{50%{transform:scale(.6) rotate(45deg);opacity:.6}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

/**
 * Card wrapper. `w`/`h` include a transparent MARGIN on every side so cards
 * placed next to each other in the README get even gutters.
 */
export function card({ w, h, fill, stroke, title, desc, body, fonts = [], css = '', defs = '' }) {
  const iw = w - MARGIN * 2;
  const ih = h - MARGIN * 2;
  const faces = [...new Set(fonts)].map(fontFace).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title><desc id="d">${esc(desc ?? title)}</desc>
<defs><style>${faces}${BASE_CSS}${css}</style><clipPath id="clip"><rect width="${iw}" height="${ih}" rx="${RADIUS}"/></clipPath>${defs}</defs>
<rect x="${MARGIN + 0.5}" y="${MARGIN + 0.5}" width="${iw - 1}" height="${ih - 1}" rx="${RADIUS}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>
<g clip-path="url(#clip)" transform="translate(${MARGIN} ${MARGIN})">
${body}
</g>
</svg>
`;
}

/** Picks readable ink or cream for text on a background color. */
export function onColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.32 ? ACCENT.ink : ACCENT.cream;
}

export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
