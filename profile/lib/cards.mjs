import { FONTS, fit, fontFace as fontFaceOf, measure, wrap } from './font.mjs';
import { ACCENT, arrow, card, esc, fmt, kicker, luminance, onColor, pill, round, sparkle, text } from './svg.mjs';
import { relativeDate } from './stats.mjs';

const { display: D, displayMedium: DM, mono: M, monoBold: MB } = FONTS;
const ROTATION = [ACCENT.tangerine, ACCENT.cobalt, ACCENT.mint, ACCENT.butter, ACCENT.lilac, ACCENT.tangerine];
const delay = (s) => `animation-delay:${round(s)}s`;

/* ------------------------------------------------------------------ hero */
export function hero(cfg, t) {
  const W = 1200, H = 540, iw = W - 16, ih = H - 16;
  let b = '';
  // Dot grid on the left, fading towards the content.
  b += `<rect width="${iw}" height="${ih}" fill="url(#dots)"/>`;
  b += `<circle cx="${iw - 40}" cy="${ih + 30}" r="190" fill="${ACCENT.tangerine}" opacity="${t.name === 'dark' ? 0.12 : 0.16}"/>`;

  const x = 52;
  b += `<g class="rise">${kicker(x, 70, `github.com/${cfg.login}`, t.muted)}</g>`;
  if (cfg.available) {
    const p = pill(x + measure(`GITHUB.COM/${cfg.login.toUpperCase()}`, M, 12, 1.6) + 18, 51, cfg.availableLabel, {
      fill: t.name === 'dark' ? '#173A2E' : '#D6F7E9',
      color: t.name === 'dark' ? ACCENT.mint : '#0B6E4B',
      dot: t.name === 'dark' ? ACCENT.mint : '#0B8A5E',
      size: 11,
      height: 26,
    });
    b += `<g class="rise" style="${delay(0.05)}">${p.svg}</g>`;
  }
  b += `<g class="rise" style="${delay(0.1)}">${text(x - 4, 178, cfg.firstName, { font: D, size: 112, fill: t.text, spacing: -3 })}</g>`;
  const lastW = measure(cfg.lastName, D, 112, -3);
  b += `<g class="rise" style="${delay(0.18)}">${text(x - 4, 284, cfg.lastName, { font: D, size: 112, fill: ACCENT.tangerine, spacing: -3 })}`;
  b += `<rect x="${round(x + lastW + 2)}" y="262" width="22" height="22" rx="4" fill="${ACCENT.mint}" class="pulse"/></g>`;
  b += `<g class="rise" style="${delay(0.26)}">${text(x, 336, cfg.role, { font: D, size: 25, fill: t.text })}`;
  wrap(cfg.summary, DM, 17, 520, 2).forEach((line, i) => (b += text(x, 368 + i * 25, line, { font: DM, size: 17, fill: t.muted })));
  b += `</g>`;

  let cx = x;
  b += `<g class="rise" style="${delay(0.34)}">`;
  for (const h of cfg.highlights) {
    const p = pill(cx, 430, h, { stroke: t.border, fill: t.raised, color: t.text, size: 12 });
    b += p.svg;
    cx += p.width + 8;
  }
  b += `</g>`;
  b += `<g class="rise" style="${delay(0.4)}">${text(x, 494, `● ${cfg.location}  ·  ${cfg.timezone}`, { font: M, size: 13, fill: t.muted })}</g>`;

  // Terminal panel.
  const px = 640, py = 44, pw = iw - px - 44, ph = ih - 88;
  b += `<g class="rise" style="${delay(0.2)}">`;
  b += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="20" fill="${t.name === 'dark' ? '#0E1014' : '#FFFFFF'}" stroke="${t.border}"/>`;
  b += `<path d="M${px} ${py + 46}H${px + pw}" stroke="${t.border}"/>`;
  [ACCENT.tangerine, ACCENT.butter, ACCENT.mint].forEach((c, i) => (b += `<circle cx="${px + 26 + i * 20}" cy="${py + 23}" r="6" fill="${c}"/>`));
  b += text(px + pw / 2, py + 28, '~/profile — http', { font: M, size: 12, fill: t.muted, anchor: 'middle' });

  const method = cfg.hero.request.split(' ')[0];
  const path = cfg.hero.request.slice(method.length + 1);
  const ly = py + 90;
  const mp = pill(px + 26, ly - 19, method, { fill: ACCENT.mint, color: ACCENT.ink, font: MB, size: 12, height: 26, padX: 10 });
  b += mp.svg;
  b += text(px + 26 + mp.width + 10, ly, fit(path, M, 14, pw - mp.width - 170), { font: M, size: 14, fill: t.text });
  b += text(px + pw - 26, ly, '200 OK · 12ms', { font: M, size: 12, fill: t.string, anchor: 'end' });
  b += `<path d="M${px + 26} ${ly + 22}H${px + pw - 26}" stroke="${t.faint}" stroke-dasharray="3 5"/>`;

  const lines = [[['{', t.muted]]];
  cfg.hero.body.forEach(([key, value], i) => {
    const comma = i < cfg.hero.body.length - 1 ? ',' : '';
    const color = value.startsWith('"') ? t.string : value.startsWith('[') ? t.string : t.literal;
    lines.push([['  "' + key + '"', t.key], [': ', t.muted], [value, color], [comma, t.muted]]);
  });
  lines.push([['}', t.muted]]);
  lines.forEach((parts, i) => {
    const y = ly + 60 + i * 30;
    let tx = px + 62;
    b += `<g class="fade" style="${delay(0.5 + i * 0.12)}">${text(px + 30, y, String(i + 1).padStart(2, ' '), { font: M, size: 13, fill: t.faint === '#252932' ? '#3A404C' : '#C7C0B0' })}`;
    for (const [s, color] of parts) {
      b += text(tx, y, s, { font: M, size: 13.5, fill: color, style: 'white-space:pre' });
      tx += measure(s, M, 13.5);
    }
    if (i === lines.length - 1) b += `<rect class="cursor" x="${round(tx + 6)}" y="${y - 15}" width="9" height="19" fill="${ACCENT.tangerine}"/>`;
    b += `</g>`;
  });
  b += `</g>`;

  return card({
    w: W,
    h: H,
    fill: t.surface,
    stroke: t.border,
    title: `${cfg.name}, ${cfg.role}`,
    desc: cfg.summary,
    fonts: [D, DM, M, MB],
    defs: `<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${t.faint}"/></pattern>`,
    css: `.cursor{animation:blink 1.05s steps(1) infinite}@keyframes blink{50%{opacity:0}}`,
    body: b,
  });
}

/* ----------------------------------------------------------------- stats */
export function contributions(s, cfg) {
  const W = 600, H = 400, iw = W - 16, ih = H - 16;
  const ink = ACCENT.cream;
  let b = '';
  b += `<circle cx="${iw - 30}" cy="20" r="120" fill="none" stroke="${ink}" stroke-opacity=".12" stroke-width="28"/>`;
  b += sparkle(iw - 64, 66, 22, ACCENT.butter, 'twinkle');
  b += `<g class="rise">${kicker(36, 52, `Contributions · since ${s.since}`, ink, { opacity: 0.75 })}`;
  b += text(30, 148, fmt(s.allTime), { font: D, size: 104, fill: ink, spacing: -3 }) + `</g>`;
  b += `<g class="rise" style="${delay(0.1)}">${text(36, 186, 'contributions, all time', { font: D, size: 24, fill: ink })}`;
  b += text(36, 214, `+${fmt(s.lastYear.total)} in the last 12 months`, { font: M, size: 13, fill: ACCENT.butter }) + `</g>`;

  // Monthly bars.
  const max = Math.max(1, ...s.months.map((m) => m.count));
  const peak = s.months.reduce((a, m, i) => (m.count > s.months[a].count ? i : a), 0);
  const bx = 36, by = 330, bh = 84, bw = 30, gap = (iw - 72 - bw * 12) / 11;
  s.months.forEach((m, i) => {
    const h = Math.max(4, (m.count / max) * bh);
    const x = bx + i * (bw + gap);
    b += `<rect x="${round(x)}" y="${round(by - bh)}" width="${bw}" height="${bh}" rx="7" fill="${ink}" opacity=".08"/>`;
    b += `<rect class="bar" style="${delay(0.3 + i * 0.05)}" x="${round(x)}" y="${round(by - h)}" width="${bw}" height="${round(h)}" rx="7" fill="${i === peak ? ACCENT.butter : ink}" opacity="${i === peak ? 1 : 0.55}"/>`;
    b += text(x + bw / 2, by + 24, m.label[0], { font: M, size: 11, fill: ink, anchor: 'middle', opacity: 0.6 });
  });
  b += text(bx + peak * (bw + gap) + bw / 2, by - Math.max(4, (s.months[peak].count / max) * bh) - 10, fmt(s.months[peak].count), { font: MB, size: 12, fill: ACCENT.butter, anchor: 'middle' });

  return card({
    w: W,
    h: H,
    fill: ACCENT.cobalt,
    title: `${fmt(s.allTime)} contributions since ${s.since}`,
    desc: `${fmt(s.lastYear.total)} contributions in the last 12 months`,
    fonts: [D, M, MB],
    css: `.bar{transform-box:fill-box;transform-origin:bottom;animation:grow .9s cubic-bezier(.2,.7,.2,1) both}@keyframes grow{from{transform:scaleY(0)}}`,
    body: b,
  });
}

/* ---------------------------------------------------------------- streak */
export function streak(s) {
  const W = 600, H = 400, iw = W - 16;
  const ink = ACCENT.ink;
  let b = '';
  b += `<g class="rise">${kicker(36, 52, 'Streaks · all time', ink, { opacity: 0.7 })}`;
  b += text(30, 148, String(s.longest), { font: D, size: 104, fill: ink, spacing: -3 });
  const nw = measure(String(s.longest), D, 104, -3);
  b += text(30 + nw + 14, 112, 'days', { font: D, size: 30, fill: ink });
  b += text(30 + nw + 14, 144, 'in a row', { font: DM, size: 22, fill: ink, opacity: 0.75 }) + `</g>`;
  b += `<g class="rise" style="${delay(0.1)}">${text(36, 186, 'longest contribution streak', { font: D, size: 24, fill: ink })}</g>`;

  // Ring: share of active days in the last year.
  const cx = iw - 104, cy = 120, r = 62, c = 2 * Math.PI * r;
  const pct = Math.round(s.activeRatio * 100);
  b += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-opacity=".12" stroke-width="14"/>`;
  b += `<circle class="ring" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${round(c)}" stroke-dashoffset="${round(c * (1 - s.activeRatio))}" transform="rotate(-90 ${cx} ${cy})"/>`;
  b += text(cx, cy + 8, `${pct}%`, { font: D, size: 30, fill: ink, anchor: 'middle' });
  b += text(cx, cy + 28, 'ACTIVE', { font: M, size: 10, fill: ink, anchor: 'middle', spacing: 1.4, opacity: 0.7 });

  const current = s.current > 0 ? `CURRENT STREAK · ${s.current} DAY${s.current === 1 ? '' : 'S'}` : 'NEXT STREAK STARTS TODAY';
  b += `<g class="rise" style="${delay(0.2)}">${pill(36, 214, current, { fill: ink, color: ACCENT.butter, font: MB, size: 12, height: 32, padX: 15, spacing: 0.8 }).svg}</g>`;

  const rows = [
    ['Active days', `${s.activeDays} of 365`],
    ['Best day', s.bestDay.count ? `${new Date(s.bestDay.date + 'T00:00:00Z').toLocaleString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })} · ${s.bestDay.count} contributions` : '—'],
    ['Busiest weekday', s.busiestWeekday],
  ];
  rows.forEach(([k, v], i) => {
    const y = 290 + i * 30;
    b += `<g class="fade" style="${delay(0.35 + i * 0.08)}">${text(36, y, k, { font: M, size: 13, fill: ink, opacity: 0.65 })}${text(iw - 36, y, v, { font: MB, size: 13, fill: ink, anchor: 'end' })}`;
    b += `<path d="M36 ${y + 11}H${iw - 36}" stroke="${ink}" stroke-opacity=".14"/></g>`;
  });

  return card({
    w: W,
    h: H,
    fill: ACCENT.butter,
    title: `${s.longest}-day longest contribution streak`,
    desc: `Current streak ${s.current} days. Active on ${s.activeDays} of the last 365 days.`,
    fonts: [D, DM, M, MB],
    css: `.ring{animation:ring 1.4s cubic-bezier(.2,.7,.2,1) both}@keyframes ring{from{stroke-dashoffset:${round(c)}}}`,
    body: b,
  });
}

/* ------------------------------------------------------------- languages */
export function languages(s) {
  const W = 1200, H = 300, iw = W - 16;
  const ink = ACCENT.ink;
  const palette = [ink, ACCENT.cobalt, ACCENT.tangerine, '#7B5CFF', ACCENT.cream, '#0B8A5E'];
  const top = s.languages.slice(0, 5);
  const rest = s.languages.slice(5).reduce((n, l) => n + l.percent, 0);
  const items = rest > 0.5 ? [...top, { name: 'Other', percent: rest }] : top;
  const lead = items[0] ?? { name: '—', percent: 0 };

  let b = '';
  b += `<g class="spin" style="transform-origin:${iw - 110}px 70px">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${iw - 116}" y="26" width="12" height="88" rx="6" fill="${ink}" opacity=".85" transform="rotate(${i * 30} ${iw - 110} 70)"/>`).join('')}</g>`;
  b += `<g class="rise">${kicker(36, 52, `Top language · ${s.languageRepos} repos pushed in the last 12 months`, ink, { opacity: 0.7 })}`;
  b += text(30, 150, lead.name, { font: D, size: 96, fill: ink, spacing: -3 });
  b += text(30 + measure(lead.name, D, 96, -3) + 16, 150, `${Math.round(lead.percent)}%`, { font: D, size: 40, fill: ink, opacity: 0.6 }) + `</g>`;

  const bx = 36, by = 190, bw = iw - 72, bh = 22;
  b += `<clipPath id="bar"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}"/></clipPath><g clip-path="url(#bar)" class="sweep">`;
  let x = bx;
  items.forEach((l, i) => {
    const w = (l.percent / 100) * bw;
    b += `<rect x="${round(x)}" y="${by}" width="${round(w + (i < items.length - 1 ? 1 : 0))}" height="${bh}" fill="${palette[i]}"/>`;
    x += w;
  });
  b += `</g>`;
  let lx = bx;
  items.forEach((l, i) => {
    const label = `${l.name} ${l.percent < 1 ? '<1' : Math.round(l.percent)}%`;
    b += `<g class="fade" style="${delay(0.4 + i * 0.07)}"><rect x="${round(lx)}" y="236" width="12" height="12" rx="3" fill="${palette[i]}" stroke="${ink}" stroke-opacity=".25"/>`;
    b += text(lx + 20, 247, label, { font: M, size: 13, fill: ink }) + `</g>`;
    lx += 20 + measure(label, M, 13) + 30;
  });

  return card({
    w: W,
    h: H,
    fill: ACCENT.mint,
    title: `Top language: ${lead.name}`,
    desc: items.map((l) => `${l.name} ${Math.round(l.percent)}%`).join(', '),
    fonts: [D, M],
    css: `.sweep{animation:sweep 1.2s cubic-bezier(.2,.7,.2,1) both;transform-box:fill-box;transform-origin:left}@keyframes sweep{from{transform:scaleX(0)}}`,
    body: b,
  });
}

/* --------------------------------------------------------------- heatmap */
export function heatmap(s, t) {
  const W = 1200, H = 330, iw = W - 16;
  const weeks = s.lastYear.weeks;
  const all = weeks.flat().map(([, c]) => c).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => all[Math.floor(p * (all.length - 1))] ?? 1;
  const levels = [q(0.25), q(0.5), q(0.75)];
  const level = (c) => (c === 0 ? 0 : c <= levels[0] ? 1 : c <= levels[1] ? 2 : c <= levels[2] ? 3 : 4);

  let b = '';
  b += `<g class="rise">${kicker(36, 52, 'Activity · last 12 months', t.muted)}`;
  b += text(36, 96, `${fmt(s.lastYear.total)} contributions in the last year`, { font: D, size: 32, fill: t.text }) + `</g>`;
  const facts = [`${fmt(s.lastYear.commits)} commits`, `${fmt(s.lastYear.pullRequests)} pull requests`, `${fmt(s.lastYear.reviews)} reviews`];
  b += `<g class="fade" style="${delay(0.2)}">${text(iw - 36, 96, facts.join('  ·  '), { font: M, size: 13, fill: t.muted, anchor: 'end' })}</g>`;

  const cell = 15, gap = 4, step = cell + gap;
  const gx = (iw - weeks.length * step + gap) / 2, gy = 140;
  let lastMonth = '';
  weeks.forEach((week, wi) => {
    const firstOfWeek = week[0][0];
    const month = firstOfWeek.slice(5, 7);
    if (month !== lastMonth && wi < weeks.length - 2) {
      if (lastMonth) b += text(gx + wi * step, gy - 10, new Date(firstOfWeek + 'T00:00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }), { font: M, size: 11, fill: t.muted });
      lastMonth = month;
    }
    b += `<g class="fade" style="${delay(0.15 + wi * 0.012)}">`;
    for (const [date, count] of week) {
      const di = new Date(date + 'T00:00:00Z').getUTCDay();
      b += `<rect x="${round(gx + wi * step)}" y="${gy + di * step}" width="${cell}" height="${cell}" rx="4" fill="${t.heat[level(count)]}"/>`;
    }
    b += `</g>`;
  });

  const fy = gy + 7 * step + 22;
  let yx = gx;
  for (const y of s.perYear) {
    b += text(yx, fy, String(y.year), { font: M, size: 12, fill: t.muted });
    yx += measure(String(y.year), M, 12) + 8;
    b += text(yx, fy, fmt(y.count), { font: MB, size: 12, fill: t.text });
    yx += measure(fmt(y.count), MB, 12) + 22;
  }
  let lx = gx + weeks.length * step - gap - 5 * 19 - 70;
  b += text(lx - 8, fy, 'less', { font: M, size: 11, fill: t.muted, anchor: 'end' });
  t.heat.forEach((c, i) => (b += `<rect x="${lx + i * 19}" y="${fy - 12}" width="14" height="14" rx="4" fill="${c}"/>`));
  b += text(lx + 5 * 19 + 4, fy, 'more', { font: M, size: 11, fill: t.muted });

  return card({
    w: W,
    h: H,
    fill: t.surface,
    stroke: t.border,
    title: `${fmt(s.lastYear.total)} contributions in the last year`,
    desc: `Contribution calendar for the last 12 months. ${facts.join(', ')}.`,
    fonts: [D, M],
    body: b,
  });
}

/* ------------------------------------------------------------------- now */
export function now(cfg) {
  const W = 1200, H = 360, iw = W - 16;
  const ink = ACCENT.ink;
  const n = cfg.now;
  let b = '';
  b += `<circle cx="${iw - 60}" cy="-40" r="170" fill="${ACCENT.cream}" opacity=".35"/>`;
  b += arrow(iw - 62, 62, 26, ink, ACCENT.lilac);
  b += `<g class="rise">${pill(36, 34, 'NOW BUILDING', { fill: ink, color: ACCENT.lilac, dot: ACCENT.mint, font: MB, size: 11, height: 28, spacing: 1.2 }).svg}`;
  b += text(34, 122, n.title, { font: D, size: 60, fill: ink, spacing: -2 }) + `</g>`;
  b += `<g class="rise" style="${delay(0.1)}">`;
  wrap(n.text, DM, 18, 760, 2).forEach((line, i) => (b += text(36, 158 + i * 26, line, { font: DM, size: 18, fill: ink, opacity: 0.8 })));
  b += `</g>`;

  const nodes = n.pipeline;
  const gap = 34, bw = (iw - 72 - gap * (nodes.length - 1)) / nodes.length, by = 232, bh = 78;
  nodes.forEach((node, i) => {
    const x = 36 + i * (bw + gap);
    if (i > 0) b += `<path class="flow" d="M${round(x - gap + 4)} ${by + bh / 2}H${round(x - 4)}" stroke="${ink}" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round"/>`;
    b += `<g class="rise" style="${delay(0.2 + i * 0.08)}"><rect x="${round(x)}" y="${by}" width="${round(bw)}" height="${bh}" rx="16" fill="${ink}"/>`;
    b += text(x + 16, by + 34, fit(node.label, D, 19, bw - 30), { font: D, size: 19, fill: ACCENT.cream });
    b += text(x + 16, by + 58, fit(node.sub, M, 11.5, bw - 30), { font: M, size: 11.5, fill: ACCENT.lilac }) + `</g>`;
  });

  return card({
    w: W,
    h: H,
    fill: ACCENT.lilac,
    title: `Now building: ${n.title}`,
    desc: `${n.text} Stack: ${nodes.map((x) => x.label).join(', ')}.`,
    fonts: [D, DM, M, MB],
    css: `.flow{animation:flow 1s linear infinite}@keyframes flow{to{stroke-dashoffset:-9}}`,
    body: b,
  });
}

/* ------------------------------------------------------------ section h2 */
export function heading(index, title, note, t) {
  const W = 1200, H = 104, iw = W - 16;
  let b = '';
  b += text(4, 66, index, { font: MB, size: 14, fill: ACCENT.tangerine, spacing: 1 });
  b += text(40, 70, title, { font: D, size: 34, fill: t.text, spacing: -0.5 });
  const tw = measure(title, D, 34, -0.5);
  if (note) b += text(iw - 4, 66, note, { font: M, size: 12, fill: t.muted, anchor: 'end' });
  const nw = note ? measure(note, M, 12) : 0;
  b += `<path d="M${round(40 + tw + 20)} 59H${round(iw - 4 - nw - 20)}" stroke="${t.border}" stroke-dasharray="2 6" stroke-linecap="round" stroke-width="2"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><defs><style>${[MB, D, M].map((f) => fontFaceOf(f)).join('')}</style></defs><g transform="translate(8 8)">${b}</g></svg>\n`;
}


/* -------------------------------------------------------------- projects */
export function project(p, i, t) {
  const W = 400, H = 344, iw = W - 16;
  const accent = ROTATION[i % ROTATION.length];
  const fg = onColor(accent);
  let b = '';
  b += `<rect x="16" y="16" width="${iw - 32}" height="108" rx="16" fill="${accent}"/>`;
  b += `<clipPath id="tile"><rect x="16" y="16" width="${iw - 32}" height="108" rx="16"/></clipPath><g clip-path="url(#tile)">${pattern(i, 16, 16, iw - 32, 108, fg)}</g>`;
  b += text(36, 100, p.title[0], { font: D, size: 72, fill: fg, spacing: -2 });
  b += arrow(iw - 46, 46, 18, fg, accent);

  b += text(24, 164, fit(p.title, D, 22, iw - 48), { font: D, size: 22, fill: t.text });
  wrap(p.text, DM, 14.5, iw - 48, 3).forEach((line, li) => (b += text(24, 192 + li * 21, line, { font: DM, size: 14.5, fill: t.muted })));

  let tx = 24;
  for (const tag of p.tags.slice(0, 3)) {
    const pl = pill(tx, 252, tag, { stroke: t.border, color: t.text, size: 11, height: 24, padX: 10 });
    if (tx + pl.width > iw - 24) break;
    b += pl.svg;
    tx += pl.width + 6;
  }
  b += `<path d="M24 289H${iw - 24}" stroke="${t.border}"/>`;
  const lang = p.language ?? '—';
  b += `<circle cx="30" cy="304" r="5" fill="${accent}"/>` + text(42, 308, lang, { font: M, size: 12, fill: t.muted });
  if (p.stars) b += text(42 + measure(lang, M, 12) + 16, 308, `★ ${p.stars}`, { font: M, size: 12, fill: t.muted });
  const badge = p.live ? 'LIVE' : p.repo ? 'SOURCE' : 'PRIVATE';
  const bw = measure(badge, MB, 10, 1) + 18;
  b += pill(iw - 24 - bw, 294, badge, {
    fill: p.live ? (t.name === 'dark' ? '#173A2E' : '#D6F7E9') : t.raised,
    color: p.live ? (t.name === 'dark' ? ACCENT.mint : '#0B6E4B') : t.muted,
    font: MB,
    size: 10,
    height: 20,
    padX: 9,
    spacing: 1,
  }).svg;

  return card({ w: W, h: H, fill: t.surface, stroke: t.border, title: `${p.title}: ${p.text}`, fonts: [D, DM, M, MB], body: b });
}

function pattern(i, x, y, w, h, fg) {
  const o = 'opacity=".22"';
  switch (i % 4) {
    case 0: {
      let s = '';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) s += `<circle cx="${x + w - 150 + c * 16}" cy="${y + 26 + r * 16}" r="2.2" fill="${fg}" ${o}/>`;
      return s;
    }
    case 1:
      return `<path d="M${x + w - 190} ${y + h - 24}q24 -26 48 0t48 0t48 0t48 0" stroke="${fg}" stroke-width="3" fill="none" ${o}/>`;
    case 2:
      return [0, 1, 2].map((k) => `<circle cx="${x + w - 70}" cy="${y + h + 10}" r="${40 + k * 24}" fill="none" stroke="${fg}" stroke-width="3" ${o}/>`).join('');
    default:
      return [0, 1, 2, 3, 4].map((k) => `<path d="M${x + w - 180 + k * 26} ${y + h}l40 -${h}" stroke="${fg}" stroke-width="6" ${o}/>`).join('');
  }
}

function describe(repo) {
  const started = new Date(repo.createdAt).toLocaleString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  return `${repo.language ?? 'Code'} project, started ${started}`;
}

export function recent(repo, today, t) {
  const W = 400, H = 156, iw = W - 16;
  let b = '';
  b += text(24, 46, fit(repo.name, D, 20, iw - 80), { font: D, size: 20, fill: t.text });
  b += arrow(iw - 34, 40, 14, t.raised, t.muted);
  b += text(24, 76, fit(repo.description || describe(repo), DM, 14, iw - 48), { font: DM, size: 14, fill: t.muted });
  b += `<path d="M24 100H${iw - 24}" stroke="${t.border}"/>`;
  const lang = repo.language ?? 'Markdown';
  b += `<circle cx="30" cy="121" r="5" fill="${ACCENT.tangerine}"/>` + text(42, 125, lang, { font: M, size: 12, fill: t.muted });
  b += text(iw - 24, 125, `updated ${relativeDate(repo.pushedAt, today)}`, { font: M, size: 12, fill: t.muted, anchor: 'end' });
  return card({ w: W, h: H, fill: t.surface, stroke: t.border, title: repo.name, desc: repo.description || describe(repo), fonts: [D, DM, M], body: b });
}

/* ----------------------------------------------------------------- stack */
export function stack(cfg, icons, t) {
  const W = 1200, iw = W - 16;
  const rowH = 108, top = 112;
  const H = top + cfg.stack.length * rowH + 24;
  const total = cfg.stack.reduce((n, [, list]) => n + list.length, 0);
  let b = '';
  b += text(36, 70, 'Tech stack', { font: D, size: 34, fill: t.text, spacing: -0.5 });
  b += text(iw - 36, 66, `${total} tools · daily drivers`, { font: M, size: 12, fill: t.muted, anchor: 'end' });
  cfg.stack.forEach(([label, slugs], r) => {
    const y = top + r * rowH;
    b += `<path d="M36 ${y - 10}H${iw - 36}" stroke="${t.border}" stroke-dasharray="2 6" stroke-width="2" stroke-linecap="round"/>`;
    b += kicker(36, y + 34, label, ACCENT.tangerine);
    b += text(36, y + 56, `${String(slugs.length).padStart(2, '0')}`, { font: D, size: 22, fill: t.text });
    slugs.forEach((slug, i) => {
      const icon = icons[slug];
      if (!icon) throw new Error('Unknown icon ' + slug);
      const x = 230 + i * 110;
      let color = '#' + icon.hex;
      const lum = luminance(color);
      if (t.name === 'dark' && lum < 0.06) color = t.text;
      if (t.name === 'light' && lum > 0.55) color = shade(color);
      b += `<g class="rise" style="${delay(0.1 + r * 0.08 + i * 0.03)}"><rect x="${x}" y="${y + 4}" width="60" height="60" rx="16" fill="${t.raised}" stroke="${t.border}"/>`;
      b += `<svg x="${x + 16}" y="${y + 20}" width="28" height="28" viewBox="0 0 24 24"><path fill="${color}" d="${icon.path}"/></svg>`;
      b += text(x + 30, y + 84, fit(icon.title.replace('JSON Web Tokens', 'JWT').replace('GitHub Actions', 'Actions'), M, 11, 100), { font: M, size: 11, fill: t.muted, anchor: 'middle' }) + `</g>`;
    });
  });
  return card({
    w: W,
    h: H,
    fill: t.surface,
    stroke: t.border,
    title: 'Tech stack',
    desc: cfg.stack.map(([l, s]) => `${l}: ${s.map((x) => icons[x].title).join(', ')}`).join('. '),
    fonts: [D, M],
    body: b,
  });
}

function shade(hex) {
  const n = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.62));
  return '#' + n.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/* --------------------------------------------------------------- connect */
const GLYPHS = {
  email: (c) => `<path d="M3 6.5h18v11H3z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M3.5 7l8.5 6.5L20.5 7" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,
  linkedin: (c) => `<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="${c}" stroke-width="2"/><path d="M7.5 10.5v6M7.5 7.3v.2M11 16.5v-6M11 13c0-1.6 1-2.6 2.4-2.6S16 11.3 16 13v3.5" stroke="${c}" stroke-width="2" stroke-linecap="round" fill="none"/>`,
  website: (c) => `<circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M3 12h18M12 3c2.6 2.6 3.6 5.6 3.6 9s-1 6.4-3.6 9c-2.6-2.6-3.6-5.6-3.6-9S9.4 5.6 12 3z" fill="none" stroke="${c}" stroke-width="2"/>`,
};

export function social(kind, label, handle, icons, t, accent) {
  const W = 300, H = 120, iw = W - 16;
  let b = '';
  b += `<circle cx="48" cy="52" r="26" fill="${accent}"/>`;
  const fg = onColor(accent);
  b += kind === 'github'
    ? `<svg x="35" y="39" width="26" height="26" viewBox="0 0 24 24"><path fill="${fg}" d="${icons.github.path}"/></svg>`
    : `<svg x="35" y="39" width="26" height="26" viewBox="0 0 24 24">${GLYPHS[kind](fg)}</svg>`;
  b += text(90, 48, label, { font: D, size: 19, fill: t.text });
  b += text(90, 70, fit(handle, M, 11, iw - 104), { font: M, size: 11, fill: t.muted });
  b += arrow(iw - 22, 22, 10, t.raised, t.muted);
  return card({ w: W, h: H, fill: t.surface, stroke: t.border, title: label, desc: handle, fonts: [D, M], body: b });
}

/* ---------------------------------------------------------------- footer */
export function footer(cfg) {
  const W = 1200, H = 320, iw = W - 16, ih = H - 16;
  const ink = ACCENT.ink;
  let b = '';
  [0, 1, 2, 3].forEach((k) => (b += `<circle class="ripple" style="${delay(k * 0.9)}" cx="${iw - 150}" cy="${ih - 20}" r="120" fill="none" stroke="${ink}" stroke-width="2"/>`));
  b += `<circle cx="${iw - 150}" cy="${ih - 20}" r="120" fill="${ink}"/>`;
  b += `<g transform="translate(${iw - 150} ${ih - 70})"><path d="M-22 22L22 -22M-10 -22H22V10" stroke="${ACCENT.tangerine}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  b += sparkle(iw - 330, 70, 18, ink, 'twinkle');
  b += `<g class="rise">${kicker(40, 58, '// next request', ink, { opacity: 0.7 })}`;
  b += text(36, 128, 'Have a backend project', { font: D, size: 58, fill: ink, spacing: -2 });
  b += text(36, 190, 'in mind? Let’s talk.', { font: D, size: 58, fill: ink, spacing: -2 }) + `</g>`;
  b += `<g class="rise" style="${delay(0.15)}">${pill(40, 220, cfg.email, { fill: ink, color: ACCENT.cream, font: MB, size: 14, height: 44, padX: 20 }).svg}</g>`;
  b += text(40, 290, `Bahasa Indonesia or English  ·  ${cfg.location} (${cfg.timezone})`, { font: M, size: 12, fill: ink, opacity: 0.7 });
  return card({
    w: W,
    h: H,
    fill: ACCENT.tangerine,
    title: `Have a backend project in mind? Email ${cfg.email}`,
    fonts: [D, M, MB],
    css: `.ripple{transform-box:fill-box;transform-origin:center;animation:ripple 3.6s ease-out infinite;opacity:0}@keyframes ripple{from{transform:scale(1);opacity:.5}to{transform:scale(1.9);opacity:0}}`,
    body: b,
  });
}
