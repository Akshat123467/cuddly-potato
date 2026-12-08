import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const LIVE_SITE = path.join(ROOT, 'public', 'live-site');

if (!fs.existsSync(DIST)) {
  console.error('dist/ not found. Run vite build first.');
  process.exit(1);
}

// 1. Preserve built React SPA (/advisor) as dist/advisor.html so Vercel cleanUrls serves /advisor natively
const builtSpaIndex = path.join(DIST, 'index.html');
const advisorOut = path.join(DIST, 'advisor.html');
if (fs.existsSync(builtSpaIndex)) {
  let html = fs.readFileSync(builtSpaIndex, 'utf8');
  const title = 'Personal Financial Advisor &amp; ₹ INR Wealth Plan (Free)';
  const desc =
    'Ask personal finance questions and build a custom ₹ INR wealth plan for SIPs, EMIs, emergency funds &amp; goals—100% free with zero sign-up.';
  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/i, `<meta name="description" content="${desc}" />`)
    .replace(/<meta\s+property="og:title"[\s\S]*?\/>/i, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/i, `<meta property="og:description" content="${desc}" />`);
  fs.writeFileSync(advisorOut, html, 'utf8');
}

// 2. Remove unused intermediate copies copied from public/ that bloat static deployments
for (const unused of [
  'live-site',
  'improved-site',
  'mobile-vercel',
  'Billionaire-Watch-SEO-Optimized.zip',
  'spend-elon-money.html',
]) {
  const target = path.join(DIST, unused);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

// 3. Copy public/live-site/* directly into dist/ root (excluding build/host config clutter)
const EXCLUDE_TOP_LEVEL = new Set([
  '.github',
  'scripts',
  'netlify',
  'HANDOVER.md',
  'netlify.toml',
  '_redirects',
  'vercel.json',
  'CNAME',
]);

function copyRecursive(srcDir, destDir, isRoot = false) {
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (isRoot && EXCLUDE_TOP_LEVEL.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath, false);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyRecursive(LIVE_SITE, DIST, true);

// 4. Flatten dist/profiles/*.html into dist/billionaire/*.html and remove dist/profiles/
//    to avoid cleanUrls collision between dist/profiles.html and dist/profiles/.
const distProfilesDir = path.join(DIST, 'profiles');
const distBillionaireDir = path.join(DIST, 'billionaire');
if (fs.existsSync(distProfilesDir)) {
  if (!fs.existsSync(distBillionaireDir)) fs.mkdirSync(distBillionaireDir, { recursive: true });
  for (const entry of fs.readdirSync(distProfilesDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.html')) {
      fs.copyFileSync(path.join(distProfilesDir, entry.name), path.join(distBillionaireDir, entry.name));
    }
  }
  fs.rmSync(distProfilesDir, { recursive: true, force: true });
}

console.log('Prepared dist/ for both Vercel static+serverless (/billionaire/[slug]) and Express production.');
