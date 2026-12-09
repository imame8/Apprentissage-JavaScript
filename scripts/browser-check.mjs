// Optional browser integration check. Start server.mjs and an isolated Edge/Chrome
// with --headless=new --remote-debugging-port=9224 before running this file.
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin = process.env.TEST_ORIGIN ?? 'http://127.0.0.1:4173';
const endpoint = process.env.CDP_ENDPOINT ?? 'http://127.0.0.1:9224';
const tabs = await (await fetch(`${endpoint}/json/list`)).json();
const ws = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
let sequence = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message', event => { const data = JSON.parse(event.data); if (data.id) { const call = pending.get(data.id); if (!call) return; pending.delete(data.id); data.error ? call.reject(new Error(data.error.message)) : call.resolve(data.result); } else if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text); });
function send(method, params = {}) { return new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) { const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.text); return result.result.value; }
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitFor(expression, timeout = 15000) { const end = Date.now() + timeout; while (Date.now() < end) { if (await evaluate(expression)) return; await delay(100); } throw new Error(`Timeout: ${expression}`); }
async function go(path) { await send('Page.navigate', { url: origin + path }); await waitFor(`document.readyState === 'complete' && document.querySelector('main') !== null`); await delay(100); }
async function screenshot(name) { const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); await writeFile(`browser-evidence/${name}.png`, Buffer.from(result.data, 'base64')); }
await send('Page.enable'); await send('Runtime.enable');
await mkdir('browser-evidence', { recursive: true });
const report = { browser: (await (await fetch(`${endpoint}/json/version`)).json()).Browser, local: [], api: [], mobile: [] };
try {
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await go('/'); assert.equal(await evaluate(`document.querySelectorAll('.demo-card').length`), 6); await screenshot('index-desktop'); report.local.push('Galerie : six liens de démos');
  await go('/demos/compteur/'); await evaluate(`document.querySelector('#plus').click(); document.querySelector('#plus').click()`); assert.equal(await evaluate(`document.querySelector('#count').textContent`), '2'); await evaluate(`document.querySelector('#step').value = '10'; document.querySelector('#minus').click()`); assert.equal(await evaluate(`document.querySelector('#count').textContent`), '-8'); await evaluate(`document.querySelector('#reset').click()`); assert.equal(await evaluate(`document.querySelector('#count').textContent`), '0'); report.local.push('Compteur : incrémentation, pas de 10, reset');
  await go('/demos/todo/'); await evaluate(`document.querySelector('#task').value = 'Tâche de vérification'; document.querySelector('#form').requestSubmit()`); assert.equal(await evaluate(`document.querySelectorAll('#list li').length`), 1); await go('/demos/todo/'); assert.equal(await evaluate(`document.querySelectorAll('#list li').length`), 1); await evaluate(`document.querySelector('#list input').click()`); assert.equal(await evaluate(`document.querySelector('#done').textContent`), '1'); await evaluate(`document.querySelector('#clear').click()`); assert.equal(await evaluate(`document.querySelectorAll('#list li').length`), 0); report.local.push('Todo : ajout, persistance après rechargement, statut, suppression');
  await go('/demos/stock/'); await evaluate(`document.querySelector('#name').value = 'Carnet de test'; document.querySelector('#quantity').value = '2'; document.querySelector('#price').value = '1.29'; document.querySelector('#form').requestSubmit()`); assert.equal(await evaluate(`document.querySelector('#units').textContent`), '2'); assert.match(await evaluate(`document.querySelector('#value').textContent`), /2,58/); await evaluate(`document.querySelector('#list button').click()`); assert.equal(await evaluate(`document.querySelector('#units').textContent`), '1'); await screenshot('stock-desktop'); await go('/demos/stock/'); assert.equal(await evaluate(`document.querySelector('#units').textContent`), '1'); report.local.push('Stock : ajout, valeur exacte, quantité, persistance');
  await go('/demos/depenses/'); await evaluate(`document.querySelector('#name').value = 'Livre de test'; document.querySelector('#amount').value = '12.50'; document.querySelector('#date').value = '2026-12-09'; document.querySelector('#form').requestSubmit()`); assert.match(await evaluate(`document.querySelector('#total').textContent`), /12,50/); await evaluate(`document.querySelector('#month').value = '2026-11'; document.querySelector('#month').dispatchEvent(new Event('change'))`); assert.equal(await evaluate(`document.querySelector('#number').textContent`), '0'); await evaluate(`document.querySelector('#all').click()`); assert.equal(await evaluate(`document.querySelector('#number').textContent`), '1'); await go('/demos/depenses/'); assert.equal(await evaluate(`document.querySelector('#number').textContent`), '1'); report.local.push('Dépenses : ajout, calcul, filtre mensuel, persistance');
  await go('/demos/crud/');
  for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
    await evaluate(`document.querySelector('#method').value = '${method}'; document.querySelector('#method').dispatchEvent(new Event('change')); document.querySelector('#form').requestSubmit()`);
    await waitFor(`!document.querySelector('button[type="submit"]').disabled`, 16000);
    const status = await evaluate(`document.querySelector('#notice').textContent`);
    report.api.push({ method, status, success: status.includes('réussi') });
  }
  await screenshot('crud-desktop');
  await go('/demos/recherche/'); await evaluate(`document.querySelector('#query').value = 'astronomie'; document.querySelector('#form').requestSubmit()`); await waitFor(`!document.querySelector('#submit').disabled`, 16000); report.api.push({ service: 'Open Library', status: await evaluate(`document.querySelector('#notice').textContent`), cards: await evaluate(`document.querySelectorAll('.book').length`) }); await screenshot('recherche-desktop');
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
  for (const path of ['/', '/demos/compteur/', '/demos/todo/', '/demos/stock/', '/demos/depenses/', '/demos/crud/', '/demos/recherche/']) { await go(path); const dimensions = await evaluate(`({ width: document.documentElement.clientWidth, content: document.documentElement.scrollWidth })`); assert.ok(dimensions.content <= dimensions.width, `Overflow ${path}: ${JSON.stringify(dimensions)}`); report.mobile.push({ path, ...dimensions }); }
  await go('/'); await screenshot('index-mobile');
  assert.deepEqual(errors, []); report.runtimeErrors = errors;
  console.log(JSON.stringify(report, null, 2)); await writeFile('browser-evidence/report.json', JSON.stringify(report, null, 2));
} finally { ws.close(); }
