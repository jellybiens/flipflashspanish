// Every outfit can do everything, in every world, as a man and as a woman: whoever adds one finds here what is still missing.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import { CH_CREW } from '../../src/features/adventure/arcade/pirate/crew-data.js';
import { CH_OUTFITS, chHeroCrew, chHeroSheet } from '../../src/features/adventure/arcade/outfits.js';
import { CH_ICONS } from '../../src/shared/icon-data.js';
import { CH_SHEETS } from '../../src/features/adventure/arcade/sprite-data.js';

const all = CH_OUTFITS.flatMap((o) => ['man', 'woman'].map((body) => [o.id, body]));
const root = new URL('../../', import.meta.url);

test('the first world: every outfit has every move the knight has, with as many pictures', () => {
  // what goes round and round may have its own number of pictures; the rest has to end when the scene says so
  const own = ['idle', 'ready', 'walk', 'run', 'climb', 'sheathe', 'hop', 'wave', 'gaze', 'stretch', 'tap', 'twirl'];
  const pattern = CH_SHEETS.man.moves;
  for (const [outfit, body] of all) {
    const name = chHeroSheet(outfit, body), sheet = CH_SHEETS[name];
    assert.ok(sheet, `${name} has no sheet`);
    assert.ok(fs.existsSync(new URL(sheet.src, root)), `${sheet.src} is not there`);
    for (const [move, frames] of Object.entries(pattern)) {
      const mine = sheet.moves[move];
      assert.ok(mine && mine.length, `${name} cannot ${move}`);
      if (!own.includes(move)) assert.deepEqual(mine.map((q) => q[1]), frames.map((q) => q[1]), `${name}: ${move} takes another time than the knight's`);
      for (const [f] of mine) {
        const [x, y, w, h] = sheet.frames[f];
        assert.ok(w > 8 && h > 8 && x + w <= sheet.w && y + h <= sheet.h, `${name}: a picture of ${move} is not on the sheet`);
      }
    }
  }
});
test('the pirate world: every outfit has every move the pirate has, at the same times and with its hands', () => {
  const pattern = CH_CREW.man.moves;
  for (const [outfit, body] of all) {
    const name = chHeroCrew(outfit, body), crew = CH_CREW[name];
    assert.ok(crew, `${name} has no sheet`);
    assert.ok(fs.existsSync(new URL(Object.values(crew.looks)[0], root)));
    assert.ok(CH_CREW.props.moves[`hat-${name}`], `there is no hat of ${name} for the parrot`);
    for (const [move, m] of Object.entries(pattern)) {
      const mine = crew.moves[move];
      assert.ok(mine, `${name} cannot ${move}`);
      const { f, ...times } = mine, { f: g, ...wanted } = m;
      assert.deepEqual([f.length, times], [g.length, wanted], `${name}: ${move}`);
      assert.equal(crew.hands[move].length, f.length);
      f.forEach((i) => assert.ok(i === -1 || crew.frames[i], `${name}: a picture of ${move} is missing`));
    }
  }
});
test('every outfit has a name in both languages, a logo, and a world that opens it', () => {
  assert.equal(CH_OUTFITS[0].after, undefined, 'the first one is there from the start');
  for (const o of CH_OUTFITS) {
    assert.ok(o.en && o.es && o.world);
    assert.ok(CH_ICONS[`outfit-${o.id}`], `${o.id} has no logo`);
    if (o.after) assert.equal(o.after, `w${o.world - 1}`);
  }
});
