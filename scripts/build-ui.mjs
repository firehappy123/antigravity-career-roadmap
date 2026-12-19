import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const result = await esbuild.build({
  entryPoints: [path.join(rootDir, 'ui', 'main.tsx')],
  bundle: true,
  write: false,
  outdir: distDir,
  format: 'iife',
  target: ['es2022'],
  minify: true,
  jsx: 'automatic',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  loader: {
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.css': 'css',
  },
});

let jsCode = '';
let cssCode = '';
for (const file of result.outputFiles) {
  if (file.path.endsWith('.js')) jsCode += file.text;
  if (file.path.endsWith('.css')) cssCode += file.text;
}

// Escape </script> inside bundled JS so inline script tag never closes early
const safeJs = jsCode.replace(/<\/script>/gi, '<\\/script>');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>学习与工程进度看板</title>
  <style>${cssCode}</style>
</head>
<body>
  <div id="root"></div>
  <script>${safeJs}</script>
</body>
</html>`;

const outPath = path.join(distDir, 'app.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built single-file MCP App: ${outPath} (${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KiB)`);
