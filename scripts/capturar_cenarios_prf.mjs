import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PRF_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({ channel: 'msedge' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve('dashboard/preview_prf.html')).href);
  await page.waitForSelector('#ld-prf-root[data-ready=true]');
  const snapshot = () => page.evaluate(() => document.querySelector('#ld-prf-root').__ldApp.snapshot());
  const save = name => page.screenshot({ path: 'prints/' + name + '.png', fullPage: true });
  const clear = () => page.locator('[data-clear]').click();
  const open = key => page.locator('[data-picker=' + key + ']').click();
  const search = value => page.locator('[data-filter-search]').fill(value);
  const close = () => page.keyboard.press('Escape');
  const readout = page.locator('[data-readout]');

  let state = await snapshot();
  assert.equal(state.stats.acidentes, 5513);
  assert.equal(state.stats.mortes, 574);
  assert.equal((100 * state.stats.percentualGrave).toFixed(1), '35.0');
  await save('02-analise-completa');
  const kpis = await page.locator('[data-kpis]').boundingBox();
  await page.screenshot({ path: 'prints/03-visao-geral.png', clip: { x: 0, y: 0, width: 1440, height: Math.ceil(kpis.y + kpis.height + 16) } });

  await open('mes');
  for (const year of ['2024', '2025']) {
    await page.locator('[data-filter-choices] summary').getByText(year, { exact: true }).click();
    await page.locator('[data-choice=mes][data-group][value="' + year + '"]').check();
  }
  assert.equal((await snapshot()).stats.acidentes, 2281);
  await close();
  await save('04-anos-2024-2025');
  await clear();

  await open('rodovia');
  await search('BR-116');
  await page.locator('[data-choice=trechoChave]').first().check();
  await close();
  state = await snapshot();
  assert.equal(state.stats.acidentes, 842);
  assert.match(await readout.innerText(), /BR-116 · km 0 a <10/);
  await save('05-br116-km0-10');

  await open('fase');
  await search('Plena Noite');
  await page.locator('[data-choice=fase]').check();
  await close();
  assert.equal((await snapshot()).stats.acidentes, 264);
  const comparison = await readout.innerText();
  assert.match(comparison, /97\/264.*36,7%/);
  assert.match(comparison, /103\/515.*20,0%/);
  assert.match(comparison, /16,7 p\.p\./);
  await save('06-comparacao-noite-dia');
  await clear();

  const affected = async () => Promise.all(['[data-municipios]', '[data-causas]', '[data-trechos]', '[data-monthly]'].map(selector => page.locator(selector).innerHTML()));
  const original = await affected();
  await page.locator('[data-all-types]').click();
  const types = page.locator('[data-tipos]');
  await types.getByRole('button', { name: /Atropelamento de Pedestre/ }).click();
  assert.equal((await snapshot()).stats.acidentes, 398);
  const pedestrian = await affected();
  assert(pedestrian.every((value, i) => value !== original[i]));
  await page.mouse.move(0, 0);
  await save('07a-filtragem-cruzada-pedestre');
  await types.getByRole('button', { name: /Colisão frontal/ }).click({ modifiers: ['Control'] });
  state = await snapshot();
  assert.deepEqual(state.filters.tipo, ['Atropelamento de Pedestre', 'Colisão frontal']);
  const selectedCount = await page.evaluate(() => {
    const payload = JSON.parse(document.querySelector('.ld-data').textContent);
    const selected = payload.tipos.filter(type => ['Atropelamento de Pedestre', 'Colisão frontal'].includes(type.rotulo));
    const keys = new Set(selected.map(type => type.k));
    return payload.baseInterativa.filter(row => keys.has(row.c)).length;
  });
  assert.equal(state.stats.acidentes, selectedCount);
  assert((await affected()).every((value, i) => value !== pedestrian[i]));
  await page.mouse.move(0, 0);
  await save('07b-filtragem-cruzada-ctrl-clique');
  await clear();

  await page.locator('[data-trechos] [data-investigate]').first().click();
  state = await snapshot();
  assert.equal(state.stats.acidentes, 842);
  assert.match(await readout.innerText(), /Vistoriar/);
  await page.mouse.move(0, 0);
  await save('08-investigacao-do-trecho');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ total: 5513, anos: 2281, trecho: 842, noite: 264, dia: 515, pedestre: 398, tiposCombinados: selectedCount, errors }));
} finally {
  await browser.close();
}
