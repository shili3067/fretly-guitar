// 等级体系定义：总等级 + 六条技能线，各 10 级。
// 升级 = 经验值达到门槛 + 通过该级考核。经验值只增不减，考核看能力。
// 需求类型见 engine.js 的 checkRequirement。设计依据见 LEVELS.md。

// 到达第 L 级所需的累计经验（下标 0 对应 Lv1）。
export const XP_TO_REACH = [0, 60, 160, 320, 560, 900, 1350, 1950, 2700, 3650];

export const TRACKS = [
  { id: 'strum', name: '扫弦', icon: '↯', color: '#e8b765',
    blurb: '节奏 · 换和弦' },
  { id: 'finger', name: '指弹', icon: '✻', color: '#87cf9c',
    blurb: '分解 · 独奏' },
  { id: 'sing', name: '弹唱', icon: '♪', color: '#ec795e',
    blurb: '边弹边唱' },
  { id: 'theory', name: '乐理', icon: '◎', color: '#8fb7ff',
    blurb: '读谱 · 和声' },
  { id: 'fretboard', name: '爬格子', icon: '▦', color: '#c49cff',
    blurb: '手指独立 · 速度' },
  { id: 'ap', name: '绝对音感', icon: '◉', color: '#ff9fc6',
    blurb: '直接认音名' },
];

const req = {
  xp: () => ({ type: 'xp' }),
  course: (id, label) => ({ type: 'course', id, label }),
  bpm: (item, bpm, label) => ({ type: 'bpm', item, bpm, label }),
  changes: (count, label = '任意两个和弦') => ({ type: 'changes', count, label }),
  barreChanges: count => ({ type: 'changes', count, barre: true, label: '含横按和弦的一组' }),
  section: (song, sections, label, previousSong) => ({ type: 'section', song, sections, label, previousSong }),
  songs: (track, tier, count) => ({ type: 'songs', track, tier, count }),
  ear: (stage, label) => ({ type: 'ear', stage, label }),
  retain: (stage, days, label) => ({ type: 'ear-retain', stage, days, label }),
  self: (id, text, mic = false) => ({ type: 'self', id, text, mic }),
  timing: (item, bpm, ms, label) => ({ type: 'timing', item, bpm, ms, label }),
  soon: text => ({ type: 'soon', text }),
};

// 每条线的 levels[i] 是升到 Lv(i+2) 的考核。
export const LEVEL_GATES = {
  strum: [
    [req.bpm('rhythm:四分下扫', 60, '四分下扫'), req.changes(20)],
    [req.bpm('rhythm:八分连续', 60, '八分连续'), req.changes(30), req.course('pulse')],
    [req.bpm('rhythm:八分扫弦', 70, '万能节奏型'), req.bpm('rhythm:强弱 · 重音二四', 70, '重音二四'), req.changes(40)],
    [req.bpm('rhythm:二四拍闷扫', 70, '二四拍闷扫'), req.course('syncopation')],
    [req.bpm('rhythm:反拍切分', 70, '反拍切分'), req.barreChanges(20), req.course('barre')],
    [req.bpm('rhythm:十六分扫弦', 60, '十六分扫弦'), req.bpm('rhythm:八分扫弦', 100, '万能节奏型')],
    [req.bpm('rhythm:十六分扫弦', 80, '十六分扫弦'), req.bpm('rhythm:强弱 · 重音反拍', 80, '重音反拍'), req.self('palm-mute', '制音强力和弦 8 小节', true)],
    [req.bpm('rhythm:十六分扫弦', 95, '十六分扫弦'), req.self('dynamics', '段落动态与换节奏型')],
    [req.bpm('rhythm:十六分扫弦', 110, '十六分扫弦'), req.timing('rhythm:十六分扫弦', 100, 25, '十六分节奏偏差')],
  ],
  finger: [
    [req.course('fingerstyle'), req.bpm('chords:分解 · 低音交替', 60, '分解 · 低音交替')],
    [req.section('internationale-mid', 3, '《国际歌》前 3 段', 'internationale-fingerstyle'), req.bpm('chords:分解 · 上下往返', 60, '分解 · 上下往返')],
    [req.course('melody'), req.section('internationale-mid', 6, '《国际歌》前 6 段', 'internationale-fingerstyle')],
    [req.section('internationale-mid', 'all', '《国际歌》全曲', 'internationale-fingerstyle'), req.course('bass')],
    [req.course('harmonics'), req.bpm('chords:分解 · 切分', 70, '分解 · 切分'), req.self('travis', 'Travis 交替低音 @70')],
    [req.section('cong-cong', 4, '《匆匆那年》前 4 段'), req.course('articulation'), req.songs('finger', 6, 1)],
    [req.section('cong-cong', 'all', '《匆匆那年》全曲'), req.songs('finger', 7, 2)],
    [req.songs('finger', 9, 1), req.self('city-slow', 'City of Stars / Shape of My Heart 慢速完整')],
    [req.songs('finger', 9, 2), req.self('fs-record', '两首中级曲原速录音', true)],
  ],
  sing: [
    [req.course('open'), req.bpm('chords:第一把位 · 简化卡农', 60, '简化卡农'), req.self('hum', '边扫边哼 8 小节不停')],
    [req.songs('sing', 3, 1), req.changes(30)],
    [req.songs('sing', 4, 2), req.bpm('rhythm:八分扫弦', 70, '万能节奏型')],
    [req.course('degree'), req.songs('sing', 5, 3), req.self('capo', '用变调夹移到舒服的调')],
    [req.course('barre'), req.songs('sing', 6, 4)],
    [req.songs('sing', 7, 5), req.self('intro', '前奏、间奏、尾奏完整')],
    [req.songs('sing', 8, 6), req.bpm('rhythm:十六分扫弦', 70, '十六分扫弦')],
    [req.songs('sing', 9, 7)],
    [req.songs('sing', 9, 10), req.self('memory5', '背谱弹唱 5 首', true)],
  ],
  theory: [
    [req.course('open'), req.course('pulse')],
    [req.course('spoken-rhythm'), req.course('degree')],
    [req.course('pickup'), req.course('position2')],
    [req.course('position3'), req.course('syncopation')],
    [req.course('barre'), req.course('bass')],
    [req.course('voice-leading'), req.ear('fn-135', '首调 Do Mi Sol')],
    [req.course('performance'), req.ear('fn-seven', '首调七个音')],
    [req.ear('fn-chromatic', '首调十二音'), req.course('sevenths')],
    [req.course('transcribe'), req.self('transcribe3', '自己扒出 3 首歌的和弦')],
  ],
  fretboard: [
    [req.bpm('fretboard:单弦 1–2–3–4', 60, '单弦 1–2–3–4')],
    [req.bpm('fretboard:跨弦往返', 60, '跨弦往返'), req.bpm('fretboard:下行 4–3–2–1', 60, '下行 4–3–2–1')],
    [req.bpm('fretboard:交替 1–3–2–4', 70, '交替 1–3–2–4'), req.bpm('fretboard:交替 1–2–4–3', 70, '交替 1–2–4–3')],
    [req.bpm('fretboard:换弦移动把位', 70, '换弦移动把位'), req.bpm('fretboard:跳弦 1–4–2–3', 60, '跳弦 1–4–2–3')],
    [req.bpm('fretboard:八分蜘蛛练习', 60, '八分蜘蛛')],
    [req.bpm('fretboard:八分蜘蛛练习', 80, '八分蜘蛛'), req.bpm('pick:跨弦交替拨', 80, '拨片跨弦交替')],
    [req.bpm('fretboard:八分蜘蛛练习', 100, '八分蜘蛛'), req.bpm('pick:跳弦交替拨', 90, '拨片跳弦交替')],
    [req.bpm('fretboard:八分蜘蛛练习', 120, '八分蜘蛛'), req.ear('fb-all12', '指板认音 12 品内')],
    [req.bpm('fretboard:八分蜘蛛练习', 140, '八分蜘蛛'), req.bpm('pick:跳弦交替拨', 120, '拨片跳弦交替'), req.ear('fb-chromatic', '指板认音含升降')],
  ],
  ap: [
    [req.ear('two', 'C、G 两个音')],
    [req.ear('three', 'C、E、G')],
    [req.ear('five', 'C D E G A')],
    [req.ear('white', '七个白键音')],
    [req.ear('white-wide', '白键音 · 三个八度')],
    [req.ear('nine', '加入 F♯、B♭')],
    [req.ear('chromatic', '十二个半音')],
    [req.ear('chromatic-wide', '十二音 · 三个八度 · 多种音色')],
    [req.retain('chromatic-wide', 7, '7 天后复测仍达标')],
  ],
};

// 总等级由六条线等级之和决定。绝对音感对多数成人会停在中段，所以门槛按总和而非最低项。
export const TOTAL_LEVELS = [
  { sum: 6, title: '拨弦新手' },
  { sum: 9, title: '和弦学徒' },
  { sum: 13, title: '节奏入门' },
  { sum: 18, title: '街头弹唱' },
  { sum: 24, title: '篝火吉他手' },
  { sum: 30, title: '卧室乐手' },
  { sum: 36, title: 'Livehouse 常客' },
  { sum: 42, title: '编曲匠人' },
  { sum: 48, title: '指板行者' },
  { sum: 54, title: '吉他大师' },
];

// 练习位与技能线的对应（时长经验）。
export const SLOT_TRACK = {
  fretboard: 'fretboard',
  rhythm: 'strum',
  chords: 'strum', // 分解节奏型时归指弹，弹唱模式时归弹唱，见 engine.trackForActivity
  song: 'finger',
  ear: 'ap',
  study: 'theory',
};
