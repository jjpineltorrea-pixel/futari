// Empaqueta la app web en www/ (lo que Capacitor mete en la APK).
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const n = Number(process.env.BUILD_NUMBER || 0);
const version = n ? `1.0.${n}` : pkg.version;
rmSync('www', { recursive: true, force: true });
mkdirSync('www/fonts', { recursive: true });
cpSync('web', 'www', { recursive: true });
for (const [f, ws] of [['zen-old-mincho', [500, 700]], ['zen-kaku-gothic-new', [400, 500, 700]], ['klee-one', [400, 600]]])
  for (const w of ws) for (const s of ['latin', 'latin-ext']) cpSync(`node_modules/@fontsource/${f}/files/${f}-${s}-${w}-normal.woff2`, `www/fonts/${f}-${s}-${w}.woff2`);
await build({ entryPoints: ['src/main.js'], bundle: true, outfile: 'www/app.js', format: 'iife', target: 'es2020', minify: true,
  define: { __VERSION__: JSON.stringify(version), __BUILD__: String(n) } });
console.log('www listo', version);
