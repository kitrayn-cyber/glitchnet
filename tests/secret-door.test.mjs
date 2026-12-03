import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseDestination, readSave, writeSave, SAVE_KEY } from '../assets/secrets/portal.mjs';

test('weighted portal reaches each destination at its boundaries', () => {
  assert.equal(chooseDestination(() => 0).id, 'garden');
  assert.equal(chooseDestination(() => .5499).id, 'garden');
  assert.equal(chooseDestination(() => .55).id, 'glitch');
  assert.equal(chooseDestination(() => .8999).id, 'glitch');
  assert.equal(chooseDestination(() => .9).id, 'shop');
  assert.equal(chooseDestination(() => .9999).id, 'shop');
});
test('discoveries and collectibles survive a save and malformed or unavailable storage is safe', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  const save = { discovered: ['garden', 'shop'], collected: ['garden:moonflower'] };
  assert.equal(writeSave(storage, save), true);
  assert.deepEqual(readSave(storage), save);
  values.set(SAVE_KEY, '{broken');
  assert.deepEqual(readSave(storage), { discovered: [], collected: [] });
  assert.equal(writeSave(null, save), false);
  assert.deepEqual(readSave(null), { discovered: [], collected: [] });
});
