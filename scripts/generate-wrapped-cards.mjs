// Renders the Wrapped share cards to PNG (1200x627) in public/wrapped/.
// Usage: npm run build && npm run wrapped:cards   (needs a Chromium; set CHROME_PATH to override)
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const outDir = path.join(root, 'public/wrapped');
const PORT = 4179;
const ids = ['hero', 'foundations', 'new-voices'];

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { cwd: root, stdio: 'ignore' });
try {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(`http://localhost:${PORT}/`)).ok) break;
    } catch { /* server still starting */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 627 } });
  fs.mkdirSync(outDir, { recursive: true });
  for (const id of ids) {
    await page.goto(`http://localhost:${PORT}/2026/card/${id}`);
    await page.waitForSelector('#wrapped-card');
    await page.locator('#wrapped-card').screenshot({ path: path.join(outDir, `card-${id}.png`) });
    console.log(`Wrote public/wrapped/card-${id}.png`);
  }
  await browser.close();
} finally {
  server.kill();
}
