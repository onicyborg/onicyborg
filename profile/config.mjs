// Everything personal lives here. Edit this file, then run `node profile/build.mjs`.
// Numbers (contributions, streaks, languages, recent repos) are fetched from GitHub on every build.

export default {
  login: 'onicyborg',
  name: 'Akhmad Fauzi',
  firstName: 'Akhmad',
  lastName: 'Fauzi',
  role: 'Backend-focused Full Stack Developer',
  summary: 'I design REST APIs and the systems behind them: clean architecture, typed contracts and docs that stay true.',
  location: 'Depok, Indonesia',
  timezone: 'UTC+7',
  available: true,
  availableLabel: 'OPEN TO WORK',
  email: 'akhmadfauzy40@gmail.com',
  website: 'https://geats-portfolio.vercel.app',
  linkedin: 'https://www.linkedin.com/in/geats/',
  highlights: ['NestJS', 'Laravel', 'PostgreSQL', 'Prisma', 'BullMQ'],

  // The JSON response printed in the hero terminal.
  hero: {
    request: 'GET /v1/engineers/akhmad-fauzi',
    body: [
      ['role', '"backend engineer"'],
      ['stack', '["NestJS", "Laravel", "PostgreSQL"]'],
      ['principles', '["clean architecture", "API-first"]'],
      ['docs', '"OpenAPI, always"'],
      ['based_in', '"Depok, ID"'],
      ['available', 'true'],
    ],
  },

  // What you are focused on right now. The pipeline is drawn left to right.
  now: {
    title: 'ScamTracker',
    text: 'A community scam-reporting platform: evidence uploads, moderation, case exports and automatic image redaction.',
    link: 'https://github.com/onicyborg/scam-tracker-be',
    pipeline: [
      { label: 'Next.js', sub: 'web' },
      { label: 'NestJS', sub: 'REST API' },
      { label: 'Redis', sub: 'queue · rate limit' },
      { label: 'BullMQ', sub: 'worker' },
      { label: 'PostgreSQL', sub: 'Drizzle' },
      { label: 'R2', sub: 'evidence' },
    ],
  },

  // Featured projects: `repo` pulls live stars and language; `link` overrides where the card points.
  projects: [
    {
      repo: 'scam-tracker-be',
      title: 'ScamTracker API',
      text: 'NestJS API with Drizzle migrations, Redis rate limiting and R2 evidence storage.',
      tags: ['NestJS', 'Drizzle', 'Redis'],
    },
    {
      repo: 'scam-tracker-worker',
      title: 'ScamTracker Worker',
      text: 'BullMQ jobs for evidence scans, image redaction and PDF, CSV and XLSX case exports.',
      tags: ['BullMQ', 'PDFKit', 'R2'],
    },
    {
      repo: 'bilcode-project-monitoring-be',
      title: 'Bilcode Monitoring',
      text: 'Project monitoring backend on NestJS 11, Prisma 7 and PostgreSQL 18.',
      tags: ['NestJS', 'Prisma', 'PostgreSQL'],
      live: 'https://bilcode-project-monitoring-fe.vercel.app',
    },
    {
      repo: 'catat-denda-be',
      title: 'Catat Denda',
      text: 'Fine tracking app: a versioned /api/v1 REST backend with a Next.js frontend.',
      tags: ['NestJS', 'Prisma', 'Next.js'],
      live: 'https://catat-denda-fe.vercel.app',
    },
    {
      title: 'Finance Workspace API',
      text: 'Multi-workspace personal finance API with rotating refresh tokens and Swagger docs.',
      tags: ['NestJS', 'Prisma', 'JWT'],
      language: 'TypeScript',
      link: 'https://finance-workspace-api.vercel.app',
      live: 'https://finance-workspace-api.vercel.app',
    },
    {
      repo: 'k2-net-whatsapp-gateway',
      title: 'K2-Net WA Gateway',
      text: 'Token-protected WhatsApp notification microservice for the K2-Net app, on Node.js and Baileys.',
      tags: ['Node.js', 'Baileys', 'REST'],
    },
  ],

  // Repos left out of "Recently shipped" (this profile repo is always left out).
  hideRecent: ['next.js-vibecoding-claude', 'Tugas-Pemweb-2'],

  // Language stats ignore markup and stylesheets so they reflect the code you write.
  ignoreLanguages: ['HTML', 'CSS', 'SCSS', 'Less', 'Hack'],

  // Tech stack rows: simple-icons slugs from assets/icons.json.
  stack: [
    ['Backend', ['nestjs', 'laravel', 'php', 'nodedotjs', 'typescript', 'python']],
    ['Data', ['postgresql', 'mysql', 'redis', 'prisma', 'drizzle', 'cloudflare']],
    ['API & Ops', ['swagger', 'postman', 'jsonwebtokens', 'docker', 'podman', 'nginx', 'linux', 'githubactions']],
    ['Frontend', ['nextdotjs', 'react', 'tailwindcss', 'shadcnui', 'threedotjs', 'vercel']],
  ],
};
