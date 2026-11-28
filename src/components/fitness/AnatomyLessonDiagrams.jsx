import { useEffect, useId, useRef, useState } from 'react';

const bone = '#f0dabc';
const gold = '#ffc76e';
const muscle = '#f18b81';
const teal = '#76dace';
const muted = '#aebdd0';
const axis = '#50647b';
const anatomyParts = [
  ['锁骨', 184, 81, '在胸骨和肩胛骨之间，连接肩带与躯干。', 'M183 82 Q197 71 214 82'],
  ['肩胛骨', 132, 99, '位于胸廓背面。它的关节盂与肱骨头形成肩关节。', 'M131 86 L152 93 L143 126 Z'],
  ['脊柱', 172, 132, '多节椎骨共同承托和移动躯干。', 'M172 92 Q165 141 172 190'],
  ['髂前上棘', 200, 179, '骨盆前上方的骨性标志，位于髂嵴前端。', 'M198 170 Q210 174 200 187'],
  ['股骨', 150, 224, '上端参与髋关节，下端参与膝关节。', 'M149 193 L149 253'],
  ['髌骨', 196, 257, '位于膝前，嵌在伸膝肌腱结构中。', 'M191 252 Q201 249 201 257 Q199 266 193 263 Z'],
  ['胫骨', 193, 296, '位于小腿内侧，是小腿的主要承重骨。', 'M195 267 L191 322'],
];
const figureInfo = {
  skeleton: ['骨骼定位', '点选骨性标志，查看它在全身的位置。'],
  lever: ['弯举的外力力臂', '向下滚动，看前臂转动时重力作用线怎样移动。'],
  muscle: ['肌腱与肌腹', '向下滚动，观察缩短与拉长。图形不表示测得的肌肉长度。'],
  wheel: ['健腹轮的支撑位置', '向下滚动，看轮子远离膝盖，再返回起始位。'],
  flow: ['勃起的神经与血流', '向下滚动，沿信号、流入和流出的顺序读图。'],
  curve: ['性反应示意曲线', '向下滚动移动观察点。纵轴是相对变化，横轴没有固定时长。'],
  pelvic: ['盆底的收缩与放松', '向下滚动，看盆底肌层相对骨盆的上提与回落。'],
};

function Text({ x, y, children, color = muted, anchor = 'start' }) {
  return <text x={x} y={y} fill={color} textAnchor={anchor} fontSize="15" fontFamily="system-ui, sans-serif">{children}</text>;
}

function Skeleton({ index, onSelect }) {
  const selected = anatomyParts[index];
  return <>
    <g transform="translate(21 0)" fill="none" stroke={bone} strokeLinecap="round" strokeLinejoin="round">
      <path strokeWidth="2.5" d="M158 61 Q148 54 151 34 Q156 16 174 17 Q196 17 198 40 Q198 55 187 61 L184 68 H162 Z M158 46 L163 46 M184 46 L190 46 M167 55 L179 55 M167 70 L167 83 M177 70 L177 83 M172 84 Q155 75 132 84 M172 84 Q193 75 213 84 M172 87 Q168 139 172 178 M144 94 L133 90 L143 122 Z M202 94 L213 90 L202 122 Z"/>
      {[94, 103, 112, 121, 130, 139, 148].map((y, i) => <path key={y} strokeWidth="2" d={`M170 ${y} Q${133 - i} ${y - 4} ${143 + i} ${y + 14} Q157 ${y + 24} 171 ${y + 17} M174 ${y} Q${211 + i} ${y - 4} ${201 - i} ${y + 14} Q187 ${y + 24} 173 ${y + 17}`}/>)}
      <path strokeWidth="3" d="M171 175 Q153 164 141 175 Q130 184 142 201 Q156 215 172 205 Q189 215 203 201 Q216 184 203 175 Q192 164 174 175 M149 188 Q144 202 161 203 L172 195 L183 203 Q199 201 196 187 M134 87 L116 151 M211 87 L228 151 M116 154 L102 199 M121 156 L109 201 M228 154 L243 199 M223 156 L237 201 M102 200 L96 219 M109 201 L111 219 M243 200 L249 219 M237 201 L235 219 M148 198 L147 254 M155 202 L154 254 M195 198 L197 254 M189 202 L190 254 M148 264 L145 323 M154 266 L151 323 M195 264 L198 323 M189 266 L192 323 M145 324 L131 336 L153 336 M198 324 L213 336 L190 336"/>
      <path d="M144 255 Q151 250 157 256 L155 265 L147 266 Z M189 255 Q197 250 202 256 L200 265 L192 266 Z"/>
      <path d={selected[4]} stroke={gold} strokeWidth="6"/>
      <circle cx={selected[1]} cy={selected[2]} r="7" stroke={gold} strokeWidth="2"/>
      <path d={`M${selected[1] + 9} ${selected[2]} H281 L303 ${Math.max(75, Math.min(270, selected[2] + 14))}`} stroke={gold} strokeWidth="1.5"/>
      {anatomyParts.map(([label, x, y], i) => <circle key={label} cx={x} cy={y} r="9" fill={i === index ? gold : '#26384a'}
        stroke={gold} strokeWidth="1.5" className="fit-diagram-hotspot" onClick={() => onSelect(i)} aria-hidden="true" />)}
    </g>
    <Text x={333} y={Math.max(75, Math.min(270, selected[2] + 14)) + 5} color={gold}>{selected[0]}</Text>
  </>;
}

function Lever({ amount }) {
  const angle = amount * 112;
  const a = angle * Math.PI / 180;
  const x = 190 + Math.sin(a) * 123;
  const y = 162 + Math.cos(a) * 123;
  return <>
    <path d="M169 40 Q187 28 204 41 L201 160 Q190 178 177 161 Z" fill={bone} stroke="#bea689" strokeWidth="2"/>
    <path d={`M178 47 Q${231 + amount * 18} 83 ${x - 10} ${y - 20} Q${206 + amount * 26} 104 182 55 Z`} fill={muscle} opacity=".8"/>
    <g transform={`rotate(${-angle} 190 162)`}>
      <path d="M182 163 Q190 153 198 164 L196 269 L185 271 Z" fill={bone}/>
      <path d="M180 283 h20" stroke={bone} strokeWidth="10" strokeLinecap="round"/>
    </g>
    <circle cx="190" cy="162" r="9" fill="#152233" stroke={gold} strokeWidth="3"/>
    <path d={`M${x} ${y} v48 l-6 -8 m6 8 l6 -8`} fill="none" stroke={teal} strokeWidth="3"/>
    <path d={`M190 162 H${x} V${y}`} fill="none" stroke={teal} strokeDasharray="5 5"/>
    <Text x={111} y={158} color={gold}>肘关节</Text><Text x={x + 14} y={Math.min(338, y + 45)} color={teal}>重力</Text>
    <path d="M278 34 h26" stroke={teal} strokeDasharray="5 5" />
    <Text x={313} y={39} color={teal}>外力力臂</Text>
  </>;
}

function Muscle({ amount }) {
  const left = 82 + 48 * amount, right = 418 - 48 * amount, bulge = 35 + 20 * amount;
  return <>
    <path d={`M${left - 30} 177 H${right + 30}`} stroke={axis} strokeDasharray="5 7"/>
    <path d={`M${left} 177 C${left + 53} ${177 - bulge},${right - 53} ${177 - bulge},${right} 177 C${right - 53} ${177 + bulge},${left + 53} ${177 + bulge},${left} 177 Z`} fill={muscle}/>
    {[-1, 0, 1].map(i => <path key={i} d={`M${left + 8} 177 Q250 ${177 + i * bulge} ${right - 8} 177`} stroke="#ffe0c9" fill="none" opacity=".75"/>)}
    <path d={`M${left - 35} 177 H${left + 4} M${right - 4} 177 H${right + 35}`} stroke={bone} strokeWidth="8" strokeLinecap="round"/>
    <path d="M250 122 V92 M385 211 V245" stroke={axis} strokeWidth="2"/>
    <Text x={250} y={83} anchor="middle" color={muscle}>肌腹</Text><Text x={385} y={270} anchor="middle" color={bone}>两端连接肌腱</Text>
    <Text x={250} y={313} anchor="middle">{amount > .45 ? '肌腹缩短，截面增大' : '肌腹回到较长的位置'}</Text>
  </>;
}

function Wheel({ amount }) {
  const hip = 120 + amount * 56, shoulder = 210 + amount * 116, shoulderY = 130 + amount * 64;
  const wheelX = 234 + amount * 142;
  return <>
    <path d="M58 279 H451" stroke={axis} strokeWidth="2"/>
    <path d={`M72 266 H120 L${hip} ${160 + amount * 51} L${shoulder} ${shoulderY} L${wheelX} 247`} fill="none" stroke={bone} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M${hip} ${160 + amount * 51} L${shoulder} ${shoulderY}`} stroke={muscle} strokeWidth="8" strokeLinecap="round"/>
    <circle cx={shoulder + 26} cy={shoulderY - 26} r="17" fill={bone}/>
    <circle cx={wheelX} cy="254" r="24" fill="#182737" stroke={teal} strokeWidth="4"/>
    <path d={`M${wheelX} 233 v42 m-21 -21 h42`} stroke={teal} strokeWidth="2" transform={`rotate(${amount * 340} ${wheelX} 254)`}/>
    <circle cx="120" cy="266" r="6" fill={gold}/>
    <path d={`M120 307 H${wheelX} m-7 -5 l7 5 l-7 5`} stroke={gold} fill="none" strokeWidth="2"/>
    <Text x={120} y={332} color={gold}>膝与轮之间的距离</Text><Text x={220} y={85} color={muscle}>控制躯干伸展</Text>
  </>;
}

const flow = ['神经信号', '平滑肌舒张', '动脉流入增加', '海绵体充血', '静脉回流受限', '维持充血'];
const curve = [[53,264],[114,242],[166,161],[213,135],[287,135],[331,74],[369,189],[441,264]];
const phases = ['欲望', '兴奋', '平台', '高潮', '消退'];

function Flow({ progress }) {
  const current = Math.min(5, Math.floor(progress * 6));
  return flow.map((label, i) => {
    const x = i % 2 ? 270 : 35, y = 47 + Math.floor(i / 2) * 100;
    const color = i <= current ? teal : axis;
    return <g key={label}>
      {i < 5 && <path d={i % 2 ? `M365 ${y + 57} v20 H132 v21` : `M229 ${y + 29} h36`} fill="none" stroke={color} strokeWidth="2" strokeDasharray="5 4"/>}
      <rect x={x} y={y} width="194" height="57" rx="8" fill={i === current ? '#234646' : '#172536'} stroke={color}/>
      <Text x={x + 15} y={y + 35} color={color}>{i + 1}</Text><Text x={x + 43} y={y + 35} color={i <= current ? bone : muted}>{label}</Text>
    </g>;
  });
}

function Curve({ progress }) {
  const t = progress * (curve.length - 1), n = Math.floor(t), first = curve[n], next = curve[Math.min(n + 1, curve.length - 1)];
  const x = first[0] + (next[0] - first[0]) * (t - n), y = first[1] + (next[1] - first[1]) * (t - n);
  const path = curve.map(([px, py]) => `${px},${py}`).join(' ');
  return <>
    <path d="M53 60 V278 H450 M53 215 H450 M53 145 H450" fill="none" stroke={axis} strokeDasharray="5 5"/>
    <polygon points={`53,278 ${path} 441,278`} fill={muscle} opacity=".15"/>
    <polyline points={path} fill="none" stroke={muscle} strokeWidth="4" strokeLinejoin="round"/>
    <path d={`M${x} ${y} V278`} stroke={gold} strokeDasharray="4 4"/>
    <circle cx={x} cy={y} r="7" fill={gold} stroke="#172536" strokeWidth="2"/>
    <Text x={53} y={46}>相对反应</Text>
    {phases.map((label, i) => <Text key={label} x={75 + 83 * i} y={308} anchor="middle">{label}</Text>)}
  </>;
}

function Pelvic({ amount }) {
  const base = 283 - 80 * amount;
  return <>
    <path d="M137 77 Q94 75 95 127 Q92 163 131 201 L152 231 L173 211 Q145 187 148 164 Q158 112 137 77 Z M363 77 Q406 75 405 127 Q408 163 369 201 L348 231 L327 211 Q355 187 352 164 Q342 112 363 77 Z" fill={bone} opacity=".88"/>
    <path d="M155 201 Q250 283 345 201" fill="none" stroke={axis} strokeDasharray="5 5" strokeWidth="3"/>
    <path d={`M155 201 Q250 ${base} 345 201`} fill="none" stroke={muscle} strokeWidth="11" strokeLinecap="round"/>
    <path d={`M250 ${base / 2 + 87} v-42 l-7 9 m7 -9 l7 9`} fill="none" stroke={teal} strokeWidth="3" opacity={amount}/>
    <Text x={96} y={58} color={bone}>骨盆</Text><Text x={250} y={312} anchor="middle" color={muscle}>盆底肌层</Text>
    <Text x={250} y={338} anchor="middle">虚线为放松时的示意位置</Text>
  </>;
}

export const diagramNames = Object.keys(figureInfo);

export function AnatomyLessonDiagram({ type }) {
  const element = useRef(null);
  const [progress, setProgress] = useState(0);
  const [manual, setManual] = useState(null);
  const [part, setPart] = useState(0);
  const titleId = useId();
  const descriptionId = useId();
  const staticFigure = type === 'skeleton';
  useEffect(() => {
    if (staticFigure || manual !== null) return;
    const figure = element.current;
    const panel = figure?.closest('.fit-course-reader, .curriculum-content-pane');
    if (!panel) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function update() {
      frame = 0;
      if (motion.matches) return;
      const viewport = panel.getBoundingClientRect();
      const rect = figure.getBoundingClientRect();
      const start = viewport.top + panel.clientHeight * .8;
      const runway = figure.clientHeight - figure.firstElementChild.offsetHeight;
      const span = Math.max(1, start - viewport.top + runway);
      setProgress(Math.min(1, Math.max(0, (start - rect.top) / span)));
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    panel.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      panel.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
    };
  }, [staticFigure, manual]);

  const value = manual ?? progress;
  const amount = Math.sin(value * Math.PI);
  const figures = {
    skeleton: <Skeleton index={part} onSelect={setPart} />, lever: <Lever amount={amount} />, muscle: <Muscle amount={amount} />,
    wheel: <Wheel amount={amount} />, flow: <Flow progress={value} />, curve: <Curve progress={value} />, pelvic: <Pelvic amount={amount} />,
  };
  return <figure className={`fit-diagram${staticFigure ? '' : ' fit-diagram-scroll'}`} ref={element}>
    <div className="fit-diagram-plate">
      <figcaption id={titleId}>{figureInfo[type][0]}</figcaption>
      <p className="fit-diagram-hint" id={descriptionId}>{figureInfo[type][1]}</p>
      <svg viewBox="0 0 500 360" role="img" aria-labelledby={titleId} aria-describedby={descriptionId}>{figures[type]}</svg>
      {staticFigure ? <>
        <div className="fit-diagram-points" role="group" aria-label="骨骼标志">
          {anatomyParts.map(([label], i) => <button key={label} type="button" aria-pressed={part === i} onClick={() => setPart(i)}>{label}</button>)}
        </div>
        <p className="fit-diagram-caption" aria-live="polite">{anatomyParts[part][3]}</p>
      </> : <div className="fit-diagram-controls">
        <label>演示进度 <input type="range" min="0" max="100" value={Math.round(value * 100)}
          onChange={event => setManual(Number(event.target.value) / 100)} /></label>
        {manual !== null && <button type="button" onClick={() => setManual(null)}>跟随滚动</button>}
      </div>}
    </div>
  </figure>;
}
