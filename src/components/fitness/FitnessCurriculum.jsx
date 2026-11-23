import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { FITNESS_MODULES } from '../../fitness/fitness-data.js';
import { FitnessIcon } from './FitnessIcons.jsx';

/**
 * 健身与人体解剖学：系统大师课程全景
 * 结构（解剖）→ 刺激（训练）→ 原料（营养）→ 输出（性能力）→ 整合（因果全景）
 * 严格遵照吉他课左侧菜单架构：左侧一级（章节）二级（小课）树状菜单 + 右侧全高沉浸式主研习舞台
 */
export function FitnessCurriculum({ completedModuleIds = [], onCompleteModule, onGainExp, menuHost }) {
  const content = useRef(null);
  const [selectedModuleId, setSelectedModuleId] = useState(FITNESS_MODULES[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState(FITNESS_MODULES[0].lessons?.[0]?.id || 'les_0_1');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [openChapters, setOpenChapters] = useState(() => {
    const initial = {};
    FITNESS_MODULES.forEach(m => { initial[m.id] = true; }); // 默认展开各章节一级菜单
    return initial;
  });

  const activeModule = FITNESS_MODULES.find(m => m.id === selectedModuleId) || FITNESS_MODULES[0];

  // 当前激活的小课
  const activeLesson = activeModule.lessons?.find(l => l.id === selectedLessonId) || activeModule.lessons?.[0] || {
    id: 'les_default',
    title: activeModule.title,
    tag: '基础导读',
    kicker: activeModule.quote,
    text: activeModule.overview
  };

  const selectLesson = (modId, lesId) => {
    setSelectedModuleId(modId);
    setSelectedLessonId(lesId);
    if (content.current) content.current.scrollTop = 0;
  };

  const toggleChapter = (modId) => {
    setOpenChapters(prev => ({ ...prev, [modId]: !prev[modId] }));
  };

  const handleAnswerQuiz = (mod, optIdx) => {
    if (quizAnswers[mod.id] !== undefined) return;
    setQuizAnswers(prev => ({ ...prev, [mod.id]: optIdx }));

    if (optIdx === mod.quiz.answer) {
      if (!completedModuleIds.includes(mod.id)) {
        onCompleteModule?.(mod.id);
        onGainExp?.(50, `研习完成「${mod.number}：${mod.title}」`);
      }
    }
  };

  const getModuleIcon = (modId) => {
    switch (modId) {
      case 'mod_0': return 'chart';
      case 'mod_1': return 'anatomy';
      case 'mod_2': return 'dumbbell';
      case 'mod_3': return 'shield';
      case 'mod_4': return 'heartbeat';
      case 'mod_5': return 'award';
      default: return 'book';
    }
  };

  const menu = (
        <div className="fit-reference-menu">
          {FITNESS_MODULES.map(mod => {
            const isDone = completedModuleIds.includes(mod.id);
            const isOpen = openChapters[mod.id] ?? false;
            const hasActiveLesson = mod.lessons?.some(l => l.id === selectedLessonId);

            return (
              <details
                key={mod.id}
                className="curriculum-chapter-details"
                open={isOpen}
              >
                {/* 一级菜单：章节 */}
                <summary
                  className="curriculum-chapter-summary"
                  onClick={(e) => {
                    e.preventDefault();
                    toggleChapter(mod.id);
                  }}
                >
                  <span className="chapter-arrow">▸</span>
                  <FitnessIcon name={getModuleIcon(mod.id)} size={14} color={hasActiveLesson ? '#38bdf8' : '#94a3b8'} />
                  <span className="chapter-title-text">{mod.number} · {mod.title.split('：')[0]}</span>
                  <small className={`chapter-stat-badge ${isDone ? 'complete' : ''}`}>
                    {isDone ? '✓ 已通关' : `${mod.lessons?.length || 0} 课`}
                  </small>
                </summary>

                {/* 二级菜单：课时链接 */}
                <div className="curriculum-lesson-links">
                  {mod.lessons?.map((les, idx) => {
                    const isSelected = selectedLessonId === les.id;
                    return (
                      <button
                        key={les.id}
                        type="button"
                        className={`course-link-btn ${isSelected ? 'active' : ''}`}
                        onClick={() => selectLesson(mod.id, les.id)}
                      >
                        <span className="link-num-badge">0{idx + 1}</span>
                        <span className="link-text">{les.title.replace(/^\d+\.\s*/, '')}</span>
                        {isDone && (
                          <FitnessIcon name="check" size={11} color="#34d399" style={{ flexShrink: 0 }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
  );

  return (
    <>
      {menuHost && createPortal(menu, menuHost)}
      <section className="curriculum-content-pane" ref={content} tabIndex={0} aria-label="专题课文">
        {/* 课时主标题区 */}
        <header className="lesson-reading-header">
          <div className="lesson-badge-row">
            <span className="badge-module">{activeModule.number}</span>
            <span className="badge-tag">{activeLesson.tag}</span>
          </div>
          <h2 className="lesson-heading">{activeLesson.title}</h2>
          <blockquote className="lesson-quote">{activeLesson.kicker}</blockquote>
        </header>

        {/* 课文深入解析 */}
        <div className="lesson-article-body">
          <p className="lesson-text-para">{activeLesson.text}</p>
        </div>

        {/* 费曼任务挑战 */}
        <div className="feynman-challenge-card">
          <div className="feynman-card-header">
            <span className="f-badge">费曼任务 · FEYNMAN CHALLENGE</span>
            <h3>向外行讲透机制 — 能讲给别人听才算真懂</h3>
          </div>
          <p className="feynman-task-prompt">{activeModule.feynmanTask}</p>
        </div>

        {/* 推荐教材与权威综述 */}
        {activeModule.readingList && activeModule.readingList.length > 0 && (
          <div className="sidebar-reading-box" style={{ marginTop: 24, marginBottom: 24 }}>
            <h4>
              <FitnessIcon name="book" size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />
              核心教材与循证文献
            </h4>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
              {activeModule.readingList.map((r, i) => (
                <li key={i} style={{ marginBottom: 6, color: 'var(--fit-text-muted)', fontSize: 13 }}>
                  <strong style={{ color: 'var(--fit-text-main)' }}>{r.title}</strong>
                  <span> · {r.author}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 模块 0 专属：身体客观基线实测 */}
        {activeModule.baselineMetrics && (
          <div className="baseline-metrics-section">
            <h3 className="sub-sec-title">
              <FitnessIcon name="chart" size={15} style={{ marginRight: 6 }} />
              五大身体客观基线实测
            </h3>
            <div className="baseline-grid">
              {activeModule.baselineMetrics.map(bm => (
                <div key={bm.key} className="bm-card">
                  <strong className="bm-label">{bm.label}</strong>
                  <p className="bm-desc">{bm.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 模块 5 专属：全局因果图与一周日程 */}
        {activeModule.causalFlow && (
          <div className="causal-loop-section">
            <h3 className="sub-sec-title">
              <FitnessIcon name="link" size={15} style={{ marginRight: 6 }} />
              全维因果回路全景图
            </h3>
            <div className="causal-timeline">
              {activeModule.causalFlow.map(c => (
                <div key={c.step} className="causal-step-row">
                  <div className="causal-step-num">0{c.step}</div>
                  <div className="causal-step-body">
                    <div className="causal-route">
                      <span className="node-from">{c.from}</span>
                      <span className="route-arrow">→</span>
                      <span className="node-to">{c.to}</span>
                    </div>
                    <p className="causal-mechanism"><strong>底层生理机制：</strong>{c.mechanism}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeModule.weeklyTemplate && (
          <div className="weekly-template-section">
            <h3 className="sub-sec-title">
              <FitnessIcon name="dumbbell" size={15} style={{ marginRight: 6 }} />
              科学一周执行模板（PPL 三分化 + 游泳有氧 + 盆底每日）
            </h3>
            <div className="weekly-table-responsive">
              <table className="fit-custom-table">
                <thead>
                  <tr>
                    <th>星期</th>
                    <th>日程主题</th>
                    <th>刺激肌群 / 机制</th>
                    <th>力量与有氧方案</th>
                    <th>骨盆与深层核心</th>
                  </tr>
                </thead>
                <tbody>
                  {activeModule.weeklyTemplate.map(row => (
                    <tr key={row.day}>
                      <td><strong>{row.day}</strong></td>
                      <td>{row.theme}</td>
                      <td>{row.target}</td>
                      <td>{row.cardio}</td>
                      <td>{row.pelvic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 单元理解自测 Quiz */}
        {activeModule.quiz && (
          <div className="module-quiz-box">
            <div className="quiz-top-bar">
              <h4>
                <FitnessIcon name="award" size={16} style={{ marginRight: 6 }} />
                单元科学造诣自测
              </h4>
              <span className="quiz-reward-tag">+50 EXP</span>
            </div>
            <p className="quiz-question-text">{activeModule.quiz.q}</p>

            <div className="quiz-options-list">
              {activeModule.quiz.options.map((opt, optIdx) => {
                const userChoice = quizAnswers[activeModule.id];
                const isChosen = userChoice === optIdx;
                const isCorrect = optIdx === activeModule.quiz.answer;

                let optClass = 'quiz-opt-btn';
                if (userChoice !== undefined) {
                  if (isCorrect) optClass += ' opt-correct';
                  else if (isChosen) optClass += ' opt-wrong';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    className={optClass}
                    onClick={() => handleAnswerQuiz(activeModule, optIdx)}
                    disabled={userChoice !== undefined}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + optIdx)}.</span>
                    <span className="opt-text">{opt}</span>
                  </button>
                );
              })}
            </div>

            {quizAnswers[activeModule.id] !== undefined && (
              <div className="quiz-explanation-box">
                <strong>循证原理解析：</strong> {activeModule.quiz.explanation}
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}
