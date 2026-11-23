import { useEffect, useRef, useState, useId } from 'react';
import {
  RAW_INGREDIENTS,
  ICONIC_PERFUMES,
  CREATIVE_BRIEFS,
  ACHIEVEMENTS,
  getPerfumerRank,
  matchFormula,
  analyzeScentProfile,
  generatePoeticReview,
} from '../../perfumery/perfumery-data.js';
import {
  LiquidBeaker,
  GoldenPyramid,
  AromaRadar,
  EvaporationTimeline,
  BlotterModal,
} from './PerfumeryVisuals.jsx';
import { PerfumeryCourse } from './PerfumeryCourse.jsx';
import { PERFUMERY_LESSONS } from '../../perfumery/perfumery-courses.js';
import { DesktopPageLayout } from '../shell/DesktopPageLayout.jsx';
import { PerfumeIcon } from './PerfumeryIcons.jsx';
import './perfumery.css';

const ingredientsMap = new Map(RAW_INGREDIENTS.map(item => [item.id, item]));
const clampDrops = value => Math.max(0, Math.min(200, Math.round(value) || 0));

export function PerfumeryStudio({ recipes = [], onSaveRecipes, onLogTime, records = [], recordEntries = [] }) {
  const saveDialog = useRef(null);
  const searchInputId = useId();

  // 导航视图：blend | lessons | briefs | reference | recipes | achievements
  const [view, setView] = useState('blend');

  // 当前工坊配方与操作
  const [formula, setFormula] = useState(() => ({ ...ICONIC_PERFUMES[0].formula }));
  const [formulaName, setFormulaName] = useState('罗意威事后清晨 · 练习公式');
  const [isStirring, setIsStirring] = useState(false);
  const [isBlotterOpen, setIsBlotterOpen] = useState(false);
  const [timeHour, setTimeHour] = useState(2);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  // 原料架筛选
  const [tierFilter, setTierFilter] = useState('all');
  const [familyFilter, setFamilyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [completedLessonIds, setCompletedLessonIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('perfumery_lessons_completed'));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const completedLessons = useRef(completedLessonIds);
  const [selectedPerfume, setSelectedPerfume] = useState(ICONIC_PERFUMES[0]);
  const [selectedBrief, setSelectedBrief] = useState(CREATIVE_BRIEFS[0]);

  // 调香师成长与正反馈体系
  const [exp, setExp] = useState(() => {
    try {
      const stored = localStorage.getItem('perfumery_exp');
      return stored ? Number(stored) : 120;
    } catch {
      return 120;
    }
  });

  const [unlockedAchievements, setUnlockedAchievements] = useState(() => {
    try {
      const stored = localStorage.getItem('perfumery_achievements');
      return stored ? JSON.parse(stored) : ['ach_first_blend'];
    } catch {
      return ['ach_first_blend'];
    }
  });

  // 保存新配方表单输入
  const [newRecipeName, setNewRecipeName] = useState('');
  const [newRecipeNote, setNewRecipeNote] = useState('');

  // 状态提示淡出
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 4000);
    return () => clearTimeout(timer);
  }, [status]);

  // 试香纸弹窗开启时，优先支持 Esc 关闭试香纸，避免直接退出页面
  useEffect(() => {
    if (!isBlotterOpen) return;
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsBlotterOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isBlotterOpen]);

  // 实时分析当前气味
  const profile = analyzeScentProfile(formula);
  const totalDrops = profile.totalDrops ?? 0;
  const matches = matchFormula(formula);
  const topMatch = matches[0] || null;
  const rankInfo = getPerfumerRank(exp);
  const poeticReview = generatePoeticReview(formula, profile, topMatch);

  // 获得经验与解锁成就辅助函数
  function gainExp(amount, reason = '') {
    setExp(prev => {
      const nextExp = prev + amount;
      try {
        localStorage.setItem('perfumery_exp', String(nextExp));
      } catch {
        // ignore
      }
      return nextExp;
    });
    if (reason) {
      setStatus(`嗅觉造诣提升！+${amount} EXP （${reason}）`);
    }
  }

  function unlockAchievement(achId) {
    if (unlockedAchievements.includes(achId)) return;
    const ach = ACHIEVEMENTS.find(a => a.id === achId);
    if (!ach) return;
    const updated = [...unlockedAchievements, achId];
    setUnlockedAchievements(updated);
    try {
      localStorage.setItem('perfumery_achievements', JSON.stringify(updated));
    } catch {
      // ignore
    }
    gainExp(ach.exp, `解锁成就：${ach.name}`);
  }

  // 调香滴数修改
  function changeDrops(id, change) {
    setFormula(current => {
      const currentVal = current[id] ?? 0;
      const nextVal = clampDrops(change(currentVal));
      const nextFormula = { ...current };
      if (nextVal > 0) {
        nextFormula[id] = nextVal;
      } else {
        delete nextFormula[id];
      }

      // 检测分子成就
      if (id === 'ambroxan' || id === 'white_musk') {
        unlockAchievement('ach_molecule_alchemist');
      }

      return nextFormula;
    });
  }

  // 搅拌操作
  function handleStir() {
    if (totalDrops === 0 || isStirring) return;
    setIsStirring(true);
    setStatus('正在用玻璃棒充分均质调和香精单体...');
    setTimeout(() => {
      setIsStirring(false);
      setStatus(`调和完成！当前主调为【${profile.primaryFamName}】，香气已充分融合。`);
      gainExp(10, '均质调和');
    }, 1200);
  }

  // 按压喷雾生成试香纸
  function handleSpray() {
    if (totalDrops === 0) {
      setStatus('烧杯尚空，请先添加至少 1 滴香精原料再试香。');
      return;
    }
    setIsBlotterOpen(true);
    unlockAchievement('ach_spray_ritual');
    if (topMatch && topMatch.score >= 85) {
      unlockAchievement('ach_clone_master');
    }
  }

  // 载入配方
  function handleLoadFormula(targetFormula, name) {
    setFormula({ ...targetFormula });
    setFormulaName(name);
    setView('blend');
    setStatus(`已载入「${name}」至调香台`);
  }

  // 保存配方
  async function handleSaveRecipe(e) {
    e.preventDefault();
    if (saving || !totalDrops) return;
    const name = newRecipeName.trim() || `私人定制香 ${recipes.length + 1}号`;
    const newRecipe = {
      id: crypto.randomUUID(),
      name,
      note: newRecipeNote.trim(),
      formula: { ...formula },
      createdAt: Date.now(),
      dominantFamily: profile.primaryFamily,
      totalDrops,
    };

    setSaving(true);
    try {
      await onSaveRecipes([newRecipe, ...recipes]);
      setNewRecipeName('');
      setNewRecipeNote('');
      saveDialog.current?.close();
      setStatus(`成功保存配方「${name}」至私人配方库！`);
      onLogTime?.(15, `保存调香配方「${name}」`);
      unlockAchievement('ach_first_blend');
      gainExp(40, `保存配方「${name}」`);
    } catch (err) {
      saveDialog.current?.close();
      setStatus(`保存失败: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  // 删除配方
  async function handleDeleteRecipe(recipe) {
    if (saving) return;
    setSaving(true);
    try {
      await onSaveRecipes(recipes.filter(r => r.id !== recipe.id));
      setStatus(`已移除配方「${recipe.name}」`);
    } catch (err) {
      setStatus(`删除失败: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  function completeLesson(lesson, minutes, note) {
    if (completedLessons.current.includes(lesson.id)) return;
    const next = [...completedLessons.current, lesson.id];
    localStorage.setItem('perfumery_lessons_completed', JSON.stringify(next));
    completedLessons.current = next;
    setCompletedLessonIds(next);
    gainExp(50, `完成课程「${lesson.title}」`);
    if (minutes > 0) onLogTime?.(minutes, `研习香氛课程「${lesson.title}」`, note);
    if (PERFUMERY_LESSONS.every(item => next.includes(item.id))) unlockAchievement('ach_quiz_master');
  }

  // 筛选原料
  const filteredIngredients = RAW_INGREDIENTS.filter(item => {
    if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
    if (familyFilter !== 'all' && item.family !== familyFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DesktopPageLayout
      title="香味实验室"
      className="ps-atelier-page"
      centerContent={
        <nav className="th-module-nav" aria-label="香味实验室模块">
          {[
            { id: 'blend', label: '调香', icon: 'flask' },
            { id: 'lessons', label: '课程', icon: 'graduation' },
            { id: 'briefs', label: '挑战', icon: 'target' },
            { id: 'reference', label: '名香', icon: 'search' },
            { id: 'recipes', label: '配方', icon: 'book' },
            { id: 'achievements', label: '成就', icon: 'award' },
          ].map(item => (
            <button key={item.id} type="button" aria-current={view === item.id ? 'true' : undefined}
              onClick={() => { setView(item.id); setStatus(''); }}>
              <PerfumeIcon name={item.icon} size={15} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      }
    >
      <div className="ps-container">
        {/* 实时状态提示 Toast */}
        {status && (
          <div className="ps-toast-banner" role="status">
            <span>{status}</span>
          </div>
        )}

      {/* 视图分发 */}
      <section key={view} className="ps-main-body" aria-label="当前调香模块" tabIndex={0}>
        {/* 1. 调香工坊台 (The Blend Atelier) */}
        {view === 'blend' && (
          <div className="ps-atelier-workbench">
            {/* 左侧：烧杯与嗅觉分析仪 */}
            <section className="ps-section-beaker-cockpit">
              <div className="ps-cockpit-header">
                <div className="cockpit-title-group">
                  <h2 className="cockpit-title">{formulaName}</h2>
                  <span className="cockpit-drops-badge">总计 {totalDrops} 滴单体</span>
                </div>
                <div className="cockpit-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => { setFormula({}); setFormulaName('全新配方'); setStatus('调香烧杯已清空'); }}
                    disabled={totalDrops === 0}
                  >
                    清空烧杯
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-warning"
                    onClick={() => saveDialog.current?.showModal()}
                    disabled={totalDrops === 0}
                  >
                    <PerfumeIcon name="save" size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                    保存为我的配方
                  </button>
                </div>
              </div>

              {/* 核心双重容器：刻度烧杯 + 金字塔挥发分析 */}
              <div className="ps-vessel-stage">
                <LiquidBeaker
                  formula={formula}
                  totalDrops={totalDrops}
                  isStirring={isStirring}
                  onStir={handleStir}
                />

                <div className="ps-stage-analytics">
                  <div className="ps-glass-card">
                    <div className="card-top-bar">
                      <span className="card-label">前中后调黄金法则 (25:40:35)</span>
                      <span className="card-current-fam">主调: {profile.primaryFamName}</span>
                    </div>
                    <GoldenPyramid pyramidStatus={profile.pyramidStatus} />
                  </div>

                  <div className="ps-glass-card ps-spray-hero-card">
                    <div className="spray-desc-col">
                      <h4 className="spray-title">
                        <PerfumeIcon name="spray" size={16} style={{ marginRight: 6, verticalAlign: '-3px' }} />
                        试香纸雾化仪式
                      </h4>
                      <p className="spray-sub">按压金色喷雾泵，使香精微粒在空气中挥发，生成高定沙龙试香纸与文学级香评诗卡。</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary ps-atomizer-btn"
                      onClick={handleSpray}
                      disabled={totalDrops === 0}
                    >
                      <span>按压喷雾 · 试香纸</span>
                      <small>生成试香纸香评</small>
                    </button>
                  </div>
                </div>
              </div>

              {/* 7 维嗅觉雷达与名香比对 */}
              <div className="ps-radar-comparison-grid">
                <div className="ps-glass-card radar-box">
                  <div className="card-top-bar">
                    <span className="card-label">7 维高维嗅觉空间投影</span>
                    {topMatch && <span className="card-match-pill">与《{topMatch.perfume.name}》相似度 {topMatch.score}%</span>}
                  </div>
                  <AromaRadar
                    userVector={profile.vector}
                    targetVector={topMatch?.perfume.radar}
                    targetName={topMatch?.perfume.name}
                    size={270}
                  />
                </div>

                <div className="ps-glass-card match-advisor-box">
                  <span className="card-label">大师级名香智能反编译建议</span>
                  {topMatch ? (
                    <div className="advisor-content">
                      <div className="advisor-top-row">
                        <span className="best-name">{topMatch.perfume.name}</span>
                        <span className="best-score">{topMatch.score}% 相似</span>
                      </div>
                      <p className="advisor-vibe">{topMatch.perfume.vibe}</p>
                      <div className="advisor-tips-list">
                        <span className="tips-heading">调校指南：</span>
                        {topMatch.tips.length ? (
                          topMatch.tips.map((t, idx) => <span key={idx} className="tip-pill">{t}</span>)
                        ) : (
                          <span className="tip-pill success">配方架构与大师级原作高度契合！</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="ps-muted">向烧杯添加原料后，系统将实时比对世界名香数据库。</p>
                  )}
                </div>
              </div>

              {/* 空气挥发推演轴 */}
              <div className="ps-glass-card">
                <EvaporationTimeline
                  timeHour={timeHour}
                  setTimeHour={setTimeHour}
                  activeNotes={profile.activeNotesAtHour(timeHour)}
                />
              </div>
            </section>

            {/* 右侧：阶梯原料药剂架 (The Perfumer's Organ) */}
            <aside className="ps-section-organ">
              <div className="ps-organ-header">
                <div className="organ-title-row">
                  <h3 className="organ-title">调香师原料架 (Organ)</h3>
                  <span className="organ-count">{filteredIngredients.length} 种可用单体</span>
                </div>

                {/* 搜索与过滤 */}
                <div className="ps-organ-filters">
                  <label htmlFor={searchInputId} className="visually-hidden">搜索原料名称、英文或香气特征</label>
                  <input
                    id={searchInputId}
                    type="search"
                    className="form-control form-control-sm ps-search-input"
                    placeholder="搜索原料名称、英文或香气特征..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />

                  <div className="ps-filter-pills">
                    <span className="filter-group-label">挥发阶梯:</span>
                    {[
                      ['all', '全部'],
                      ['top', '前调 (Top)'],
                      ['heart', '中调 (Heart)'],
                      ['base', '后调 (Base)'],
                    ].map(([tierId, label]) => (
                      <button
                        key={tierId}
                        type="button"
                        className={`filter-pill ${tierFilter === tierId ? 'active' : ''}`}
                        onClick={() => setTierFilter(tierId)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="ps-filter-pills">
                    <span className="filter-group-label">香调家族:</span>
                    {[
                      ['all', '全家族'],
                      ['citrus', '柑橘'],
                      ['floral', '花香'],
                      ['woody', '木质'],
                      ['oriental', '东方'],
                      ['spicy', '辛香'],
                      ['aquatic_green', '绿意水生'],
                      ['musk', '麝香'],
                    ].map(([famId, label]) => (
                      <button
                        key={famId}
                        type="button"
                        className={`filter-pill ${familyFilter === famId ? 'active' : ''}`}
                        onClick={() => setFamilyFilter(famId)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 原料药剂瓶卡片网格 */}
              <div className="ps-ingredient-grid">
                {filteredIngredients.map(ing => {
                  const currentDrops = formula[ing.id] ?? 0;
                  const pct = totalDrops > 0 ? Math.round((currentDrops / totalDrops) * 100) : 0;

                  return (
                    <div
                      key={ing.id}
                      className={`ps-ing-card ${currentDrops > 0 ? 'selected' : ''}`}
                      style={{ borderLeftColor: ing.liquidColor }}
                    >
                      <div className="ing-header">
                        <div className="ing-title-group">
                          <span className="ing-code-badge">{ing.code}</span>
                          <span className="ing-cn-name">{ing.name}</span>
                        </div>
                        <span className="ing-en-name">{ing.en}</span>
                      </div>

                      <div className="ing-meta-row">
                        <span className="ing-volatility">挥发: {ing.volatility}</span>
                        <span className="ing-tenacity">持香: {ing.tenacity}</span>
                      </div>

                      <p className="ing-desc">{ing.desc}</p>
                      <span className="ing-scent-tag">气味：{ing.scent}</span>

                      {/* 滴数控制 */}
                      <div className="ing-controls-row">
                        <div className="ing-status-readout">
                          <span className="drops-val">{currentDrops} 滴</span>
                          {currentDrops > 0 && <span className="drops-pct">({pct}%)</span>}
                        </div>

                        <div className="ing-btn-group">
                          <button
                            type="button"
                            className="btn btn-xs btn-outline-light"
                            onClick={() => changeDrops(ing.id, d => d - 1)}
                            disabled={currentDrops === 0}
                            title="减少 1 滴"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-outline-warning"
                            onClick={() => changeDrops(ing.id, d => d + 1)}
                            title="注入 1 滴"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-warning"
                            onClick={() => changeDrops(ing.id, d => d + 5)}
                            title="注入 5 滴"
                          >
                            +5
                          </button>
                          {currentDrops > 0 && (
                            <button
                              type="button"
                              className="btn btn-xs btn-outline-danger"
                              onClick={() => changeDrops(ing.id, () => 0)}
                              title="归零"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        )}

        {view === 'lessons' && (
          <PerfumeryCourse completed={completedLessonIds} onComplete={completeLesson} onLoadFormula={handleLoadFormula} />
        )}

        {/* 4. 创作命题挑战 (Creative Briefs) */}
        {view === 'briefs' && (
          <div className="ps-briefs-view">
            <div className="briefs-header-hero">
              <h2>沙龙意境 · 创作命题挑战</h2>
              <p>调香大师的终极考题：不再堆砌原料，而是用严谨的数学配比还原特定的文学意境与记忆通感。</p>
            </div>

            <div className="briefs-grid">
              {CREATIVE_BRIEFS.map(brief => {
                const isPassed = brief.checkPass(formula, profile);
                const isSelected = selectedBrief.id === brief.id;

                return (
                  <div
                    key={brief.id}
                    className={`brief-card ${isSelected ? 'selected' : ''} ${isPassed ? 'passed' : ''}`}
                    onClick={() => setSelectedBrief(brief)}
                  >
                    <div className="brief-card-header">
                      <span className="brief-difficulty">{brief.difficulty}</span>
                      <span className="brief-badge">{brief.badge}</span>
                    </div>

                    <h3 className="brief-title">{brief.title}</h3>
                    <span className="brief-en">{brief.en}</span>
                    <blockquote className="brief-vibe">{brief.vibe}</blockquote>

                    <div className="brief-criteria-box">
                      <span className="criteria-label">达成判定指标：</span>
                      <ul>
                        {brief.targetTraits.map((t, idx) => (
                          <li key={idx}>
                            <PerfumeIcon name="check" size={11} style={{ marginRight: 5, verticalAlign: '-1px' }} />
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="brief-footer-actions">
                      <div className="brief-reward-tag">奖励: +{brief.rewardExp} EXP</div>
                      <div className="brief-btn-row">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning"
                          onClick={e => {
                            e.stopPropagation();
                            handleLoadFormula(brief.defaultTemplate, brief.title);
                          }}
                        >
                          载入初始灵感
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${isPassed ? 'btn-success' : 'btn-outline-light'}`}
                          onClick={e => {
                            e.stopPropagation();
                            if (isPassed) {
                              unlockAchievement('ach_creative_challenge');
                              gainExp(brief.rewardExp, `挑战命题「${brief.title}」成功`);
                              setStatus(`恭喜！您当前的配方已完全达成「${brief.title}」的苛刻意境指标！`);
                            } else {
                              setStatus('当前烧杯配方尚未达成该命题的全部指标，请前往调香台微调！');
                              setView('blend');
                            }
                          }}
                        >
                          {isPassed ? (
                            <>
                              <PerfumeIcon name="award" size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
                              判定已达成！
                            </>
                          ) : '验证当前配方'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. 名香反编译 (Reverse Engineering) */}
        {view === 'reference' && (
          <div className="ps-reference-view">
            <aside className="ps-reference-nav">
              <div className="reference-nav-header">
                <h3>世界级名香数据库</h3>
                <span>反编译解析与骨架重构</span>
              </div>
              <div className="perfume-list">
                {ICONIC_PERFUMES.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    className={`perfume-item ${selectedPerfume.id === p.id ? 'active' : ''}`}
                    onClick={() => setSelectedPerfume(p)}
                  >
                    <span className="perfume-item-name">{p.name}</span>
                    <div className="perfume-item-meta">
                      <span>{p.house}</span>
                      <span>·</span>
                      <span>{p.year}</span>
                    </div>
                  </button>
                ))}
              </div>
            </aside>

            <article className="ps-reference-detail">
              <div className="reference-detail-hero">
                <div className="perfume-meta-badges">
                  <span className="house-badge">{selectedPerfume.house}</span>
                  <span className="year-badge">{selectedPerfume.year} 年</span>
                  <span className="perfumer-badge">调香师: {selectedPerfume.perfumer}</span>
                </div>
                <h2 className="perfume-detail-name">{selectedPerfume.name}</h2>
                <span className="perfume-en-name">{selectedPerfume.en} · {selectedPerfume.family}</span>
                <div className="perfume-tags-row">
                  {selectedPerfume.tags.map(t => <span key={t} className="ptag">#{t}</span>)}
                </div>
              </div>

              <blockquote className="perfume-vibe-quote">
                {selectedPerfume.vibe}
              </blockquote>

              <div className="perfume-secret-box">
                <span className="secret-badge">
                  <PerfumeIcon name="search" size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                  为什么能成为旷世杰作？调香反编译秘诀
                </span>
                <p className="secret-text">{selectedPerfume.secret}</p>
              </div>

              {/* 三层金字塔原料档案 */}
              <div className="perfume-pyramid-inspect">
                <h4>
                  <PerfumeIcon name="temple" size={16} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                  官方金字塔嗅觉香调表
                </h4>
                <div className="pyramid-inspect-grid">
                  <div className="p-box">
                    <span className="p-label">前调 TOP:</span>
                    <span className="p-val">{selectedPerfume.pyramid.top.join(' · ')}</span>
                  </div>
                  <div className="p-box">
                    <span className="p-label">中调 HEART:</span>
                    <span className="p-val">{selectedPerfume.pyramid.heart.join(' · ')}</span>
                  </div>
                  <div className="p-box">
                    <span className="p-label">后调 BASE:</span>
                    <span className="p-val">{selectedPerfume.pyramid.base.join(' · ')}</span>
                  </div>
                </div>
              </div>

              {/* 反编译雷达与配比 */}
              <div className="perfume-decompiled-row">
                <div className="radar-col">
                  <h4>7 维嗅觉基因指纹</h4>
                  <AromaRadar
                    userVector={selectedPerfume.radar}
                    targetName={selectedPerfume.name}
                    size={240}
                  />
                </div>

                <div className="formula-col">
                  <h4>工坊逆向反编译标准配方</h4>
                  <div className="decompiled-formula-table">
                    {Object.entries(selectedPerfume.formula).map(([ingId, drops]) => {
                      const ing = ingredientsMap.get(ingId);
                      return (
                        <div key={ingId} className="decomp-row">
                          <span className="decomp-name">{ing?.name ?? ingId}</span>
                          <span className="decomp-tier">{ing?.tier === 'top' ? '前调' : (ing?.tier === 'heart' ? '中调' : '后调')}</span>
                          <span className="decomp-drops">{drops} 滴</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="reference-action-footer">
                <button
                  type="button"
                  className="btn btn-warning"
                  onClick={() => handleLoadFormula(selectedPerfume.formula, `反编译复现 · ${selectedPerfume.name}`)}
                >
                  <PerfumeIcon name="flask" size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
                  载入此配方至调香台重构
                </button>
              </div>
            </article>
          </div>
        )}

        {/* 6. 我的配方库 (Recipes) */}
        {view === 'recipes' && (
          <div className="ps-recipes-view">
            <div className="recipes-header">
              <h2>调香师私人配方库</h2>
              <span>已保存 {recipes.length} 个独立作品</span>
            </div>

            {recipes.length ? (
              <div className="recipes-grid">
                {recipes.map(r => (
                  <div key={r.id} className="recipe-card">
                    <div className="recipe-card-header">
                      <h3 className="recipe-name">{r.name}</h3>
                      <span className="recipe-date">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>

                    {r.note && <p className="recipe-note">{r.note}</p>}

                    <div className="recipe-ingredients-summary">
                      {Object.entries(r.formula).map(([ingId, drops]) => {
                        const ing = ingredientsMap.get(ingId);
                        return (
                          <span key={ingId} className="recipe-ing-chip">
                            {ing?.name ?? ingId}: {drops}滴
                          </span>
                        );
                      })}
                    </div>

                    <div className="recipe-card-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-warning"
                        onClick={() => handleLoadFormula(r.formula, r.name)}
                      >
                        载入调香台
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteRecipe(r)}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ps-empty-recipes">
                <p className="ps-muted">尚未保存任何私人配方。前往「调香工坊台」调配并保存第一瓶香水！</p>
                <button type="button" className="btn btn-warning" onClick={() => setView('blend')}>
                  前往调香台
                </button>
              </div>
            )}
          </div>
        )}

        {/* 7. 调香成就勋章墙 (Achievements & Rank) */}
        {view === 'achievements' && (
          <div className="ps-achievements-view">
            <div className="ach-hero-card">
              <div className="ach-hero-icon">
                <PerfumeIcon name={rankInfo.badge || 'seedling'} size={40} />
              </div>
              <div className="ach-hero-info">
                <h2>{rankInfo.title} · {rankInfo.en}</h2>
                <p className="ach-hero-desc">{rankInfo.desc}</p>
                <div className="ach-hero-exp-row">
                  <span>当前嗅觉造诣: <strong>{rankInfo.exp} EXP</strong></span>
                  <span>{rankInfo.next ? `距离下个段位【${rankInfo.next.title}】还需 ${rankInfo.next.minExp - rankInfo.exp} EXP` : '已达成传奇首席大鼻子'}</span>
                </div>
                <div className="ach-progress-bar">
                  <div className="ach-progress-fill" style={{ width: `${rankInfo.progress}%` }}></div>
                </div>
              </div>
            </div>

            <h3 className="ach-section-title">
              <PerfumeIcon name="award" size={20} style={{ marginRight: 8, verticalAlign: '-3px' }} />
              调香师殿堂勋章墙 ({unlockedAchievements.length} / {ACHIEVEMENTS.length})
            </h3>
            <div className="ach-badges-grid">
              {ACHIEVEMENTS.map(ach => {
                const isUnlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div key={ach.id} className={`ach-card ${isUnlocked ? 'unlocked' : 'locked'}`}>
                    <div className="ach-card-icon">
                      <PerfumeIcon name={ach.badge || 'award'} size={28} />
                    </div>
                    <div className="ach-card-body">
                      <div className="ach-card-top">
                        <h4 className="ach-name">{ach.name}</h4>
                        <span className="ach-exp-tag">+{ach.exp} EXP</span>
                      </div>
                      <p className="ach-desc">{ach.desc}</p>
                      <span className={`ach-status-badge ${isUnlocked ? 'status-unlocked' : 'status-locked ps-lock-dim'}`}>
                        {isUnlocked ? (
                          <>
                            <PerfumeIcon name="check" size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                            已解锁
                          </>
                        ) : (
                          <>
                            <PerfumeIcon name="lock" size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                            未达成
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 保存配方 Dialog */}
      <dialog ref={saveDialog} className="ps-save-dialog">
        <form onSubmit={handleSaveRecipe}>
          <h3>
            <PerfumeIcon name="save" size={18} style={{ marginRight: 8, verticalAlign: '-2px' }} />
            保存配方至调香师私人库
          </h3>
          <p className="dialog-sub">为当前烧杯中的 {totalDrops} 滴定制配方命名并归档。</p>

          <div className="form-group">
            <label htmlFor="recipeNameInput">配方作品名称</label>
            <input
              id="recipeNameInput"
              type="text"
              className="form-control"
              placeholder="例如：午夜雪松、爱琴海日光 2号..."
              value={newRecipeName}
              onChange={e => setNewRecipeName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="recipeNoteInput">调香手记 / 意境笔记</label>
            <textarea
              id="recipeNoteInput"
              className="form-control"
              rows={3}
              placeholder="记录这支香气给你的第一印象或搭配场景..."
              value={newRecipeNote}
              onChange={e => setNewRecipeNote(e.target.value)}
            />
          </div>

          <div className="dialog-actions">
            <button type="button" className="btn btn-outline-light" onClick={() => saveDialog.current?.close()}>
              取消
            </button>
            <button type="submit" className="btn btn-warning" disabled={saving}>
              {saving ? '保存中...' : '确认归档'}
            </button>
          </div>
        </form>
      </dialog>

      {/* 试香纸雾化仪式 Modal */}
      <BlotterModal
        isOpen={isBlotterOpen}
        onClose={() => setIsBlotterOpen(false)}
        review={poeticReview}
        formulaName={formulaName}
        topMatch={topMatch}
        profile={profile}
      />
      </div>
    </DesktopPageLayout>
  );
}
