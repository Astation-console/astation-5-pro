import { strict as assert } from 'node:assert';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../', import.meta.url));
const htmlPath = join(root, '500km-tunnel/index.html');
const html = await readFile(htmlPath, 'utf8');

assert.equal((html.match(/<\\/html>/g) || []).length, 1, 'HTML must have exactly one closing html tag');
assert.equal((html.match(/<\\/script>/g) || []).length, 1, 'HTML must have exactly one closing script tag');
assert.ok(html.trim().endsWith('</html>'), 'No stray code may appear after the document');
for (const id of ['scene','overlay','start','continue','action','panel','panelMain','panelUpgrade','joystick','money','bag','depth']) {
  assert.ok(html.includes('id="' + id + '"'), 'Missing UI element: ' + id);
}
for (const feature of ['function detect()','function mineRock()','function backpackUpgrade()','minedInside','branchesTaken','THREE.WebGLRenderer']) {
  assert.ok(html.includes(feature), 'Missing game feature: ' + feature);
}

const script = html.match(/<script type="module">([\\s\\S]*?)<\\/script>/);
assert.ok(script, 'Module script not found');
const syntaxPath = join(root, '500km-tunnel/.game-syntax-check.mjs');
await writeFile(syntaxPath, script[1]);
const syntax = spawnSync(process.execPath, ['--check', syntaxPath], { encoding: 'utf8' });
await rm(syntaxPath, { force: true });
assert.equal(syntax.status, 0, 'Game JavaScript syntax error:\\n' + syntax.stderr);

const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json' };
const server = createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const relative = normalize(pathname).replace(/^([/\\\\])+/, '');
    let path = join(root, relative || 'index.html');
    if (pathname.endsWith('/')) path = join(root, relative, 'index.html');
    const data = await readFile(path);
    res.writeHead(200, { 'content-type': mime[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise(resolve => server.listen(4173, '127.0.0.1', resolve));

const browser = await chromium.launch({ headless:true, args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-webgl'] });
const errors = [];
const page = await browser.newPage({ viewport:{width:1280,height:800} });
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
try {
  await page.goto('http://127.0.0.1:4173/500km-tunnel/', { waitUntil:'domcontentloaded' });
  await page.click('#start');
  await page.waitForSelector('#scene canvas', { timeout:20000 });
  await page.waitForFunction(() => document.querySelector('#overlay').style.display === 'none');
  assert.equal(await page.locator('#action').innerText(), 'ROZEJRZYJ SIĘ');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(450);
  await page.keyboard.up('KeyW');
  await page.setViewportSize({ width:390, height:844 });
  await page.waitForTimeout(250);
  assert.ok(await page.locator('#joystick').isVisible(), 'Touch joystick should be visible on mobile');
  assert.ok(await page.locator('#action').isVisible(), 'Action button should remain visible on mobile');
  await page.screenshot({ path:join(root,'500km-tunnel/mobile-qa.png'), fullPage:true });
  await page.reload({ waitUntil:'domcontentloaded' });
  assert.ok(await page.locator('#continue').isVisible(), 'Continue button should appear after autosave');
  assert.equal(errors.length, 0, 'Browser errors:\\n' + errors.join('\\n'));
  console.log('500 KM TUNNEL QA PASS: module syntax, WebGL boot, desktop movement, mobile HUD and autosave.');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
