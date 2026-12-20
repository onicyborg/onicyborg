#!/usr/bin/env node
// Builds the profile: fetches GitHub data, renders every card, writes README.md.
//
//   GH_TOKEN=$(gh auth token) node profile/build.mjs   # fresh data
//   node profile/build.mjs --offline                   # reuse profile/data/github.json
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import config from './config.mjs';
import * as cards from './lib/cards.mjs';
import { fetchGitHub } from './lib/github.mjs';
import { computeStats } from './lib/stats.mjs';
import { ACCENT, THEMES, esc, fmt } from './lib/svg.mjs';

const ROOT = new URL('../', import.meta.url);
const DIST = new URL('dist/', import.meta.url);
const SNAPSHOT = new URL('data/github.json', import.meta.url);
const icons = JSON.parse(await readFile(new URL('assets/icons.json', import.meta.url), 'utf8'));

const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
let data;
if (token && !process.argv.includes('--offline')) {
  data = await fetchGitHub(config.login, token);
  await mkdir(new URL('data/', import.meta.url), { recursive: true });
  await writeFile(SNAPSHOT, JSON.stringify(data, null, 1) + '\n');
  console.log(`Fetched ${data.repos.length} public repos and ${data.days.length} days of contributions.`);
} else {
  data = JSON.parse(await readFile(SNAPSHOT, 'utf8'));
  console.log(`Using snapshot from ${data.fetchedAt}.`);
}
const stats = computeStats(data, config);

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
const written = [];
async function out(name, svg) {
  await writeFile(new URL(name + '.svg', DIST), svg);
  written.push(name);
}

/* Render ------------------------------------------------------------------ */
const repoByName = new Map(data.repos.map((r) => [r.name, r]));
const projects = config.projects.map((p) => {
  const repo = p.repo ? repoByName.get(p.repo) : null;
  if (p.repo && !repo) console.warn(`! ${p.repo} is not a public repo; its card has no live data.`);
  return {
    ...p,
    language: p.language ?? repo?.language ?? null,
    stars: repo?.stars ?? 0,
    link: p.link ?? repo?.url ?? p.live ?? `https://github.com/${config.login}`,
  };
});
const featured = new Set(config.projects.map((p) => p.repo));
const hidden = new Set([config.login, ...config.hideRecent]);
const recent = data.repos.filter((r) => !featured.has(r.name) && !hidden.has(r.name) && !r.archived).slice(0, 6);

const socials = [
  ['email', 'Email', config.email, `mailto:${config.email}`, ACCENT.tangerine],
  ['linkedin', 'LinkedIn', config.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), config.linkedin, ACCENT.cobalt],
  ['website', 'Portfolio', config.website.replace(/^https?:\/\//, ''), config.website, ACCENT.mint],
  ['github', 'GitHub', `@${config.login}`, `https://github.com/${config.login}`, ACCENT.butter],
];

await out('contributions', cards.contributions(stats, config));
await out('streak', cards.streak(stats));
await out('languages', cards.languages(stats));
await out('now', cards.now(config));
await out('footer', cards.footer(config));
for (const t of Object.values(THEMES)) {
  const s = '-' + t.name;
  await out('hero' + s, cards.hero(config, t));
  await out('heatmap' + s, cards.heatmap(stats, t));
  await out('h-projects' + s, cards.heading('01', 'Featured projects', `${projects.length} picks · click a card to open it`, t));
  await out('h-recent' + s, cards.heading('02', 'Recently shipped', 'updated daily from GitHub', t));
  await out('h-connect' + s, cards.heading('03', 'Connect', 'say hi anywhere', t));
  await out('stack' + s, cards.stack(config, icons, t));
  for (const [i, p] of projects.entries()) await out(`project-${i + 1}` + s, cards.project(p, i, t));
  for (const [i, r] of recent.entries()) await out(`recent-${i + 1}` + s, cards.recent(r, stats.today, t));
  for (const [kind, label, handle, , accent] of socials) await out(`social-${kind}` + s, cards.social(kind, label, handle, icons, t, accent));
}

/* README ------------------------------------------------------------------ */
const D = 'profile/dist/';
const img = (name, width, alt) => `<img src="${D}${name}.svg" width="${width}" alt="${esc(alt)}">`;
const themed = (name, width, alt) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${D}${name}-dark.svg"><img src="${D}${name}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;
const link = (href, inner) => `<a href="${esc(href)}">${inner}</a>`;
const gh = `https://github.com/${config.login}`;

const blocks = [
  link(config.website, themed('hero', '100%', `${config.name}, ${config.role}`)),
  link(gh, img('contributions', '50%', `${fmt(stats.allTime)} contributions since ${stats.since}`)) +
    link(gh, img('streak', '50%', `${stats.longest}-day longest streak`)),
  link(`${gh}?tab=repositories`, img('languages', '100%', `Top language: ${stats.languages[0]?.name ?? 'n/a'}`)),
  link(gh, themed('heatmap', '100%', `${fmt(stats.lastYear.total)} contributions in the last year`)),
  link(config.now.link, img('now', '100%', `Now building: ${config.now.title}`)),
  themed('h-projects', '100%', 'Featured projects'),
  projects.map((p, i) => link(p.link, themed(`project-${i + 1}`, '33.33%', `${p.title}: ${p.text}`))).join(''),
  link(`${gh}?tab=repositories&sort=updated`, themed('h-recent', '100%', 'Recently shipped')),
  recent.map((r, i) => link(r.url, themed(`recent-${i + 1}`, '33.33%', r.name))).join(''),
  themed('stack', '100%', 'Tech stack: ' + config.stack.flatMap(([, s]) => s.map((x) => icons[x].title)).join(', ')),
  themed('h-connect', '100%', 'Connect'),
  socials.map(([kind, label, , href]) => link(href, themed(`social-${kind}`, '25%', label))).join(''),
  link(`mailto:${config.email}`, img('footer', '100%', `Have a backend project in mind? Email ${config.email}`)),
];

const readme = `<!-- Generated by profile/build.mjs. Edit profile/config.mjs, not this file. -->

<div align="center">${blocks.join('')}</div>

<details>
<summary><b>Snake mode</b></summary>
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/${config.login}/${config.login}/output/github-contribution-grid-snake-dark.svg">
  <img src="https://raw.githubusercontent.com/${config.login}/${config.login}/output/github-contribution-grid-snake.svg" alt="Snake eating the contribution grid" width="100%">
</picture>
</details>

<p align="center"><sub>Cards are rebuilt daily by a GitHub Action · last update ${stats.today}</sub></p>
`;
await writeFile(new URL('README.md', ROOT), readme);

// Local preview that mimics the GitHub README column in both themes.
const previewBody = readme.replace(/<details>[\s\S]*<\/details>/, '');
const preview = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Profile preview</title>
<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:0}section{padding:24px}section.dark{background:#0d1117;color:#e6edf3;color-scheme:dark}section.light{background:#fff;color:#1f2328;color-scheme:light}article{max-width:880px;margin:auto;font:14px system-ui}img{max-width:100%;vertical-align:top}a{color:inherit}h4{font:600 12px ui-monospace;opacity:.6;margin:0 0 12px}</style>
<section class="dark"><h4>DARK</h4><article>${previewBody.replace(/<picture><source media="\(prefers-color-scheme: dark\)" srcset="([^"]+)"><img src="[^"]+"/g, '<picture><img src="$1"')}</article></section>
<section class="light"><h4>LIGHT</h4><article>${previewBody.replace(/<source media="\(prefers-color-scheme: dark\)" srcset="[^"]+">/g, '')}</article></section>
</html>`;
await writeFile(new URL('preview.html', ROOT), preview);

console.log(`Wrote README.md and ${written.length} cards.`);
