import { spokenCells } from './spoken-rhythm.js';
import { basicLeft, chapters, studyLessons, STAGES } from './study-courses.js';
import { studyExamples } from './study-examples.js';
import { chordDiagram, pickStrokeDiagram } from './views.js';
import { icon } from './ui/icons.js';
import { dayKey, timeLabel } from './records.js';
import { dueReviews, firstReview, gradeReview } from './study-review.js';
import { practiceFor, taskFor } from './study-tasks.js';
import { figure, harmonicDiagram } from './study-figures.js';
import { buildScenes } from './study-scenes.js';
import { deckCards, studyCards } from './study-cards.js';
import { closeDeck, mountDeck } from './components/StudyDeck.jsx';

const DECK_BPM = 72;

const quizzesOf = id => (studyCards[id] ?? []).flatMap(card => card.quiz ? [card.quiz] : []);
const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const TEACH_MIN = 15;


export function mountStudy(nav, root, { progress, allowed, onSelect, onStart, onSave, onPass, onDemo, onFilmDemo, onStopDemo, onSong, onPractice, songsFor }) {
  let film = null;
  let filmToken = 0;
  const closeFilm = () => { filmToken++; film?.destroy(); film = null; };
  let selected = null;
  let current = null;
  let suspended = null;
  let lastTick = 0;
  let checkpoint = 0;
  let timer;
  let activeStage = 'all';
  const compact = globalThis.matchMedia?.('(max-width:760px)').matches;

  // 构建初级、中级、高级、大师四个分段的导航（全部采用 SVG 图标）
  const filterHtml = `
    <div class="study-stage-filter" role="tablist" aria-label="课程阶段筛选">
      <button type="button" class="stage-pill active" data-stage="all">全部</button>
      ${STAGES.map(s => `<button type="button" class="stage-pill" data-stage="${s.id}">${icon(s.icon, { size: 12, cls: 'stage-icon' })} <span>${s.name}</span></button>`).join('')}
    </div>
  `;

  const sectionsHtml = STAGES.map(stage => {
    const stageChapters = chapters
      .map((chapter, i) => ({ chapter, index: i }))
      .filter(({ chapter }) => chapter.stage === stage.id);

    const chapterListHtml = stageChapters.map(({ chapter, index: i }) => `
      <details data-chapter-index="${i}" ${i === 0 && !compact ? 'open' : ''}>
        <summary>
          <span>${chapter.title}</span>
          <small data-chapter-count></small>
        </summary>
        ${chapter.lessons[0]?.advanced ? '<p class="course-gate" data-gate-note hidden></p>' : ''}
        <div class="course-links">
          ${chapter.lessons.map(lesson => `
            <button class="btn" data-course="${lesson.id}">
              <span><b class="lesson-no">${lesson.no}</b>${lesson.title}</span>
              <small data-course-status></small>
            </button>
          `).join('')}
        </div>
      </details>
    `).join('');

    return `
      <div class="study-stage-section" data-stage="${stage.id}">
        <div class="study-stage-header">
          <span class="stage-name">${icon(stage.icon, { size: 13, cls: 'stage-icon' })} <span>${stage.name}阶段</span></span>
          <small class="stage-stat" data-stage-stat="${stage.id}"></small>
        </div>
        <div class="study-stage-chapters">${chapterListHtml}</div>
      </div>
    `;
  }).join('');

  nav.innerHTML = `${filterHtml}<div class="study-stage-list">${sectionsHtml}</div>`;

  const stagePills = Array.from(nav.querySelectorAll('.stage-pill'));
  stagePills.forEach(pill => {
    pill.onclick = () => {
      activeStage = pill.dataset.stage;
      stagePills.forEach(p => p.classList.toggle('active', p === pill));
      nav.querySelectorAll('.study-stage-section').forEach(sec => {
        sec.hidden = activeStage !== 'all' && sec.dataset.stage !== activeStage;
      });
    };
  });

  const buttons = Array.from(nav.querySelectorAll('[data-course]'));
  for (const button of buttons) button.onclick = () => onSelect(button.dataset.course);

  function paint() {
    nav.querySelectorAll('details[data-chapter-index]').forEach(details => {
      const i = Number(details.dataset.chapterIndex);
      const lessons = chapters[i].lessons;
      const done = lessons.filter(lesson => progress[lesson.id]?.passed).length;
      const count = details.querySelector('[data-chapter-count]');
      // allowed() 已经包含总闸；开发模式下它直接放行，这里跟着放
      const gated = lessons[0]?.advanced && basicLeft(progress) > 0 && !lessons.some(lesson => allowed(lesson));
      details.classList.toggle('chapter-locked', gated);
      count.innerHTML = gated ? icon('lock', { size: 11, cls: 'lock-icon' }) : done === lessons.length ? `${icon('check', { size: 11, cls: 'check-icon' })} 学完` : `${done}/${lessons.length}`;
      count.classList.toggle('complete', !gated && done === lessons.length);
      const note = details.querySelector('[data-gate-note]');
      if (note) {
        note.hidden = !gated;
        note.innerHTML = `${icon('lock', { size: 12, cls: 'lock-icon' })} 学完初级课后解锁 · 还差 ${basicLeft(progress)} 节`;
      }
      for (const button of details.querySelectorAll('[data-course]')) button.hidden = gated;
    });

    // 统计初级、中级、高级、大师四个阶段各自完成进度
    STAGES.forEach(stage => {
      const stageChapters = chapters.filter(c => c.stage === stage.id);
      const total = stageChapters.reduce((acc, c) => acc + c.lessons.length, 0);
      const done = stageChapters.reduce((acc, c) => acc + c.lessons.filter(l => progress[l.id]?.passed).length, 0);
      const statEl = nav.querySelector(`[data-stage-stat="${stage.id}"]`);
      if (statEl) {
        statEl.textContent = `${done}/${total} 节`;
        statEl.classList.toggle('complete', done === total && total > 0);
      }
    });

    for (const button of buttons) {
      const id = button.dataset.course;
      const lesson = studyLessons.find(item => item.id === id);
      const state = progress[id] ?? {};
      const isPassed = Boolean(state.passed);
      const isAllowed = allowed(lesson);
      const isLocked = !isPassed && !isAllowed;
      button.classList.toggle('passed', isPassed);
      button.classList.toggle('locked', isLocked);
      const statusEl = button.querySelector('small');
      if (isPassed) {
        statusEl.innerHTML = `${icon('check', { size: 11, cls: 'check-icon' })} 学完`;
      } else if (isAllowed) {
        statusEl.textContent = `${lesson.minutes} 分钟`;
      } else {
        statusEl.innerHTML = `${icon('lock', { size: 11, cls: 'lock-icon' })} 锁定`;
      }
      if (id === selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    if (!selected) return;
    const state = progress[selected] ?? {};
    const time = root.querySelector('[data-course-time]');
    if (time) time.textContent = timeLabel(state.ms ?? 0);
    const status = root.querySelector('[data-course-state]');
    if (status) status.textContent = current === selected ? state.passed ? '复习中' : '学习中'
      : state.passed ? '已掌握' : '已暂停';
    const start = root.querySelector('[data-study-time]');
    if (start) start.textContent = current === selected ? '暂停学习' : '开始学习';
    const submit = root.querySelector('[data-submit]');
    if (submit) submit.disabled = Boolean(state.passed);
  }

  function tick() {
    if (!current) return;
    const now = performance.now();
    const state = progress[current] ??= {};
    const elapsed = Math.min(now - lastTick, 400);
    state.ms = (state.ms ?? 0) + elapsed;
    const day = dayKey();
    const daily = state.daily ??= {};
    daily[day] = (daily[day] ?? 0) + elapsed;
    lastTick = now;
    const time = root.querySelector('[data-course-time]');
    if (time) time.textContent = timeLabel(state.ms ?? 0);
    if (now - checkpoint >= 1000) { checkpoint = now; onSave(); }
  }

  function stop() {
    suspended = null;
    film?.pause();
    if (!current) return;
    tick();
    current = null;
    clearInterval(timer);
    paint();
    onSave();
  }

  function begin(id) {
    if (current === id) return;
    stop();
    if (document.hidden) { suspended = id; return; }
    onStart();
    current = id;
    lastTick = checkpoint = performance.now();
    timer = setInterval(tick, 250);
    paint();
  }

  function suspend() {
    const id = current;
    stop();
    suspended = id;
  }

  function resume() {
    if (suspended && suspended === selected) begin(suspended);
  }

  // 键盘 ← → 翻页（写字时不翻），手机左右滑动翻页
  let turn = null;
  document.addEventListener('keydown', event => {
    if (!turn || root.closest('[hidden]') || event.target.closest('input, textarea, select') || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.code === 'ArrowRight') { event.preventDefault(); turn(1); }
    else if (event.code === 'ArrowLeft') { event.preventDefault(); turn(-1); }
    else if (turn.replay && !event.repeat && !document.querySelector('dialog[open]')) {
      if (event.code === 'Space') { event.preventDefault(); turn.replay(); }
      else if (event.code === 'Enter' || event.code === 'NumpadEnter') { event.preventDefault(); turn(1); }
    }
  });

  function buildSlides(lesson, example, saved) {
    const slides = [{ kind: 'film', label: '动画讲解', html: '<div class="film-host" data-film></div>' }];
    const coverFig = lesson.cover ?? lesson.explain.find(item => item.fig)?.fig;
    slides.push({ kind: 'cover', label: '一句话', html: `<p class="slide-kicker">一句话</p><p class="hook">${lesson.hook}</p>
      <p class="analogy"><span aria-hidden="true">💡</span> ${lesson.analogy}</p>${figure(coverFig)}
      <p class="slide-why"><strong>🎯 学会能干嘛</strong>${lesson.why}</p>
      ${lesson.song ? `<button class="btn btn-sm btn-outline-warning" data-song="${lesson.song}">去练这首 →</button>` : ''}` });
    lesson.explain.forEach((item, i) => {
      const text = typeof item === 'string' ? item : item.text;
      slides.push({ kind: 'explain', label: '讲明白', html: `<p class="slide-kicker">📖 讲明白 · ${i + 1}/${lesson.explain.length}</p>
        <p class="slide-text">${text}</p>${typeof item === 'string' ? '' : figure(item.fig)}` });
    });
    const demo = example && (example.notes || example.hits);
    if (example && (demo || example.chords || example.phrases || example.harmonics || example.picking)) {
      slides.push({ kind: 'listen', label: '听一听', html: `<p class="slide-kicker">🎧 听一听</p>${example.example ? `<p class="slide-text small">${example.example}</p>` : ''}
        ${example.chords ? `<div class="lesson-diagrams stage">${example.chords.map(name => chordDiagram(name, true)).join('')}</div>` : ''}
        ${example.harmonics ? harmonicDiagram() : ''}
        ${example.picking ? `<div class="lesson-pick-diagrams stage"><figure>${pickStrokeDiagram(3, '↓', .25)}<figcaption>下拨</figcaption></figure>
        <figure>${pickStrokeDiagram(3, '↑', .25)}<figcaption>上拨</figcaption></figure></div>` : ''}
        ${example.grid ? `<div class="lesson-beats">${example.grid.map(slot => `<span>${slot}</span>`).join('')}</div>` : ''}
        ${example.phrases ? `<div class="phrase-examples">${example.phrases.map((phrase, i) =>
          `<button class="btn btn-outline-light" data-phrase="${i}"><strong>${phrase.name}</strong><small>${phrase.cue}</small></button>`).join('')}</div>` : ''}
        ${demo ? `<div class="lesson-demo-buttons"><button class="btn btn-warning" data-demo="1">▶ 示范</button>
        <button class="btn btn-outline-light" data-demo=".75">慢速 75%</button>
        <button class="btn btn-outline-light" data-stop-demo>■ 停</button></div>` : ''}
        <span class="lesson-audio-status" data-audio-status role="status"></span>` });
    }
    if (lesson.steps?.length) slides.push({ kind: 'steps', label: '动手', html: `<p class="slide-kicker">🎸 动手 · 做完一步勾一步</p>
      <div class="lesson-steps">${lesson.steps.map((step, i) =>
        `<label><input type="checkbox" data-step="${i}" ${saved.steps?.[i] ? 'checked' : ''}><span>${step}</span></label>`).join('')}</div>` });
    if (lesson.pitfalls?.length) slides.push({ kind: 'pitfalls', label: '常见坑', html: `<p class="slide-kicker">⚠️ 常见坑</p>
      <dl class="pitfalls">${lesson.pitfalls.map(([problem, fix]) => `<dt>${problem}</dt><dd>${fix}</dd>`).join('')}</dl>` });
    slides.push({ kind: 'teach', label: '讲给别人听', html: `<p class="slide-kicker">🗣 讲给别人听（费曼检验）</p><p class="teach-prompt">${lesson.teach.prompt}</p>
      <textarea data-teach rows="4" placeholder="用你自己的话写，越简单越好。卡住的地方，就是回去再看的地方。">${esc(saved.explain ?? '')}</textarea>
      <div class="teach-keys">${lesson.teach.keywords.map(word => `<span data-key="${esc(word)}">${word}</span>`).join('')}</div>
      <details class="teach-model"><summary>写完再看参考说法</summary><p>${lesson.teach.model}</p></details>` });
    slides.push({ kind: 'quiz', label: '小测', html: `<p class="slide-kicker">✅ 小测 · 全对才过关</p>${lesson.quiz.map((item, q) => `<fieldset class="quiz" data-quiz="${q}"><legend>${item.q}</legend>
      <div class="quiz-options">${item.options.map((option, i) => `<label><input type="radio" name="quiz-${q}" value="${i}"> ${option}</label>`).join('')}</div>
      <p class="quiz-why" hidden></p></fieldset>`).join('')}
      <div class="quiz-submit"><button class="btn btn-warning" data-submit>过关</button><p data-feedback role="status"></p></div>
      ${example?.source ? `<p class="lesson-source"><a href="${example.source[1]}" target="_blank" rel="noopener">${example.source[0]} ↗</a></p>` : ''}` });
    return slides;
  }

  function open(id) {
    if (selected === id) return;
    closeFilm();
    stop();
    onStopDemo();
    selected = id;
    turn = null;
    closeDeck();
    if (!id) { paint(); return; }
    const lesson = studyLessons.find(item => item.id === id);
    const example = studyExamples[id];
    const chapter = chapters.find(item => item.lessons.includes(lesson));
    const button = buttons.find(item => item.dataset.course === id);
    if (button) {
      const details = button.closest('details');
      if (details) details.open = true;
      if (activeStage !== 'all' && chapter && chapter.stage !== activeStage) {
        activeStage = 'all';
        stagePills.forEach(p => p.classList.toggle('active', p.dataset.stage === 'all'));
        nav.querySelectorAll('.study-stage-section').forEach(sec => sec.hidden = false);
      }
    }
    const minimum = Math.ceil(lesson.minutes / 2);
    const saved = progress[id] ?? {};
    const head = `<div class="lesson-top"><div class="lesson-title"><p class="eyebrow">${chapter.title}</p><h2><b class="lesson-no">${lesson.no}</b>${lesson.title}</h2></div>
      <div class="lesson-duration"><button class="btn btn-sm btn-outline-light" data-study-time>开始学习</button><small data-course-state></small><output data-course-time></output><small>/ ${lesson.minutes} 分钟</small></div></div>`;
    if (!allowed(lesson)) {
      const pending = lesson.requires.filter(req => !progress[req]?.passed);
      const left = lesson.advanced ? basicLeft(progress) : 0;
      root.innerHTML = `<div class="lesson-shell">${head}<div class="slides"><section class="slide">
        <p class="slide-kicker">一句话</p><p class="hook">${lesson.hook}</p><p class="analogy">${lesson.analogy}</p>
        ${left ? `<p class="slide-kicker">${icon('lock', { size: 13, cls: 'lock-icon' })} 进阶课</p><p>学完全部初级基础课（第 1–5 章）后解锁，还差 ${left} 节。</p>` : ''}${pending.length ? `<p class="slide-kicker">${icon('lock', { size: 13, cls: 'lock-icon' })} 先学这些</p>` : ''}<div class="choices">${pending.map(req => `<button class="btn btn-outline-light" data-prerequisite="${req}">${studyLessons.find(item => item.id === req).title}</button>`).join('')}</div>
        </section></div></div>`;
      for (const link of root.querySelectorAll('[data-prerequisite]')) link.onclick = () => onSelect(link.dataset.prerequisite);
      paint();
      return;
    }
    if (studyCards[id]) {
      // 这节课的完成状态在结束页才写入，所以判断下一节时把它算作已通过
      const nextLesson = studyLessons.slice(studyLessons.indexOf(lesson) + 1)
        .find(item => allowed(item) || item.requires.every(req => req === id || progress[req]?.passed));
      turn = mountDeck(root, { lesson, cards: deckCards(lesson), saved: progress[id] ??= {}, chordDiagram, figure, onSong: lesson.song ? () => onSong?.(lesson.song) : null, usedIn: songsFor?.(id) ?? [],
        next: nextLesson, onNext: () => nextLesson && onSelect(nextLesson.id),
        onSound: (sound, follow) => onFilmDemo(sound, DECK_BPM, follow), onStop: onStopDemo, task: taskFor(id),
        practice: practiceFor(id), onPractice: () => onPractice?.(practiceFor(id).slot),
        warmups: dueReviews(progress, studyLessons, quizzesOf, dayKey(), { exclude: id }),
        onReviewed: (reviewed, correct) => { progress[reviewed].review = gradeReview(progress[reviewed].review, correct, dayKey()); onSave(); },
        onPage: card => { progress[id].card = card; onSave(); },
        onDone: () => { if (!progress[id].passed) { progress[id].passed = true; progress[id].review = firstReview(dayKey()); onPass(id); onSave(); paint(); } } });
      begin(id);
      paint();
      return;
    }
    const slides = buildSlides(lesson, example, saved);
    root.innerHTML = `<div class="lesson-shell">${head}
      <div class="slide-progress"><div class="progress ribbon" role="progressbar" aria-label="本课进度"><div class="progress-bar" data-slide-fill></div></div><span data-slide-count></span></div>
      <div class="slides" data-slides>${slides.map((slide, i) => `<section class="slide slide-${slide.kind}" data-slide="${i}" hidden>${slide.html}</section>`).join('')}</div>
      <div class="lesson-nav" role="navigation" aria-label="翻页"><button class="btn btn-outline-light" data-turn="-1">← 上一页</button>
      <div class="slide-dots">${slides.map((slide, i) => `<button data-goto="${i}" title="${slide.label}" aria-label="第 ${i + 1} 页 · ${slide.label}"></button>`).join('')}</div>
      <button class="btn btn-warning" data-turn="1">下一页 →</button></div></div>`;

    let page = Math.min(saved.page ?? 0, slides.length - 1);
    const show = next => {
      page = Math.max(0, Math.min(slides.length - 1, next));
      for (const slide of root.querySelectorAll('[data-slide]')) slide.hidden = Number(slide.dataset.slide) !== page;
      root.querySelector('[data-slide-fill]').style.width = `${(page + 1) / slides.length * 100}%`;
      root.querySelector('[data-slide-count]').textContent = `${page + 1} / ${slides.length} · ${slides[page].label}`;
      root.querySelector('[data-turn="-1"]').disabled = page === 0;
      root.querySelector('[data-turn="1"]').style.visibility = page === slides.length - 1 ? 'hidden' : '';
      root.querySelectorAll('[data-goto]').forEach((dot, i) => dot.classList.toggle('on', i <= page));
      (progress[id] ??= {}).page = page;
      if (slides[page].kind === 'film') {
        if (!film) {
          const token = ++filmToken;
          import('./study-film.js').then(({ mountFilm }) => {
            if (token !== filmToken) return;
            film = mountFilm(root.querySelector('[data-film]'), { scenes: buildScenes(lesson, example, figure), onDemo: onFilmDemo, onStopDemo });
          });
        }
      } else { film?.pause(); if (slides[page].kind !== 'listen') onStopDemo(); }
      onSave();
    };
    turn = step => show(page + step);
    for (const nav of root.querySelectorAll('[data-turn]')) nav.onclick = () => turn(Number(nav.dataset.turn));
    for (const dot of root.querySelectorAll('[data-goto]')) dot.onclick = () => show(Number(dot.dataset.goto));
    const deck = root.querySelector('[data-slides]');
    let touchX = null;
    deck.addEventListener('touchstart', event => { touchX = event.touches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', event => {
      if (touchX === null || event.target.closest('textarea')) return;
      const dx = event.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 60) turn(dx < 0 ? 1 : -1);
    });
    show(page);

    root.querySelector('[data-study-time]').onclick = () => {
      if (current === id) stop();
      else begin(id);
    };
    const audioStatus = root.querySelector('[data-audio-status]');
    for (const demo of root.querySelectorAll('[data-demo]')) demo.onclick = async () => {
      try {
        await onDemo(example, Number(demo.dataset.demo));
        audioStatus.textContent = Number(demo.dataset.demo) < 1 ? '慢速示范已启动' : '示范已启动';
      } catch { audioStatus.textContent = '声音未启动，请再试一次。'; }
    };
    for (const phraseButton of root.querySelectorAll('[data-phrase]')) phraseButton.onclick = async () => {
      const phrase = example.phrases[Number(phraseButton.dataset.phrase)];
      const hits = spokenCells(phrase).flatMap((word, i) => word ? [i / 4] : []);
      try { await onDemo({ hits }, 1); audioStatus.textContent = '跟着短声念「' + phrase.name + '」'; }
      catch { audioStatus.textContent = '声音未启动，请再试一次。'; }
    };
    const stopDemo = root.querySelector('[data-stop-demo]');
    if (stopDemo) stopDemo.onclick = () => {
      onStopDemo();
      audioStatus.textContent = '示范已停止';
    };
    const record = () => (progress[id] ??= {});
    for (const box of root.querySelectorAll('[data-step]')) box.onchange = () => {
      const steps = record().steps ??= [];
      steps[Number(box.dataset.step)] = box.checked;
      onSave();
    };
    const teach = root.querySelector('[data-teach]');
    const lightKeys = () => {
      for (const chip of root.querySelectorAll('[data-key]')) chip.classList.toggle('hit', teach.value.includes(chip.dataset.key));
    };
    teach.oninput = () => { record().explain = teach.value; lightKeys(); onSave(); };
    lightKeys();
    for (const set of root.querySelectorAll('[data-quiz]')) {
      const item = lesson.quiz[Number(set.dataset.quiz)];
      for (const radio of set.querySelectorAll('input')) radio.onchange = () => {
        const right = Number(radio.value) === item.answer;
        set.dataset.result = right ? 'right' : 'wrong';
        const why = set.querySelector('.quiz-why');
        why.hidden = false;
        why.textContent = right ? `✓ ${item.why}` : '✗ 再想想，可以翻回前面看一眼。';
      };
    }
    const song = root.querySelector('[data-song]');
    if (song) song.onclick = () => onSong?.(song.dataset.song);
    root.querySelector('[data-submit]').onclick = () => {
      if (progress[id]?.passed) return;
      const feedback = root.querySelector('[data-feedback]');
      const stepCount = lesson.steps?.length ?? 0;
      const steps = (lesson.steps ?? []).filter((_, i) => record().steps?.[i]).length;
      const wrong = [...root.querySelectorAll('[data-quiz]')].filter(set => set.dataset.result !== 'right').length;
      const missing = [];
      const goto = kind => slides.findIndex(slide => slide.kind === kind);
      if (steps < stepCount) missing.push([`动手还差 ${stepCount - steps} 步`, goto('steps')]);
      if (teach.value.trim().length < TEACH_MIN) missing.push(['用自己的话讲一句', goto('teach')]);
      if (wrong) missing.push([`小测还有 ${wrong} 题`, -1]);
      if ((progress[id]?.ms ?? 0) < minimum * 60_000) missing.push([`学满 ${minimum} 分钟`, -1]);
      if (missing.length) {
        feedback.innerHTML = '还差：' + missing.map(([text, at]) => at >= 0 ? `<button class="btn btn-link btn-sm p-0" data-jump="${at}">${text}</button>` : text).join(' · ');
        for (const jump of feedback.querySelectorAll('[data-jump]')) jump.onclick = () => show(Number(jump.dataset.jump));
        return;
      }
      stop();
      progress[id].passed = true;
      feedback.textContent = '🎉 过关！你已经能把它讲给别人听了。';
      onPass(id);
      paint();
    };
    begin(id);
    paint();
  }

  paint();
  return { render: paint, stop, open, suspend, resume };
}
