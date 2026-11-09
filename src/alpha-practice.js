import { AlphaTabApi, importer, synth } from '@coderline/alphatab';

export function mountAlphaPractice(dialog) {
  dialog.innerHTML = `
    <div class="record-head"><h2>Guitar Pro 跟练</h2><form method="dialog"><button class="btn btn-outline-light">关闭</button></form></div>
    <div class="alpha-tools">
      <label>打开谱文件 <input type="file" accept=".gp,.gp3,.gp4,.gp5,.gpx,.musicxml,.xml"></label>
      <label>音轨 <select data-track disabled></select></label>
      <button class="btn btn-warning" data-play disabled>播放</button>
      <button class="btn btn-outline-light" data-stop disabled>停止</button>
      <label><input type="checkbox" data-loop> 循环</label>
      <label>速度 <select data-speed><option value=".5">50%</option><option value=".75">75%</option><option value="1" selected>100%</option><option value="1.25">125%</option></select></label>
    </div>
    <p data-status role="status">正在加载示范谱与音色…</p>
    <div class="alpha-sheet"><div data-score></div></div>`;
  const find = selector => dialog.querySelector(selector);
  const status = find('[data-status]');
  const track = find('[data-track]');
  const play = find('[data-play]');
  const stop = find('[data-stop]');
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
  dialog.addEventListener('close', () => { closed = true; api.destroy(); }, { once: true });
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
    status.textContent = score.title || '曲谱已载入';
  });
  api.playerReady.on(() => {
    play.disabled = stop.disabled = false;
    const selected = api.score.tracks[Number(track.value)];
    for (const part of api.score.tracks) api.changeTrackMute([part], part !== selected);
  });
  api.playerStateChanged.on(event => { play.textContent = event.state === synth.PlayerState.Playing ? '暂停' : '播放'; });
  api.error.on(() => { status.textContent = '曲谱或音色加载失败，请尝试另一份文件。'; });
  play.onclick = () => api.playPause();
  stop.onclick = () => api.stop();
  track.onchange = () => selectTrack(Number(track.value));
  find('[data-loop]').onchange = event => { api.isLooping = event.target.checked; };
  find('[data-speed]').onchange = event => { api.playbackSpeed = Number(event.target.value); };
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
      play.disabled = stop.disabled = true;
      api.renderScore(score, [0]);
    } catch {
      if (!closed && id === request) status.textContent = '无法读取这份谱，请选择有效的 Guitar Pro 或 MusicXML 文件。';
    }
  };
  api.tex(String.raw`\title "分解和弦示范" \tempo 72 \instrument 25 . :8 0.5 2.4 2.3 1.2 0.1 1.2 2.3 2.4 | 3.5 2.4 0.3 1.2 0.1 1.2 0.3 2.4`, [0]);
}
