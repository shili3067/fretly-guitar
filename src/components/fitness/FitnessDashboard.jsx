import React, { useMemo, useState } from 'react';
import { FitnessIcon } from './FitnessIcons.jsx';

const fields = [
  ['height', '身高', 'cm'],
  ['weight', '体重', 'kg'],
  ['waist', '腰围', 'cm'],
  ['hip', '臀围', 'cm'],
  ['neck', '颈围', 'cm'],
  ['restingHeartRate', '静息心率', 'bpm'],
  ['hrv', 'HRV', 'ms'],
  ['bench1rm', '卧推 1RM', 'kg'],
  ['squat1rm', '深蹲 1RM', 'kg'],
  ['deadlift1rm', '硬拉 1RM', 'kg'],
  ['subjectiveEnergy', '主观精力', '/10'],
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
  } catch {
    return [];
  }
}

/**
 * 美国海军男性体脂率公式（腰围/颈围/身高，单位 cm）
 */
function estimateBodyFat(heightCm, waistCm, neckCm) {
  const h = Number(heightCm);
  const w = Number(waistCm);
  const n = Number(neckCm);
  if (!(h > 100 && w > n && n > 20)) return null;
  const bf = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
  if (!Number.isFinite(bf) || bf < 3 || bf > 60) return null;
  return Math.round(bf * 10) / 10;
}

function strengthTier(ratio, benchmarks) {
  if (!ratio) return { label: '待录入', color: '#94A3B8' };
  if (ratio >= benchmarks[2]) return { label: '资深高阶', color: '#F59E0B' };
  if (ratio >= benchmarks[1]) return { label: '中级进阶', color: '#22C55E' };
  if (ratio >= benchmarks[0]) return { label: '入门扎实', color: '#38BDF8' };
  return { label: '新手起步', color: '#A78BFA' };
}

export function FitnessDashboard({ onRecordSaved }) {
  const [entries, setEntries] = useState(loadHistory);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState('');
  const [metric, setMetric] = useState('weight');

  // 1RM 快捷换算器（Epley 公式：W × (1 + R/30)）
  const [calcWeight, setCalcWeight] = useState('60');
  const [calcReps, setCalcReps] = useState('8');

  const sorted = useMemo(
    () => [...entries].reverse().sort((a, b) => (b.measuredAt || '').localeCompare(a.measuredAt || '')),
    [entries],
  );
  const latest = sorted[0];
  const previous = sorted[1];

  const points = useMemo(
    () => [...sorted].reverse().filter(e => e.measuredAt && e[metric] !== '' && e[metric] != null && Number.isFinite(Number(e[metric]))),
    [sorted, metric],
  );
  const values = points.map(e => Number(e[metric]));
  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 100;

  // 自动衍生体成分与体能指数
  const derived = useMemo(() => {
    if (!latest) return null;
    const h = Number(latest.height);
    const w = Number(latest.weight);
    const waist = Number(latest.waist);
    const hip = Number(latest.hip);
    const neck = Number(latest.neck);

    const bmi = h > 100 && w > 20 ? Math.round((w / ((h / 100) ** 2)) * 10) / 10 : null;
    const whr = waist > 30 && hip > 40 ? Math.round((waist / hip) * 100) / 100 : null;
    const whtr = waist > 30 && h > 100 ? Math.round((waist / h) * 100) / 100 : null;
    const bodyFat = estimateBodyFat(h, waist, neck);
    const lbm = bodyFat !== null && w > 20 ? Math.round(w * (1 - bodyFat / 100) * 10) / 10 : null;
    const ffmi = lbm !== null && h > 100 ? Math.round((lbm / ((h / 100) ** 2)) * 10) / 10 : null;

    const benchRatio = w > 20 && Number(latest.bench1rm) > 0 ? Math.round((Number(latest.bench1rm) / w) * 100) / 100 : null;
    const squatRatio = w > 20 && Number(latest.squat1rm) > 0 ? Math.round((Number(latest.squat1rm) / w) * 100) / 100 : null;
    const deadRatio = w > 20 && Number(latest.deadlift1rm) > 0 ? Math.round((Number(latest.deadlift1rm) / w) * 100) / 100 : null;

    return { bmi, whr, whtr, bodyFat, lbm, ffmi, benchRatio, squatRatio, deadRatio };
  }, [latest]);

  const epley1RM = useMemo(() => {
    const w = Number(calcWeight);
    const r = Number(calcReps);
    if (!(w > 0 && r >= 1 && r <= 30)) return 0;
    return r === 1 ? w : Math.round(w * (1 + r / 30) * 10) / 10;
  }, [calcWeight, calcReps]);

  function save(event) {
    event.preventDefault();
    if (!fields.some(([key]) => String(draft[key] ?? '').trim())) {
      setError('请至少填写一项体测数据。');
      return;
    }
    const entry = { ...draft, id: crypto.randomUUID() };
    try {
      const current = loadHistory();
      const next = [...current, entry];
      localStorage.setItem(historyKey, JSON.stringify(next));
      setEntries(next);
      setAdding(false);
      setError('');
      onRecordSaved?.(next.length);
    } catch {
      setError('保存失败，请检查存储空间后重试。');
    }
  }

  function removeEntry(id) {
    const next = entries.filter(e => e.id !== id);
    try {
      localStorage.setItem(historyKey, JSON.stringify(next));
      setEntries(next);
    } catch {
      // ignore
    }
  }

  function openNewForm() {
    setDraft({
      measuredAt: localDateTime(),
      height: latest?.height || '175',
      weight: latest?.weight || '',
      waist: latest?.waist || '',
      hip: latest?.hip || '',
      neck: latest?.neck || '',
    });
    setError('');
    setAdding(true);
  }

  const deltaFor = key => {
    if (!latest || !previous) return null;
    const a = Number(latest[key]);
    const b = Number(previous[key]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || latest[key] === '' || previous[key] === '') return null;
    const diff = Math.round((a - b) * 10) / 10;
    if (diff === 0) return '持平';
    return diff > 0 ? `+${diff}` : `${diff}`;
  };

  const activeFieldMeta = fields.find(f => f[0] === metric) || fields[1];

  return (
    <div className="fit-dashboard-stage dash-pro-wrap">
      {/* 顶部控制与体成分衍生洞察 */}
      <section className="dash-pro-card">
        <div className="dash-pro-head">
          <div>
            <span className="bio-kicker">BIOMETRIC BASELINE · 身体客观基线实验室</span>
            <h2>体测档案、体脂估算与三大项力量比</h2>
            <p>支持自动算 BMI、腰臀比、美国海军体脂率、瘦体重 (LBM)、FFMI 及每次变化趋势。</p>
          </div>
          <div className="dash-head-btns">
            <button type="button" className="ch1-nav-btn is-primary" onClick={openNewForm}>
              ＋ 记录今日体测
            </button>
          </div>
        </div>

        {adding && (
          <form className="dash-form-grid" onSubmit={save}>
            <label className="dash-field">
              <span>测量时间</span>
              <input
                type="datetime-local"
                required
                value={draft.measuredAt || ''}
                onChange={e => setDraft({ ...draft, measuredAt: e.target.value })}
              />
            </label>
            {fields.map(([key, label, unit]) => (
              <label key={key} className="dash-field">
                <span>{label}（{unit}）</span>
                <input
                  type="number"
                  min="0.1"
                  max={key === 'subjectiveEnergy' ? 10 : undefined}
                  step="any"
                  placeholder="选填"
                  value={draft[key] ?? ''}
                  onChange={e => setDraft({ ...draft, [key]: e.target.value })}
                />
              </label>
            ))}
            <div className="dash-form-actions">
              <button className="ch1-nav-btn is-primary" type="submit">保存本次体测</button>
              <button className="ch1-nav-btn" type="button" onClick={() => setAdding(false)}>取消</button>
            </div>
            {error && <p className="dash-form-err" role="alert">{error}</p>}
          </form>
        )}

        {latest ? (
          <>
            {/* 衍生体成分与代谢指标条 */}
            {derived && (
              <div className="dash-derived-grid">
                <div className="dash-derived-box">
                  <span>BMI / 体型指数</span>
                  <strong>{derived.bmi ?? '—'}</strong>
                  <small>{derived.bmi ? (derived.bmi < 18.5 ? '偏轻' : derived.bmi < 24.9 ? '标准范围' : '偏重（结合体脂看）') : '需填身高+体重'}</small>
                </div>
                <div className="dash-derived-box">
                  <span>估算体脂率（海军公式）</span>
                  <strong>{derived.bodyFat !== null ? `${derived.bodyFat}%` : '—'}</strong>
                  <small>{derived.lbm ? `瘦体重 ${derived.lbm} kg · FFMI ${derived.ffmi}` : '需填身高+腰围+颈围'}</small>
                </div>
                <div className="dash-derived-box">
                  <span>腰臀比 WHR / 腰高比</span>
                  <strong>{derived.whr ?? '—'} {derived.whtr ? `/ ${derived.whtr}` : ''}</strong>
                  <small>{derived.whtr ? (derived.whtr < 0.5 ? '腰高比 < 0.50（代谢极佳）' : '建议控制腰围 < 身高一半') : '需填腰围+臀围'}</small>
                </div>
                <div className="dash-derived-box">
                  <span>三大项相对体重比</span>
                  <strong>
                    {derived.benchRatio || derived.squatRatio || derived.deadRatio
                      ? `推 ${derived.benchRatio ?? '-'} / 蹲 ${derived.squatRatio ?? '-'} / 拉 ${derived.deadRatio ?? '-'}`
                      : '—'}
                  </strong>
                  <small>
                    卧推：{strengthTier(derived.benchRatio, [0.75, 1.0, 1.25]).label} · 深蹲：{strengthTier(derived.squatRatio, [1.0, 1.5, 2.0]).label}
                  </small>
                </div>
              </div>
            )}

            {/* 全部原始指标卡片（含较上次变化） */}
            <div className="dash-metrics-grid">
              {fields.map(([key, label, unit]) => {
                const delta = deltaFor(key);
                return (
                  <div className="dash-kpi-card" key={key}>
                    <div className="dash-kpi-top">
                      <span>{label}</span>
                      {delta && <em className="dash-delta">{delta}</em>}
                    </div>
                    <strong>
                      {latest[key] || '—'} <small>{unit}</small>
                    </strong>
                  </div>
                );
              })}
            </div>

            {/* 高颜值渐变面积趋势图 */}
            <div className="dash-trend-box">
              <div className="dash-trend-head">
                <div>
                  <strong>{activeFieldMeta[1]}变化趋势（{activeFieldMeta[2]}）</strong>
                  <span>最近记录：{latest.measuredAt?.replace('T', ' ') || '旧版记录'}</span>
                </div>
                <select value={metric} onChange={e => setMetric(e.target.value)} aria-label="选择趋势指标">
                  {fields.map(([key, label]) => (
                    <option value={key} key={key}>{label}</option>
                  ))}
                </select>
              </div>

              {points.length >= 2 ? (
                <svg viewBox="0 0 820 210" className="dash-trend-svg" role="img" aria-label="体测变化趋势图">
                  <defs>
                    <linearGradient id="dashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F05252" stopOpacity="0.38" />
                      <stop offset="100%" stopColor="#F05252" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* 参考虚线 */}
                  {[30, 85, 140, 170].map(y => (
                    <line key={y} x1="52" y1={y} x2="788" y2={y} stroke="rgba(255,255,255,0.07)" strokeDasharray="4 5" />
                  ))}
                  {(() => {
                    const coords = points.map((e, i) => {
                      const x = 60 + (i / (points.length - 1)) * 710;
                      const y = 158 - ((Number(e[metric]) - minVal) / (maxVal - minVal || 1)) * 124;
                      return { x, y, e };
                    });
                    const linePts = coords.map(c => `${c.x},${c.y}`).join(' ');
                    const areaPts = `60,170 ${linePts} ${coords.at(-1).x},170`;
                    return (
                      <>
                        <polygon points={areaPts} fill="url(#dashAreaGrad)" />
                        <polyline fill="none" stroke="#F05252" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={linePts} />
                        {coords.map(({ x, y, e }) => (
                          <g key={e.id}>
                            <circle cx={x} cy={y} r="5.5" fill="#F59E0B" stroke="#0F1114" strokeWidth="2">
                              <title>{`${e.measuredAt.replace('T', ' ')} · ${e[metric]} ${activeFieldMeta[2]}`}</title>
                            </circle>
                          </g>
                        ))}
                      </>
                    );
                  })()}
                  <text x="10" y="36" fill="#9CA3AF" fontSize="11">{maxVal}</text>
                  <text x="10" y="162" fill="#9CA3AF" fontSize="11">{minVal}</text>
                  <text x="60" y="196" fill="#9CA3AF" fontSize="11">{points[0].measuredAt.slice(0, 10)}</text>
                  <text x="770" y="196" textAnchor="end" fill="#9CA3AF" fontSize="11">{points.at(-1).measuredAt.slice(0, 10)}</text>
                </svg>
              ) : (
                <p className="dash-empty-tip">再添加一条含日期的「{activeFieldMeta[1]}」记录，即可自动绘制变化曲线。</p>
              )}
            </div>

            {/* 历史记录表（支持单条删除） */}
            <div className="ch2-table-wrap">
              <table className="ch2-breakdown-table">
                <thead>
                  <tr>
                    <th>测量时间</th>
                    {fields.map(([key, label, unit]) => (
                      <th key={key}>{label} ({unit})</th>
                    ))}
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map(e => (
                    <tr key={e.id}>
                      <td>{e.measuredAt?.replace('T', ' ') || '旧版记录'}</td>
                      {fields.map(([key]) => (
                        <td key={key}>{e[key] || '—'}</td>
                      ))}
                      <td>
                        <button type="button" className="dash-del-btn" onClick={() => removeEntry(e.id)}>
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="dash-empty-state">
            <p>还没有体测记录。点击右上角 <strong>「＋ 记录今日体测」</strong>，立即建立你的体脂、腰臀比与三大项力量基线。</p>
          </div>
        )}
      </section>

      {/* 1RM 力量估算工具 + 因果与补剂卡片 */}
      <div className="bio-grid2">
        <section className="dash-pro-card">
          <span className="bio-kicker">EPLEY 1RM CALCULATOR · 极限力量推算器</span>
          <h3>用日常做组重量推算你的安全 1RM</h3>
          <p className="dash-sub">不用冒险试举最大重量，输入常规组重量与力竭次数即可换算理论 1RM 与训练百分比。</p>
          <div className="dash-calc-row">
            <label className="dash-field">
              <span>做组重量 (kg)</span>
              <input type="number" min="1" step="0.5" value={calcWeight} onChange={e => setCalcWeight(e.target.value)} />
            </label>
            <label className="dash-field">
              <span>完成次数 (1–30)</span>
              <input type="number" min="1" max="30" value={calcReps} onChange={e => setCalcReps(e.target.value)} />
            </label>
            <div className="dash-calc-result">
              <span>估算 1RM</span>
              <strong>{epley1RM} kg</strong>
              <small>80% 增肌/力量区：{Math.round(epley1RM * 0.8 * 2) / 2} kg</small>
            </div>
          </div>
        </section>

        <section className="dash-pro-card">
          <span className="bio-kicker">EVIDENCE PYRAMID · 循证恢复与补剂</span>
          <h3>真正被大量 RCT 证实有用的三样东西</h3>
          <div className="dash-supp-list">
            <div><strong>1. 睡眠 7–9 小时：</strong>深睡维持日间游离睾酮脉冲并压低皮质醇，比任何补剂都管用。</div>
            <div><strong>2. 一水肌酸 3–5 g/天：</strong>无需冲水期，安全廉价，平均提升瘦体重与磷酸原爆发力。</div>
            <div><strong>3. 蛋白 1.6–2.2 g/kg + 维 D3：</strong>给肌肉合成足量砖块，补足日晒不足引起的 D3 缺口。</div>
          </div>
        </section>
      </div>
    </div>
  );
}
