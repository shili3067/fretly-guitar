import { AlphaTabApi, importer, synth } from '@coderline/alphatab';

export function mountAlphaPractice(dialog, title, onPlayback) {
  dialog.innerHTML = `
    <div class="record-head"><h2>Guitar Pro 跟练</h2><form method="dialog"><button class="btn btn-outline-light">关闭</button></form></div>
    <div class="alpha-tools">
      <label>打开谱文件 <input type="file" accept=".gp,.gp3,.gp4,.gp5,.gpx,.musicxml,.xml"></label>
      <label>音轨 <select data-track disabled></select></label>
      <button class="btn btn-warning" data-play disabled>播放</button>
      <button class="btn btn-outline-light" data-stop disabled>停止</button>
      <button class="btn btn-outline-light" data-loop aria-pressed="false" disabled>循环关</button>
      <div class="practice-options" role="group" aria-label="播放速度">
        <span>速度</span>
        ${[50, 75, 90, 100, 125].map(rate => `<button type="button" data-speed="${rate}" aria-pressed="${rate === 100}">${rate}%</button>`).join('')}
      </div>
    </div>
    <p data-status role="status">正在加载示范谱与音色…</p>
    <div class="alpha-sheet"><div data-score></div></div>`;
  const find = selector => dialog.querySelector(selector);
  const status = find('[data-status]');
  const track = find('[data-track]');
  const play = find('[data-play]');
  const stop = find('[data-stop]');
  const loop = find('[data-loop]');
  const speeds = dialog.querySelectorAll('[data-speed]');
  let speed = 1;
  let looping = false;
  const base = import.meta.env.BASE_URL;
  const api = new AlphaTabApi(find('[data-score]'), {
    core: { fontDirectory: base + 'font/' },
    player: { enablePlayer: true, enableCursor: true, enableElementHighlighting: true, enableUserInteraction: true,
      soundFont: base + 'soundfont/sonivox.sf2', scrollElement: find('.alpha-sheet') },
  });
  // 后加载的音色优先：其他乐器用完整 GM 库，吉他用真实录音
  let steelRequested = false;
  api.soundFontLoaded.on(() => {
    if (steelRequested) return;
    steelRequested = true;
    api.loadSoundFont(base + 'samples/steel-guitar.sf2', true);
  });
  let closed = false;
  let request = 0;
  dialog.addEventListener('close', () => { closed = true; onPlayback?.(false); api.destroy(); }, { once: true });
  function selectTrack(index) {
    const selected = api.score.tracks[index];
    api.renderTracks([selected]);
    for (const part of api.score.tracks) api.changeTrackMute([part], part !== selected);
  }
  api.scoreLoaded.on(score => {
    // 尼龙弦、钢弦音轨都用这套录音，方便和其他网站同谱对比
    for (const part of score.tracks) if (part.playbackInfo.program === 24) part.playbackInfo.program = 25;
    for (const part of score.tracks) for (const staff of part.staves) {
      if (staff.tuning.length && !staff.isPercussion) {
        staff.showStandardNotation = false;
        staff.showTablature = true;
      }
    }
    track.replaceChildren(...score.tracks.map((part, index) => new Option(part.name || `音轨 ${index + 1}`, index)));
    track.disabled = false;
    track.value = '0';
    status.textContent = (score.title || '曲谱已载入') + (onPlayback ? ' · 播放时计入本曲练习' : '');
  });
  api.playerReady.on(() => {
    play.disabled = stop.disabled = loop.disabled = false;
    api.isLooping = looping;
    api.playbackSpeed = speed;
    const selected = api.score.tracks[Number(track.value)];
    for (const part of api.score.tracks) api.changeTrackMute([part], part !== selected);
  });
  api.playerStateChanged.on(event => {
    if (closed) return;
    const playing = event.state === synth.PlayerState.Playing;
    play.textContent = playing ? '暂停' : '播放';
    onPlayback?.(playing);
  });
  api.error.on(() => { onPlayback?.(false); status.textContent = '曲谱或音色加载失败，请尝试另一份文件。'; });
  play.onclick = () => api.playPause();
  stop.onclick = () => api.stop();
  track.onchange = () => selectTrack(Number(track.value));
  loop.onclick = () => {
    looping = !looping;
    api.isLooping = looping;
    loop.setAttribute('aria-pressed', String(looping));
    loop.textContent = looping ? '循环开' : '循环关';
  };
  for (const button of speeds) button.onclick = () => {
    speed = Number(button.dataset.speed) / 100;
    if (!play.disabled) api.playbackSpeed = speed;
    for (const option of speeds) option.setAttribute('aria-pressed', String(option === button));
  };
  find('input[type=file]').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    const id = ++request;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (closed || id !== request) return;
      const score = importer.ScoreLoader.loadScoreFromBytes(bytes, api.settings);
      if (!score.tracks.length) throw new Error('没有音轨');
      api.stop();
      api.playbackRange = null;
      play.disabled = stop.disabled = loop.disabled = true;
      api.renderScore(score, [0]);
    } catch {
      if (!closed && id === request) status.textContent = '无法读取这份谱，请选择有效的 Guitar Pro 或 MusicXML 文件。';
    }
  };
  if (title) {
    find('h2').textContent = title;
    status.textContent = '请选择本地 Guitar Pro 或 MusicXML 文件，播放时计入本曲练习。';
    return;
  }
  api.tex(String.raw`\title "分解和弦示范" \tempo 72 \instrument 25 . :8 0.5 2.4 2.3 1.2 0.1 1.2 2.3 2.4 | 3.5 2.4 0.3 1.2 0.1 1.2 0.3 2.4`, [0]);
}
