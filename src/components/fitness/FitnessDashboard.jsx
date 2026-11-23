import React, { useState } from 'react';
import { FitnessIcon } from './FitnessIcons.jsx';

const fields = [
  ['weight', '体重', 'kg'], ['waist', '腰围', 'cm'], ['hip', '臀围', 'cm'],
  ['restingHeartRate', '静息心率', 'bpm'], ['hrv', 'HRV', 'ms'],
  ['swimPace100m', '100m 游泳配速', '分秒'], ['subjectiveEnergy', '主观精力', '/10']
];
const historyKey = 'fitness_baseline_history';
function localDateTime() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function loadHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(historyKey));
    if (Array.isArray(history)) return history;
    const old = JSON.parse(localStorage.getItem('fitness_baseline_metrics'));
    return old && typeof old === 'object' ? [{ id: 'legacy', measuredAt: null, ...old }] : [];
  } catch { return []; }
}
export function FitnessDashboard() {
  const [entries, setEntries] = useState(loadHistory);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState('');
  const [metric, setMetric] = useState('weight');
  const sorted = [...entries].reverse().sort((a, b) => (b.measuredAt || '').localeCompare(a.measuredAt || ''));
  const latest = sorted[0];
  const points = [...sorted].reverse().filter(e => e.measuredAt && e[metric] !== '' && Number.isFinite(Number(e[metric])));
  const values = points.map(e => Number(e[metric]));
  const min = Math.min(...values), max = Math.max(...values);
  function save(event) {
    event.preventDefault();
    if (!fields.some(([key]) => String(draft[key] ?? '').trim())) { setError('请至少填写一项测量数据。'); return; }
    const entry = { ...draft, id: crypto.randomUUID() };
    try {
      const current = loadHistory();
      const next = [...current, entry];
      localStorage.setItem(historyKey, JSON.stringify(next));
      setEntries(next);
      setAdding(false);
      setError('');
    } catch { setError('保存失败，请检查浏览器存储空间后重试。'); }
  }
  return (
    <div className="fit-dashboard-stage">
      <section className="dashboard-metrics-summary">
        <div className="summary-top-row">
          <div><h2>身体客观基线仪表盘</h2><p>每次测量新增一条记录，查看变化趋势与历史报表。</p></div>
          <button className="btn btn-warning" onClick={() => { setDraft({ measuredAt: localDateTime() }); setError(''); setAdding(true); }}>添加测量记录</button>
        </div>
        {adding && <form className="fit-metric-form" onSubmit={save}>
          <label>测量时间<input type="datetime-local" required value={draft.measuredAt} onChange={e => setDraft({ ...draft, measuredAt: e.target.value })} /></label>
          {fields.map(([key, label, unit]) => <label key={key}>{label}（{unit}）<input type={key === 'swimPace100m' ? 'text' : 'number'} min="0.1" max={key === 'subjectiveEnergy' ? 10 : undefined} step="any" placeholder={key === 'swimPace100m' ? '例如 1分45秒' : '选填'} value={draft[key] ?? ''} onChange={e => setDraft({ ...draft, [key]: e.target.value })} /></label>)}
          <div><button className="btn btn-warning" type="submit">保存记录</button> <button className="btn btn-outline-light" type="button" onClick={() => setAdding(false)}>取消</button></div>
          {error && <p role="alert">{error}</p>}
        </form>}
        {latest ? <>
          <p>最近记录 · {latest.measuredAt?.replace('T', ' ') || '旧版数据（测量时间未知）'}</p>
          <div className="metrics-cards-grid">{fields.map(([key, label, unit]) => <div className="dash-metric-card" key={key}><span>{label}</span><strong className="card-val">{latest[key] || '—'} <small>{unit}</small></strong></div>)}</div>
          <label>趋势指标 <select value={metric} onChange={e => setMetric(e.target.value)}>{fields.filter(([key]) => key !== 'swimPace100m').map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
          {points.length >= 2 ? <figure className="fit-trend"><svg viewBox="0 0 800 200" role="img" aria-label="所选指标按测量时间的变化趋势">
            <path d="M40 15V170H770" fill="none" stroke="#64748b" />
            <polyline fill="none" stroke="#fbbf24" strokeWidth="3" points={points.map((e, i) => `${50 + i / (points.length - 1) * 700},${150 - (Number(e[metric]) - min) / (max - min || 1) * 120}`).join(' ')} />
            {points.map((e, i) => <circle key={e.id} cx={50 + i / (points.length - 1) * 700} cy={150 - (Number(e[metric]) - min) / (max - min || 1) * 120} r="4" fill="#fbbf24"><title>{e.measuredAt.replace('T', ' ')} · {e[metric]}</title></circle>)}
            <text x="40" y="195" fill="#cbd5e1">{points[0].measuredAt.slice(0,10)}</text><text x="770" y="195" textAnchor="end" fill="#cbd5e1">{points.at(-1).measuredAt.slice(0,10)}</text>
            <text x="4" y="30" fill="#cbd5e1">{max}</text><text x="4" y="150" fill="#cbd5e1">{min}</text>
          </svg><figcaption>按记录顺序展示，每个点代表一次测量。</figcaption></figure> : <p>添加至少两条带时间的该项记录后显示趋势。</p>}
          <div className="weekly-table-responsive"><table className="fit-custom-table"><caption>测量记录 · {entries.length} 条</caption><thead><tr><th>测量时间</th>{fields.map(([key,label,unit]) => <th key={key}>{label}（{unit}）</th>)}</tr></thead><tbody>{sorted.map(e => <tr key={e.id}><td>{e.measuredAt?.replace('T',' ') || '旧版记录'}</td>{fields.map(([key]) => <td key={key}>{e[key] || '—'}</td>)}</tr>)}</tbody></table></div>
        </> : <p>还没有测量记录。添加第一次测量，建立你的身体基线。</p>}
      </section>
      {/* 整合全景因果网络大图 */}
      <section className="dashboard-causal-network">
        <div className="sec-header-block">
          <h3>
            <FitnessIcon name="link" size={18} style={{ marginRight: 8, verticalAlign: '-3px' }} />
            全维整合因果动力学图 (System Causal Architecture)
          </h3>
          <p>从底层原料与作息，到表层动作负荷，最终收敛于心血管与生殖内分泌的峰值输出。</p>
        </div>

        <div className="causal-nodes-flow">
          <div className="c-node c-node-sleep">
            <span className="c-pill">原动力基石</span>
            <h4>睡眠 7–9 小时</h4>
            <p>Leproult 2011: 慢波深睡解除 HPG 轴抑制，日间游离睾酮脉冲维持；皮质醇下降，自主神经切换至副交感。</p>
          </div>

          <div className="c-arrow-divider">→</div>

          <div className="c-node c-node-nutrition">
            <span className="c-pill">合成原料</span>
            <h4>营养与热量守恒</h4>
            <p>Morton 2018: 蛋白 1.6–2.2g/kg，脂肪 0.6–0.8g/kg（胆固醇为雄激素前体），肌酸 3–5g 瘦体重 +1.37kg。</p>
          </div>

          <div className="c-arrow-divider">→</div>

          <div className="c-node c-node-workout">
            <span className="c-pill">动作负荷</span>
            <h4>力量与有氧双驱</h4>
            <p>推拉蹲铰链 + 囚徒六艺渐进超负荷；每周 150 分钟游泳有氧（Chen 2024: 效果量 SMD 0.81 超强改善）。</p>
          </div>

          <div className="c-arrow-divider">→</div>

          <div className="c-node c-node-vascular">
            <span className="c-pill">生理微循环</span>
            <h4>盆底高压与内皮 NO</h4>
            <p>Dorey 2005 / Myers 2025: PC 肌与球海绵体肌强化，海绵体静脉闭合压强倍增；内皮一氧化氮扩张微动脉。</p>
          </div>

          <div className="c-arrow-divider">→</div>

          <div className="c-node c-node-output">
            <span className="c-pill">最终输出</span>
            <h4>巅峰性能力与精力</h4>
            <p>IIEF-5 提升 +4.9 分，射精潜伏期翻倍，抗疲劳度极高，形成正向增强回路，反哺睡眠与心理效能。</p>
          </div>
        </div>
      </section>

      {/* 循证补剂金字塔卡片 */}
      <section className="dashboard-supplements-pyramid">
        <div className="sec-header-block">
          <h3>
            <FitnessIcon name="dna" size={18} style={{ marginRight: 8, verticalAlign: '-3px' }} />
            科学补剂证据金字塔与内皮血管机制
          </h3>
        </div>

        <div className="supplements-grid">
          <div className="supp-card rank-a">
            <span className="supp-rank-badge">唯一 A 级王者</span>
            <h4>一水肌酸 (Creatine Monohydrate)</h4>
            <p className="supp-evidence">2025 年最新 22 项 RCT 荟萃分析确认：每日 3–5g，瘦体重增加 +1.37kg，高强度磷酸原系统爆发力显著提升，安全且廉价。</p>
            <div className="supp-tip">用法：无需繁琐冲水期，每日随餐 3-5g 持续补充。</div>
          </div>

          <div className="supp-card rank-b">
            <span className="supp-rank-badge">确切生理辅助</span>
            <h4>L-瓜氨酸 / L-精氨酸 (一氧化氮前体)</h4>
            <p className="supp-evidence">结合 VORSE 成分分析：游离精氨酸口服易被肝脏精氨酸酶破坏；而【L-瓜氨酸 (6–8g)】绕过肝脏在肾脏高效转化为精氨酸，大幅扩张海绵体与外周血管内皮。</p>
            <div className="supp-tip">建议：优先选择游离瓜氨酸或瓜氨酸苹果酸盐。</div>
          </div>

          <div className="supp-card rank-b">
            <span className="supp-rank-badge">激素与神经调控</span>
            <h4>维生素 D3 + 适量咖啡因</h4>
            <p className="supp-evidence">维生素 D3 调节睾酮受体与免疫；咖啡因（3mg/kg）在训练前提高中枢神经募集效率、降低主观疲劳度（RPE）。</p>
            <div className="supp-tip">建议：早晨随脂溶性食物服用 D3 2000-4000 IU。</div>
          </div>
        </div>
      </section>
    </div>
  );
}
