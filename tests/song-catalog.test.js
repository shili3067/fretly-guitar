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

test('低把位练习谱逐音符合标准调弦', () => {
  for (const id of ['farewell-theme']) {
    const score = songScores[id].levels[0][1];
    assert.ok(score.svgBars.length >= 16);
    for (const e of score.events) {
      assert.ok(e.fret >= 0 && e.fret <= 4);
      assert.deepEqual(e.notes, [[64,59,55,50,45,40][e.string - 1] + e.fret]);
    }
  }
});

test('《一万次悲伤 · 指弹版》：32 小节 G 调指弹编配，无同弦冲突且和弦图齐全', () => {
  const { levels } = songScores['yi-wan-ci-fs'];
  assert.equal(levels.length, 1);
  const score = levels[0][1];
  assert.equal(score.guitar, true);
  assert.equal(score.svgBars.length, 32);
  assert.equal(score.length, 128);
  const svg = Object.values(score.images).map(decodeURIComponent).join('');
  assert.doesNotMatch(svg, /undefined|NaN/);
  for (const e of score.events) {
    assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
    assert.deepEqual(e.notes, e.parts.map(p => [64, 59, 55, 50, 45, 40][p.string - 1] + p.fret));
  }
});

test('《送别》重编版：16 小节 G 调准确旋律与完整指弹双级别，无同弦冲突且和弦图齐全', () => {
  const [melodyLevel] = songScores['farewell-theme'].levels;
  const [fingerstyleLevel] = songScores['farewell-mid'].levels;
  assert.equal(songScores['farewell-theme'].levels.length, 1);
  assert.equal(songScores['farewell-mid'].levels.length, 1);
  assert.equal(melodyLevel[0], '入门旋律');
  assert.equal(melodyLevel[1].guitar, true);
  assert.equal(fingerstyleLevel[0], '完整指弹');
  // 第一句「长亭外，古道边」音高：d(62) B(59) d(62) g(67) | e(64) g(67) d(62)
  assert.deepEqual(
    melodyLevel[1].events.slice(0, 7).map(e => [e.at, e.notes[0]]),
    [[0, 62], [1, 59], [1.5, 62], [2, 67], [4, 64], [5, 67], [6, 62]],
  );
  // 完整指弹版带 guitar: true、16 小节、所有事件同弦不冲突且音高符合标准调弦
  const fs = fingerstyleLevel[1];
  assert.equal(fs.guitar, true);
  assert.equal(fs.svgBars.length, 16);
  const svg = Object.values(fs.images).map(decodeURIComponent).join('');
  assert.doesNotMatch(svg, /undefined|NaN/);
  for (const e of fs.events) {
    assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
    assert.deepEqual(e.notes, e.parts.map(p => [64, 59, 55, 50, 45, 40][p.string - 1] + p.fret));
  }
});

test('《送别 · 进阶独奏指弹》：24 小节三声部编配，含高把位、无同弦冲突且使用尼龙弦吉他声部', () => {
  const { levels } = songScores['farewell-fs'];
  assert.equal(levels.length, 1);
  const score = levels[0][1];
  assert.equal(score.guitar, true);
  assert.equal(score.svgBars.length, 24);
  assert.equal(score.length, 96);
  const svg = Object.values(score.images).map(decodeURIComponent).join('');
  assert.doesNotMatch(svg, /undefined|NaN/);
  // 包含高把位（5–8 品）尾声与多音柱式和弦
  assert.ok(score.events.some(e => e.parts.some(p => p.fret >= 7)));
  assert.ok(score.events.some(e => e.parts.length >= 3));
  for (const e of score.events) {
    assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
    assert.deepEqual(e.notes, e.parts.map(p => [64, 59, 55, 50, 45, 40][p.string - 1] + p.fret));
  }
});

test('《国际歌 · 入门独奏指弹》：33 小节 C 调进行曲尼龙弦编配，无同弦冲突且和弦图齐全', () => {
  const { levels } = songScores['internationale-solo-fs'];
  assert.equal(levels.length, 1);
  const score = levels[0][1];
  assert.equal(score.guitar, true);
  assert.equal(score.svgBars.length, 33);
  assert.equal(score.length, 132);
  const svg = Object.values(score.images).map(decodeURIComponent).join('');
  assert.doesNotMatch(svg, /undefined|NaN/);
  for (const e of score.events) {
    assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
    assert.deepEqual(e.notes, e.parts.map(p => [64, 59, 55, 50, 45, 40][p.string - 1] + p.fret));
  }
});

test('同曲三档分别绑定可播放的谱，分组不合并同名导入文件', async () => {
  const { groupSongs, versionName } = await import('../src/song-groups.js');
  const { practiceSongs } = await import('../src/practice-songs.js');
  const groups = groupSongs(songs);
  const names = new Set(practiceSongs.map(song => song.work));
  assert.equal(names.size, 5);
  for (const title of [...names, '送别']) {
    const { versions } = groups.find(group => group.title === title);
    assert.deepEqual(versions.map(versionName), ['简单','中级','困难']);
    assert.ok(versions[0].tier <= 2);
    const scores = versions.map(v => songScores[v.id].levels[0][1]);
    assert.equal(new Set(scores.map(score => JSON.stringify(score.events.map(e => e.notes)))).size, 3);
  }
  for (const song of practiceSongs) {
    const score = songScores[song.id].levels[0][1];
    const svg = Object.values(score.images).map(decodeURIComponent).join('');
    assert.equal(svg.match(/class="chord-diagram"/g).length, score.svgBars.length);
    assert.doesNotMatch(svg, /NaN|undefined/);
    for (const e of score.events) {
      assert.equal(new Set(e.parts.map(p => p.string)).size, e.parts.length);
      assert.ok(e.parts.every(p => p.fret >= 0 && p.fret <= 5));
      assert.deepEqual(e.notes, e.parts.map(p => [64,59,55,50,45,40][p.string - 1] + p.fret));
    }
  }
  assert.equal(groupSongs([{id:'a', title:'同名'}, {id:'b', title:'同名', imported:true}]).length, 2);
});

test('两首重编曲的三档共用同一旋律，旧谱退出选版列表', async () => {
  const { groupSongs, versionName } = await import('../src/song-groups.js');
  const groups = groupSongs(songs.filter(song => !song.archived));
  for (const [title, bars, clickStep] of [['The End of the World', 36, 1.5], ['国际歌', 33, 1]]) {
    const { versions } = groups.find(group => group.title === title);
    assert.deepEqual(versions.map(versionName), ['简单', '中级', '困难']);
    const scores = versions.map(song => songScores[song.id].levels[0][1]);
    const lead = score => score.events.flatMap(e => e.parts
      .map((p, i) => p.role === 'melody' ? [e.at, e.notes[i]] : null).filter(Boolean));
    let previousSoundCount = 0;
    for (const score of scores) {
      assert.equal(score.svgBars.length, bars);
      assert.equal(score.clickStep, clickStep);
      assert.deepEqual(lead(score), lead(scores[0]));
      const soundCount = score.events.reduce((total, e) => total + e.notes.length, 0);
      assert.ok(soundCount > previousSoundCount);
      previousSoundCount = soundCount;
      for (const e of score.events) {
        assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
        assert.deepEqual(e.notes, e.parts.map(p => [64,59,55,50,45,40][p.string - 1] + p.fret));
      }
    }
  }
});

test('双声部入门版只在小节第一拍齐拨，复杂编配有真实可弹的多音', async () => {
  const { rateSong } = await import('../src/song-difficulty.js');
  const { chords } = await import('../src/lessons.js');
  const mid = songScores['twinkle-mid'].levels[0][1];
  const pinches = mid.events.filter(event => event.notes.length > 1);
  assert.equal(pinches.length, mid.svgBars.length);
  assert.ok(pinches.every(event => event.at % 4 === 0 && event.notes.length === 2));

  for (const id of ['moving-bass-study', 'altered-dominant-study']) {
    const song = songs.find(song => song.id === id);
    const score = songScores[id].levels[0][1];
    const rating = rateSong(song, score, chords);
    assert.ok(rating.tier >= 6 && rating.harmony >= 2);
    assert.ok(score.events.some(e => e.notes.length >= 3));
    for (const e of score.events) {
      assert.equal(new Set(e.parts.map(p => p.string)).size, e.notes.length);
      assert.deepEqual(e.notes, e.parts.map(p => [64, 59, 55, 50, 45, 40][p.string - 1] + p.fret));
    }
  }
  const song = songs.find(song => song.id === 'twinkle-mid');
  assert.ok(rateSong({ ...song, bpm: 180 }, mid, chords).tier > rateSong(song, mid, chords).tier);
});

test('移除纯分解伴奏，新主题三档保留主旋律与实响夹位', async () => {
  const { themeSongs } = await import('../src/theme-fingerstyle.js');
  assert.ok(!songs.some(song => /^(childhood|long-time-no-see|wind-rises)-/.test(song.id)));
  for (const title of new Set(themeSongs.map(song => song.work))) {
    const versions = themeSongs.filter(song => song.work === title);
    let lead;
    let notes = 0;
    for (const song of versions) {
      const score = songScores[song.id].levels[0][1];
      if (song.id.startsWith('stay-at-your-house')) {
        assert.equal(score.svgBars.length, 48);
        assert.ok(score.events.some(event => event.at >= 44 * 4 && event.parts.some(part => part.role === 'melody')));
      }
      const { events } = score;
      const melody = events.flatMap(e => e.parts.flatMap((part, i) =>
        part.role === 'melody' ? [[e.at, e.notes[i]]] : []));
      lead ??= melody;
      assert.ok(new Set(melody.map(([, midi]) => midi)).size >= 5);
      assert.deepEqual(melody, lead);
      const noteCount = events.reduce((sum, e) => sum + e.notes.length, 0);
      assert.ok(noteCount > notes);
      notes = noteCount;
      for (const e of events) {
        assert.equal(new Set(e.parts.map(part => part.string)).size, e.parts.length);
        assert.deepEqual(e.notes, e.parts.map(part =>
          [64,59,55,50,45,40][part.string - 1] + part.fret + song.capo));
      }
    }
    assert.equal(versions.length, 3);
  }
});
