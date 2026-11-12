import test from 'node:test';
import assert from 'node:assert/strict';
import { redRiver, redRiverFingerstyle } from '../src/red-river.js';

const OPEN = [64, 59, 55, 50, 45, 40];
const CAPO = 2;

test('fingerstyle Red River keeps every melody note', () => {
  for (const note of redRiver.events) {
    const event = redRiverFingerstyle.events.find(item => Math.abs(item.at - note.at) < 1e-6);
    assert.ok(event?.notes.includes(note.notes[0]), `melody at ${note.at}`);
  }
});

test('fingerstyle Red River tab matches what it plays', () => {
  for (const event of redRiverFingerstyle.events) {
    const strings = event.parts.map(part => part.string);
    assert.equal(new Set(strings).size, strings.length, `two notes on one string at ${event.at}`);
    event.parts.forEach((part, i) => assert.equal(OPEN[part.string - 1] + part.fret + CAPO, event.notes[i], `beat ${event.at}`));
  }
});

test('every chord bar starts with its root in the bass', () => {
  const roots = { D: 2, A: 9, G: 7 };
  redRiverFingerstyle.chords.forEach((chord, bar) => {
    if (!chord) return;
    const first = redRiverFingerstyle.events.find(event => Math.abs(event.at - bar * 4) < 1e-6);
    const bass = Math.min(...first.notes) - CAPO;
    assert.equal(bass % 12, roots[chord], `bar ${bar + 1}`);
  });
});
