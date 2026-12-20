import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { songs } from '../src/curriculum.js';
import { songScores } from '../src/lessons.js';
import { classics } from '../src/classic-songs.js';
import { scoreGlyphs } from '../scripts/score-glyphs.mjs';

test('曲库登记、难度、谱行与小节坐标一致', () => {
  const ids = new Set(songs.map(s => s.id));
  assert.equal(ids.size, songs.length);
  for (const song of songs) {
    assert.equal(Boolean(song.playable), Boolean(songScores[song.id]), song.id);
    assert.ok(Number.isInteger(song.tier) && song.tier >= 1 && song.tier <= 10, song.id);
  }
  for (const [id, { levels }] of Object.entries(songScores)) {
    assert.ok(ids.has(id), id);
    for (const [, score] of levels) {
      assert.equal(score.svgBars.length * score.meter, score.length, id);
      let previous = -1;
      for (const e of score.events) {
        assert.ok(e.at >= previous && e.duration > 0 && e.at + e.duration <= score.length + .001, id);
        previous = e.at;
        const [, left, right] = score.svgBars[Math.floor(e.at / score.meter)];
        assert.ok(e.x >= left && e.x <= right, id);
      }
    }
  }
});

test('新指弹编配按实际夹位发声，所有和弦图齐全，同弦不冲突', () => {
  for (const { id, bars, meter = 4, capo = 0 } of classics) {
    const score = songScores[id].levels[0][1];
    const svg = Object.values(score.images).map(decodeURIComponent).join('');
    assert.doesNotMatch(svg, /undefined|NaN/, id);
    assert.equal(svg.match(/class="chord-diagram"/g).length, bars.flatMap(([chord]) => chord.split(':')).length, id);
    for (const bar of bars) assert.equal(bar.length, meter * 2 + 1, id);
    for (const e of score.events) {
      assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length, id);
      assert.deepEqual(e.notes, e.parts.map(p => [64,59,55,50,45,40][p.string - 1] + p.fret + capo), id);
    }
  }
});

test('旧谱修订小节保留拍点和延音，纵向排列的和弦只触发一次', () => {
  for (const id of ['creep-chords', 'end-of-world-chords', 'sound-of-silence-fs']) {
    const { events } = songScores[id].levels[0][1];
    // 这三份谱中还包括三十二分与三连音，按每拍 24 格校验。
    const onGrid = value => Math.abs(value * 24 - Math.round(value * 24)) < 1e-6;
    for (const note of events) assert.ok(onGrid(note.at) && onGrid(note.duration), id);
  }
  const world = songScores['end-of-world-chords'].levels[0][1].events;
  assert.deepEqual(world.filter(e => e.at < 6).map(e => e.at), [0,.5,1,1.5,2.5,3,3.5,4,4.5,5.5]);
  assert.equal(world[0].duration, 3);
  const silence = songScores['sound-of-silence-fs'].levels[0][1].events;
  assert.deepEqual(silence.find(e => e.at === 102).notes, [59,66,71,78]);
  assert.equal(silence.find(e => e.at === 105).arrow, '×');
});

test('离线谱图内的乐谱字形保留坐标与颜色并转换成轮廓', () => {
  const outline = scoreGlyphs();
  const glyph = outline('<text x="21" y="36" fill="#ffffff">\ue084</text>');
  assert.match(glyph, /translate\(21 36\).*fill="#ffffff".*<path/);
  const files = new Set();
  for (const { levels } of Object.values(songScores)) {
    for (const [, score] of levels) if (score.directory) {
      for (const [file] of score.svgBars) files.add(score.directory + '/' + file);
    }
  }
  for (const file of files) {
    const svg = readFileSync(new URL('../assets/scores/' + file, import.meta.url), 'utf8');
    assert.doesNotMatch(outline(svg), /[\ue000-\uf8ff]/, file);
  }
});

test('四首低把位练习谱逐音符合标准调弦，伴奏带和弦图', () => {
  for (const id of ['castle-theme','farewell-theme','moon-theme','flowers-verse']) {
    const score = songScores[id].levels[0][1];
    assert.ok(score.svgBars.length >= 16);
    for (const e of score.events) {
      assert.ok(e.fret >= 0 && e.fret <= 4);
      assert.deepEqual(e.notes, [[64,59,55,50,45,40][e.string - 1] + e.fret]);
    }
    if (id === 'flowers-verse') {
      const svg = Object.values(score.images).map(decodeURIComponent).join('');
      assert.equal(svg.match(/class="chord-diagram"/g).length, score.svgBars.length);
    }
  }
});
