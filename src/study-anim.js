// 必修课动画：站内绘制的吉他场景（木纹指板、金属品丝、缠弦、手指），用 CSS 动画驱动。
const W = 600;
const H = 230;

const DEFS = `<defs>
  <linearGradient id="an-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2e1b"/><stop offset=".5" stop-color="#2f1c10"/><stop offset="1" stop-color="#1e1109"/></linearGradient>
  <linearGradient id="an-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3b777"/><stop offset=".55" stop-color="#c58c4b"/><stop offset="1" stop-color="#8f5a2b"/></linearGradient>
  <linearGradient id="an-fret" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d897f"/><stop offset=".45" stop-color="#fbf8ef"/><stop offset="1" stop-color="#77736a"/></linearGradient>
  <linearGradient id="an-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8f8d86"/></linearGradient>
  <linearGradient id="an-bronze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4d59a"/><stop offset="1" stop-color="#8a6530"/></linearGradient>
  <linearGradient id="an-skin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c98c63"/><stop offset=".45" stop-color="#f3caa6"/><stop offset="1" stop-color="#bd7f58"/></linearGradient>
  <linearGradient id="an-capo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#17181a"/><stop offset=".5" stop-color="#55585e"/><stop offset="1" stop-color="#17181a"/></linearGradient>
  <radialGradient id="an-glow"><stop offset="0" stop-color="#ffd98f" stop-opacity=".95"/><stop offset="1" stop-color="#ffd98f" stop-opacity="0"/></radialGradient>
  <filter id="an-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".55"/></filter>
  <pattern id="an-winding" width="3" height="4" patternUnits="userSpaceOnUse"><rect width="3" height="4" fill="url(#an-bronze)"/><line x1="0" y1="0" x2="0" y2="4" stroke="#5e431e" stroke-width=".9"/></pattern>
</defs>`;

const scene = (body, label) => `<svg class="anim" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${DEFS}${body}</svg>`;
const caption = text => `<g class="an-cap"><rect x="${W / 2 - text.length * 8.5 - 18}" y="${H - 36}" width="${text.length * 17 + 36}" height="30" rx="15"/><text x="${W / 2}" y="${H - 16}">${text}</text></g>`;

const TOP = 34;
const GAP = 24;
const stringY = i => TOP + 12 + i * GAP;
const BOTTOM = stringY(5) + 12;

function neck(frets = [150, 300, 450], { markers = [] } = {}) {
  const grain = [52, 88, 121, 149].map((y, i) => `<path class="an-grain" d="M0 ${y} C150 ${y + 7 - i * 3} 420 ${y - 8 + i * 2} 600 ${y + 4}"/>`).join('');
  const bars = frets.map(x => `<rect x="${x - 3}" y="${TOP - 3}" width="7" height="${BOTTOM - TOP + 6}" rx="2" fill="url(#an-fret)"/><rect x="${x + 4}" y="${TOP}" width="5" height="${BOTTOM - TOP}" fill="#000" opacity=".3"/>`).join('');
  const dots = markers.map(x => `<circle cx="${x}" cy="${(TOP + BOTTOM) / 2}" r="9" fill="#efe6d2" opacity=".85"/>`).join('');
  const lines = Array.from({ length: 6 }, (_, i) => {
    const width = 1.3 + i * .62;
    const y = stringY(i);
    return `<rect x="0" y="${y + 2.5}" width="${W}" height="${width}" fill="#000" opacity=".45"/>
      <rect class="an-str an-str-${i}" x="0" y="${y - width / 2}" width="${W}" height="${width}" fill="url(#${i > 2 ? 'an-winding' : 'an-steel'})"/>`;
  }).join('');
  return `<rect y="${TOP}" width="${W}" height="${BOTTOM - TOP}" fill="url(#an-wood)"/>${grain}${dots}${bars}${lines}
    <rect y="${TOP - 5}" width="${W}" height="5" fill="#c9ad7c" opacity=".5"/><rect y="${BOTTOM}" width="${W}" height="5" fill="#c9ad7c" opacity=".5"/>`;
}

/** 从上往下按的手指，指尖在 (x, y) */
const finger = (x, y) => `<g filter="url(#an-shadow)"><path d="M${x - 24} -20 L${x - 22} ${y - 34} C${x - 22} ${y - 8} ${x - 12} ${y + 2} ${x} ${y + 2} C${x + 12} ${y + 2} ${x + 22} ${y - 8} ${x + 22} ${y - 34} L${x + 24} -20 Z" fill="url(#an-skin)"/>
  <path d="M${x - 21} ${y - 70} q21 8 42 0 M${x - 21} ${y - 60} q21 8 42 0" fill="none" stroke="#a66f4c" stroke-width="1.5" opacity=".7"/></g>`;

const ripple = (x, y) => `<circle class="an-ripple" cx="${x}" cy="${y}" r="16" fill="none" stroke="#ffd98f" stroke-width="3"/><circle class="an-ripple an-ripple2" cx="${x}" cy="${y}" r="16" fill="none" stroke="#ffd98f" stroke-width="2"/>`;
/** 振动的弦：一片半透明的梭形 */
const vibration = (y, amp, cls = '') => `<g class="an-vib ${cls}" style="transform-origin:300px ${y}px"><path d="M0 ${y} Q300 ${y - amp} 600 ${y} Q300 ${y + amp} 0 ${y} Z" fill="#ffe2a8" opacity=".6"/></g>`;
const pickShape = 'M0 -30 C20 -30 28 -14 22 2 C16 18 6 30 0 34 C-6 30 -16 18 -22 2 C-28 -14 -20 -30 0 -30 Z';

const staff = (x1 = 60, x2 = 540, top = 56, gap = 18) => Array.from({ length: 5 }, (_, i) => `<line class="an-staff" x1="${x1}" x2="${x2}" y1="${top + i * gap}" y2="${top + i * gap}"/>`).join('');
const noteHead = (x, y, cls = '') => `<ellipse class="an-head ${cls}" cx="${x}" cy="${y}" rx="15" ry="11" transform="rotate(-20 ${x} ${y})"/>`;

const ANIMS = {
  press: () => scene(`${neck([120, 330, 540], { markers: [225] })}
    <rect class="an-target" x="282" y="${stringY(2) - 16}" width="44" height="32" rx="14"/>${ripple(304, stringY(2))}
    <g class="an-press">${finger(304, stringY(2))}</g>${caption('指尖立起来，垂直往下按')}`, '指尖垂直按在金属条后面'),

  wire: () => scene(`${neck([120, 330, 540], { markers: [225] })}
    <g class="an-ghost-a">${finger(230, stringY(2))}</g><g class="an-ghost-b">${finger(304, stringY(2))}</g>
    <g class="an-mark-a"><circle cx="274" cy="26" r="17" fill="#d8574a"/><text class="an-sym" x="274" y="33">✕</text></g>
    <g class="an-mark-b"><circle cx="348" cy="26" r="17" fill="#3fa968"/><text class="an-sym" x="348" y="33">✓</text></g>
    ${caption('紧贴金属条后面，又省力又干净')}`, '手指要靠近金属条'),

  barre: () => scene(`${neck([150, 345, 540])}
    <g class="an-barre" filter="url(#an-shadow)"><rect x="297" y="${TOP - 12}" width="44" height="${BOTTOM - TOP + 24}" rx="22" fill="url(#an-skin)"/>
      <path d="M305 62 q14 6 28 0 M305 118 q14 6 28 0" fill="none" stroke="#a66f4c" stroke-width="1.6" opacity=".7"/></g>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle class="an-node" style="animation-delay:${.9 + i * .09}s" cx="319" cy="${stringY(i)}" r="9" fill="url(#an-glow)"/>`).join('')}
    ${caption('一根手指，压住所有的弦')}`, '食指横按所有琴弦'),

  capo: () => scene(`${neck([120, 240, 360, 480])}
    <rect class="an-shade" width="256" y="${TOP}" height="${BOTTOM - TOP}" fill="#0c0a08"/>
    ${[0, 1, 2, 3, 4, 5].map(i => vibration(stringY(i), 7 - i * .3, 'an-capo-vib')).join('')}
    <g class="an-capo" filter="url(#an-shadow)"><rect x="230" y="${TOP - 26}" width="34" height="${BOTTOM - TOP + 50}" rx="9" fill="url(#an-capo)"/>
      <rect x="236" y="${TOP - 2}" width="22" height="${BOTTOM - TOP + 4}" rx="4" fill="#26272a"/><circle cx="247" cy="${TOP - 13}" r="6" fill="#8d9096"/><circle cx="247" cy="${BOTTOM + 13}" r="6" fill="#8d9096"/></g>
    ${caption('夹住之后，弦变短，声音变高')}`, '变调夹夹住琴弦，弦变短'),

  slide: () => scene(`${neck([120, 240, 360, 480], { markers: [180, 420] })}
    <rect class="an-trail" x="196" y="${stringY(2) - 5}" width="240" height="10" rx="5" fill="#ffd98f"/>
    <g class="an-slide">${finger(196, stringY(2))}</g>${caption('手指不离开琴弦，直接滑过去')}`, '手指贴着琴弦滑动'),

  vibrate: () => scene(`${neck([120, 330, 540], { markers: [225] })}
    ${vibration(stringY(3), 22, 'an-pluck-vib')}
    <g class="an-pluck-finger" filter="url(#an-shadow)"><path d="M404 -20 L402 ${stringY(3) - 22} C402 ${stringY(3)} 424 ${stringY(3)} 426 ${stringY(3) - 22} L430 -20 Z" fill="url(#an-skin)"/></g>${caption('一拨，琴弦就振动发声')}`, '琴弦被拨动后振动'),

  mute: () => scene(`${neck([120, 330, 540], { markers: [225] })}
    ${[2, 3, 4].map(i => vibration(stringY(i), 15, 'an-mute-vib')).join('')}
    <g class="an-palm" filter="url(#an-shadow)"><path d="M200 -30 C196 40 214 ${BOTTOM - 8} 300 ${BOTTOM - 8} C386 ${BOTTOM - 8} 404 40 400 -30 Z" fill="url(#an-skin)"/></g>${caption('手一盖，声音马上停')}`, '手掌盖住琴弦，声音停止'),

  swing: () => scene(`${neck([200, 420])}
    ${[0, 1, 2, 3, 4, 5].map(i => vibration(stringY(i), 9, `an-sw an-sw-${i}`)).join('')}
    <g class="an-swing" filter="url(#an-shadow)"><g transform="translate(300 90)"><path d="${pickShape}" fill="#e8b765" stroke="#a87829" stroke-width="2"/></g></g>${caption('手上下来回摆，穿过琴弦')}`, '手上下来回摆动，穿过琴弦'),

  // focus：这一页要看的重点。leg 右腿托住琴腰，tilt 琴头抬高，arm 右小臂搭在琴身上，string6 最上面是第 6 弦
  hold: (focus = 'tilt') => scene(`${focus === 'leg' ? '<g><rect x="70" y="150" width="300" height="46" rx="23" fill="#3d4d68"/><rect x="70" y="150" width="300" height="12" rx="6" fill="#55688a" opacity=".6"/><text class="an-sym" x="330" y="181" text-anchor="end">右腿</text></g>' : ''}<g class="an-hold${focus === 'tilt' ? '' : ' an-still'}" filter="url(#an-shadow)">
    <path d="M250 86 L548 26 L553 50 L256 124 Z" fill="url(#an-wood)"/>
    ${[0, 1, 2, 3, 4].map(i => `<rect x="${306 + i * 48}" y="${74 - i * 9.7}" width="4" height="39" fill="url(#an-fret)" transform="rotate(-12 ${306 + i * 48} ${94 - i * 9.7})"/>`).join('')}
    <path d="M544 16 L592 6 L596 52 L552 58 Z" fill="#3a2414"/>
    ${[0, 1, 2].map(i => `<circle cx="${558 + i * 13}" cy="${22 - i * 2.6}" r="4.5" fill="#d6d2c6"/><circle cx="${562 + i * 13}" cy="${46 - i * 2.6}" r="4.5" fill="#d6d2c6"/>`).join('')}
    <path d="M58 122 C52 76 108 52 158 74 C182 52 236 58 254 92 C268 132 236 176 188 170 C146 208 66 180 58 122 Z" fill="url(#an-top)" stroke="#5b3518" stroke-width="4"/>
    <circle cx="182" cy="116" r="30" fill="#1a0f07"/><circle cx="182" cy="116" r="37" fill="none" stroke="#6b4426" stroke-width="5"/>
    <rect x="88" y="104" width="46" height="13" rx="4" fill="#2a180c" transform="rotate(-12 111 110)"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${112 + i * 1}" y1="${98 + i * 3}" x2="580" y2="${14 + i * 5}" stroke="${focus === 'string6' && i === 0 ? '#ffd98f' : '#ece6d6'}" stroke-width="${focus === 'string6' && i === 0 ? 3.2 : .9}" opacity="${focus === 'string6' && i === 0 ? 1 : .75}"/>`).join('')}
    ${focus === 'string6' ? '<text class="an-sym" x="330" y="38" text-anchor="middle">最上面：第 6 弦，最粗</text>' : ''}
    ${focus === 'arm' ? '<g><path d="M-10 6 L34 -14 L176 78 L150 112 Z" fill="url(#an-skin)" stroke="#8a5a3c" stroke-width="2"/><ellipse cx="170" cy="100" rx="26" ry="17" fill="url(#an-skin)" stroke="#8a5a3c" stroke-width="2" transform="rotate(32 170 100)"/><text class="an-sym" x="122" y="26">右小臂</text></g>' : ''}
  </g>${focus === 'tilt' ? '<g><path d="M520 118 V78 M508 92 L520 76 L532 92" fill="none" stroke="#ffd98f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text class="an-sym" x="520" y="146" text-anchor="middle">琴头抬高</text></g>' : ''}${caption('抱琴')}`, '抱琴姿势'),

  // focus：low 指针停在偏低，both 左右摆（偏低 / 偏高），fix 从偏低拧到正中，drift 从正中慢慢松下去，D 屏幕显示 D，默认是摆几下停在正中
  tuner: (focus = 'ok') => scene(`<g filter="url(#an-shadow)"><rect x="170" y="14" width="260" height="168" rx="24" fill="#16181b" stroke="#3b3e44" stroke-width="3"/>
    <rect x="186" y="30" width="228" height="136" rx="14" class="an-screen"/></g>
    <text class="an-letter" x="300" y="146">${focus === 'D' ? 'D' : 'E'}</text>
    ${['low', 'both', 'fix', 'drift'].includes(focus) ? '<text class="an-side" x="212" y="58">偏低</text>' : ''}${focus === 'both' ? '<text class="an-side" x="388" y="58">偏高</text>' : ''}
    ${focus === 'fix' ? '<text class="an-hint" x="300" y="208">拧紧一点 → 指针回到正中</text>' : focus === 'drift' ? '<text class="an-hint" x="300" y="208">放着不管，弦会慢慢变松</text>' : focus === 'D' ? '<text class="an-hint" x="300" y="208">第 6 弦从 E 调到 D</text>' : ''}
    ${Array.from({ length: 21 }, (_, i) => { const a = (-60 + i * 6) * Math.PI / 180; const r1 = i === 10 ? 66 : 76; return `<line class="an-tick${i === 10 ? ' an-tick-c' : ''}" x1="${300 + Math.sin(a) * r1}" y1="${150 - Math.cos(a) * r1}" x2="${300 + Math.sin(a) * 88}" y2="${150 - Math.cos(a) * 88}"/>`; }).join('')}
    <g class="an-needle${focus === 'ok' || focus === 'D' ? '' : ` an-needle-${focus}`}"><path d="M297 150 L300 66 L303 150 Z" fill="#ffd98f"/></g>${caption('拧到指针停在正中间，就准了')}`, '调音表指针摆到正中间'),

  beat: () => scene(`<g filter="url(#an-shadow)"><path d="M250 186 L276 18 L324 18 L350 186 Z" fill="url(#an-top)" stroke="#5b3518" stroke-width="3"/><path d="M272 170 L286 34 L314 34 L328 170 Z" fill="#20130a"/></g>
    <g class="an-pend"><rect x="297" y="40" width="6" height="128" fill="url(#an-fret)"/><rect x="287" y="72" width="26" height="22" rx="4" fill="#ffd98f"/></g>
    ${[0, 1, 2, 3].map(i => `<circle class="an-led" style="animation-delay:${i * .6}s" cx="${50 + (i < 2 ? 0 : 412) + (i % 2) * 88}" cy="100" r="32"/><text class="an-led-t" x="${50 + (i < 2 ? 0 : 412) + (i % 2) * 88}" y="110">${i + 1}</text>`).join('')}
    ${caption('一、二、三、四，一直往前走')}`, '节拍器一拍一拍地摆动'),

  stairs: () => { const whites = 'CDEFGABC'.split(''); const keyW = 66; const left = 36; return scene(`<g filter="url(#an-shadow)">${whites.map((_, i) => `<rect x="${left + i * keyW}" y="62" width="${keyW - 3}" height="126" rx="5" fill="#f4efe3"/>`).join('')}
    ${[0, 1, 3, 4, 5].map(i => `<rect x="${left + i * keyW + 44}" y="62" width="40" height="78" rx="4" fill="#17181a"/>`).join('')}</g>
    ${whites.map((name, i) => `<circle class="an-key" style="animation-delay:${i * .5}s" cx="${left + i * keyW + 31}" cy="162" r="19"/><text class="an-key-t" x="${left + i * keyW + 31}" y="169">${name}</text>`).join('')}
    ${['全', '全', '半', '全', '全', '全', '半'].map((step, i) => `<path class="an-arc${step === '半' ? ' an-arc-h' : ''}" d="M${left + i * keyW + 34} 56 Q${left + i * keyW + 64} 22 ${left + (i + 1) * keyW + 28} 56"/><text class="an-step${step === '半' ? ' an-step-h' : ''}" x="${left + i * keyW + 64}" y="26">${step}</text>`).join('')}`, '音阶按全全半全全全半的规律前进'); },

  stack: () => scene(`${staff()}${['C', 'E', 'G'].map((name, i) => `<g class="an-drop" style="animation-delay:${i * .6}s">${noteHead(300, 128 - i * 36)}<text class="an-name" x="340" y="${135 - i * 36}">${name}</text></g>`).join('')}
    ${caption('隔一个音叠一个，就成了和弦')}`, '三个音叠成一个和弦'),

  home: () => scene(`<path class="an-melody" d="M76 150 C130 30 190 30 240 96 S350 176 410 84 S510 44 518 142"/>
    <g transform="translate(76 150)"><circle r="30" class="an-house-bg"/><path d="M-17 2 L0 -15 L17 2 M-12 0 V14 H12 V0" fill="none" stroke="#16130f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></g>
    <circle class="an-tracer" r="11"/>${caption('旋律走来走去，最后总要回家')}`, '旋律走来走去，最后回到主音'),

  low: () => scene(`${staff(50, 550, 50, 20)}<polyline class="an-bassline" points="110,110 240,170 370,130 500,190"/>
    ${[['C', 110, 110], ['G', 240, 170], ['A', 370, 130], ['F', 500, 190]].map(([name, x, y], i) => `<g class="an-step-note" style="animation-delay:${i * .65}s">${noteHead(x, y)}<text class="an-name" x="${x}" y="${y - 22}">${name}</text></g>`).join('')}`, '低音像脚步，一步一步走'),

  tie: () => scene(`${staff()}${noteHead(200, 110)}<rect class="an-stem" x="212" y="52" width="3" height="56"/>
    ${noteHead(400, 110, 'an-head-g')}<rect class="an-stem" x="412" y="52" width="3" height="56"/>
    <path class="an-tiearc" d="M212 130 Q300 186 388 130"/><circle class="an-sustain" cy="110" r="7"/>${caption('弧线连着：只弹第一个，声音一直响')}`, '延音线：第二个音不重新弹'),

  daily: () => { const days = Array.from({ length: 21 }, (_, i) => i); return scene(`<g filter="url(#an-shadow)"><rect x="130" y="8" width="340" height="176" rx="14" fill="#f4efe3"/><rect x="130" y="8" width="340" height="34" rx="14" fill="#c8513f"/><rect x="130" y="28" width="340" height="14" fill="#c8513f"/></g>
    ${days.map(i => { const x = 150 + (i % 7) * 44; const y = 54 + Math.floor(i / 7) * 42; return `<rect x="${x}" y="${y}" width="36" height="34" rx="6" fill="#dcd5c4"/><path class="an-check" style="animation-delay:${i * .12}s" d="M${x + 9} ${y + 18} l7 7 l12 -15"/>`; }).join('')}
    ${caption('每天一点点，比一次练很久有用')}`, '每天练一点'); },
};

export const ANIM_NAMES = Object.keys(ANIMS);
// 动画里原本各带一行固定说明，但同一个动画会用在讲不同事情的页上，图里的字就和页面对不上。
// 现在默认不显示说明（页面自己有大字）；需要时由卡片传 caption。name 可以带重点，如 'hold:leg'。
const CAPTION = /<g class="an-cap">.*?<\/g>/s;
export function animation(spec, text) {
  const [name, focus] = spec.split(':');
  return `<div class="deck-anim">${ANIMS[name](focus).replace(CAPTION, text ? caption(text) : '')}</div>`;
}
