import test from 'node:test';
import assert from 'node:assert/strict';
import { readList, writeList } from '../lib/storage.js';
import { isTask } from '../lib/domain.js';
const task = { id: '1', text: 'Tester', done: false };
test('une nouvelle session démarre sans avertissement', () => { assert.deepEqual(readList('key', isTask, { getItem: () => null }), { items: [], warning: '' }); });
test('sauvegarde puis restaure des données valides', () => { const data = new Map(); const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }; assert.equal(writeList('key', [task], storage), true); assert.deepEqual(readList('key', isTask, storage).items, [task]); });
test('une sauvegarde corrompue est signalée sans effacer le stockage', () => { for (const raw of ['{', '{}', '[1]', JSON.stringify([task, task])]) { let writes = 0; const result = readList('key', isTask, { getItem: () => raw, setItem: () => writes++ }); assert.equal(result.items.length, 0); assert.ok(result.warning); assert.equal(writes, 0); } });
test('le refus du stockage ne fait pas planter la session', () => { const storage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('quota'); } }; assert.ok(readList('key', isTask, storage).warning); assert.equal(writeList('key', [task], storage), false); assert.equal(writeList('key', [], undefined), false); });
