import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {MODELS} from '../src/worker.js';
const call = (run, {code = 'été 42', photos = ['/9j/abc'], env = {}} = {}) => worker.fetch(new Request('https://x/api/fiche', {
  method: 'POST', headers: {'x-code': encodeURIComponent(code)}, body: JSON.stringify({photos, matiere: 'Maths'})}), {CODE_FAMILLE: 'été 42', AI: {run}, ...env});
const good = async () => ({choices: [{finish_reason: 'stop', message: {content: 'TITRE: x\n- y'}}]});
test('renvoie la fiche', async () => {
  let seen; const r = await call(async (m, p) => { seen = [m, p]; return good(); });
  assert.equal(r.status, 200); assert.equal((await r.json()).texte, 'TITRE: x\n- y');
  assert.equal(seen[0], MODELS[0]); assert.equal(seen[1].messages[1].content.length, 2);
});
test('mauvais code : IA jamais appelée', async () => {
  let n = 0; const r = await call(async () => { n++; return good(); }, {code: 'non'});
  assert.equal(r.status, 401); assert.equal(n, 0);
});
test('code non réglé', async () => assert.equal((await call(good, {env: {CODE_FAMILLE: undefined}})).status, 503));
test('photos invalides', async () => {
  for (const photos of [[], ['<svg>'], Array(6).fill('/9j/a'), 'x']) assert.equal((await call(good, {photos})).status, 400);
});
test('modèle de secours', async () => {
  const seen = []; const r = await call(async m => { seen.push(m); if (seen.length === 1) throw new Error('3040: Capacity'); return good(); });
  assert.equal(r.status, 200); assert.deepEqual(seen, MODELS);
});
test('quota du jour', async () => {
  const r = await call(async () => { throw new Error('4006: you have used up your daily free allocation of 10,000 neurons'); });
  assert.equal(r.status, 429); assert.equal((await r.json()).erreur, 'quota');
});
test('réponse coupée', async () => assert.equal((await call(async () => ({choices: [{finish_reason: 'length', message: {content: 'abc'}}]}))).status, 502));
