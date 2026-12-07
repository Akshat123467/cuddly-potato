import esbuild from 'esbuild';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ENTRYPOINTS = [
  {
    entry: path.join(ROOT, 'api', '_src', 'billionaires', 'live.ts'),
    outfile: path.join(ROOT, 'api', 'billionaires', 'live.js'),
  },
  {
    entry: path.join(ROOT, 'api', '_src', 'billionaires', 'verify.ts'),
    outfile: path.join(ROOT, 'api', 'billionaires', 'verify.js'),
  },
  {
    entry: path.join(ROOT, 'api', '_src', 'chat.ts'),
    outfile: path.join(ROOT, 'api', 'chat.js'),
  },
  {
    entry: path.join(ROOT, 'api', '_src', 'wealth-plan', 'analyze.ts'),
    outfile: path.join(ROOT, 'api', 'wealth-plan', 'analyze.js'),
  },
];

for (const item of ENTRYPOINTS) {
  await esbuild.build({
    entryPoints: [item.entry],
    outfile: item.outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    packages: 'external',
    legalComments: 'none',
    banner: {
      js: '// Auto-generated standalone ESM Vercel serverless bundle. Edit sources in api/_src/ and api/_lib/.',
    },
  });
}

console.log(`Built ${ENTRYPOINTS.length} standalone ESM Vercel API handlers.`);
