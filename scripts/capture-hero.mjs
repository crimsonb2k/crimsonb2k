import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';
import gifenc from 'gifenc';

const { GIFEncoder, quantize, applyPalette } = gifenc;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'site', 'dist');
const outPath = path.join(rootDir, 'assets', 'hero-hologram.gif');

const WIDTH = 860;
const HEIGHT = 468;
const TOTAL_FRAMES = 40;
const FRAME_DELAY_MS = 75; // ~13.3 fps smooth 3.0s seamless loop

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function findBrowserExecutable() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Could not find Chrome or Edge executable for headless WebGL capture.');
}

function startStaticServer(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const fullPath = path.join(root, relPath);
      if (!fullPath.startsWith(root) || !fs.existsSync(fullPath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

async function run() {
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('Missing site/dist/index.html. Run `npm run site:build` before capturing.');
  }

  const executablePath = findBrowserExecutable();
  const { server, port } = await startStaticServer(distDir);
  console.log(`Serving built 3D deck on http://127.0.0.1:${port}/?capture=1`);

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--no-sandbox'
    ]
  });

  try {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1
    });

    await page.goto(`http://127.0.0.1:${port}/?capture=1`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean(window.__HOLO_DECK__?.ready), { timeout: 15000 });

    const gif = GIFEncoder();

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const progress = i / TOTAL_FRAMES;
      await page.evaluate((p) => {
        window.__HOLO_DECK__.setLoopProgress(p);
      }, progress);

      const pngBuffer = await page.screenshot({ type: 'png' });
      const png = PNG.sync.read(pngBuffer);
      const palette = quantize(png.data, 128);
      const index = applyPalette(png.data, palette);

      gif.writeFrame(index, WIDTH, HEIGHT, {
        palette,
        delay: FRAME_DELAY_MS
      });

      if ((i + 1) % 12 === 0 || i === TOTAL_FRAMES - 1) {
        console.log(`Captured frame ${i + 1}/${TOTAL_FRAMES}`);
      }
    }

    gif.finish();
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, Buffer.from(gif.bytes()));
    const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`Saved 3D hero animation to ${outPath} (${sizeKb} KB)`);
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
