/**
 * 健身与人体解剖学：完整课程大纲、3D 肌肉解剖数据库、动作库与训练方案
 * 核心逻辑：结构（解剖）→ 刺激（训练）→ 原料（营养）→ 输出（性能力）→ 整合（系统图）
 */

// ----------------------------------------------------------------------------
// 1. 完整学习课程大纲（模块 0 - 5，内含 24 节循证精讲课）
// ----------------------------------------------------------------------------
export const FITNESS_MODULES = [
  {
    id: 'mod_0',
    number: '模块 0',
    title: '地图与方法：科学运动与循证基线',
    duration: '研习周期：1 周',
    quote: '不懂结构，后面全是玄学。先测基线，再用科学方法构建认知。',
    feynmanTask: '用通俗的语言向完全没有生物学背景的人解释：为什么网红推崇的“局部减脂”和“生酮神话”在热力学和解剖学上是伪科学？',
    overview: '确立循证体育科学（Evidence-Based Sports Science）研究方法论，警惕网红断章取义；建立身体各项生理指标的客观基线。',
    readingList: [
      { title: '《力量训练解剖学》（Strength Training Anatomy）', author: 'Frédéric Delavier', tag: '经典解剖图谱' },
      { title: 'NSCA《力量训练基础》（Essentials of Strength Training and Conditioning）', author: 'NSCA', tag: '体能训练圣经' },
      { title: '《囚徒健身》（Convict Conditioning）', author: 'Paul Wade', tag: '自重进阶经典' },
      { title: 'Complete Anatomy 3D 交互式解剖学软件', author: 'Elsevier', tag: '数字化三维工具' }
    ],
    baselineMetrics: [
      { key: 'weight', label: '基础晨重 (kg)', desc: '晨起空腹排便后体重，记录 7 日移动均线' },
      { key: 'waistHip', label: '腰臀比 (WHR)', desc: '肚脐水平腰围 / 臀部最宽处围度（心血管风险指标）' },
      { key: 'strength', label: '核心与力量基线', desc: '俯卧撑连续次数、平板支撑时长、深蹲极限' },
      { key: 'hrvRhr', label: 'HRV / 静息心率 (bpm)', desc: '睡眠心率变异性（自主神经恢复状态指示灯）' },
      { key: 'swimPace', label: '游泳配速 / 有氧心肺', desc: '100m 自由泳/蛙泳匀速巡航配速与心率区间' }
    ],
    lessons: [
      {
        id: 'les_0_1',
        title: '01. 循证医学与体育科学文献金字塔',
        tag: '研究方法',
        kicker: '系统评价 > RCT > 动物实验 > 网红经验',
        text: '在阅读文献时，循证医学金字塔顶端是系统评价（Systematic Review）与荟萃分析（Meta-Analysis），其次是大样本随机对照试验（RCT），底层是动物实验与个人经验案例。社交媒体上断章取义的“单个个案”毫无统计学意义。'
      },
      {
        id: 'les_0_2',
        title: '02. 五大身体客观基线实测指南',
        tag: '数据基准',
        kicker: '用数据打破体感幻觉',
        text: '建立不被情绪左右的基准盘：晨起排空体重（排除水分波动，看7日均线）；腰臀比（内脏脂肪与心血管风险）；HRV（心率变异性反映迷走神经张力）；卧推/深蹲自重倍数；100米游泳巡航心率。'
      },
      {
        id: 'les_0_3',
        title: '03. 费曼输出工作流：教是最好的学',
        tag: '认知内化',
        kicker: '如果讲不明白，说明根本没懂',
        text: '每个模块必须完成一个具体的费曼挑战：用大白话向完全不懂运动的外行讲透机制。当你能不借助黑话把复杂力学和内分泌机制解释得生动透彻时，动作记忆便完成了从大脑皮层向小脑神经回路的固化。'
      }
    ],
    quiz: {
      q: '在评估某项补剂或训练法的有效性时，以下哪种证据级别最高、最值得信赖？',
      options: [
        '健身顶流网红的亲身体验与健美冠军训练日记',
        '针对健康人群的多中心随机双盲对照（RCT）系统评价与荟萃分析',
        '2021 年发表在某期刊上针对 8 只小白鼠的单个细胞离体实验',
        '健身补剂品牌官网附带的受试者满意度问卷'
      ],
      answer: 1,
      explanation: '循证科学的金字塔顶端是基于多项高质量大样本 RCT 的系统综述与荟萃分析（Meta-Analysis），它排除了样本偶然性与赞助商偏倚。'
    }
  },
  {
    id: 'mod_1',
    number: '模块 1',
    title: '解剖学 — 结构：骨骼、肌肉与盆底底托',
    duration: '研习周期：2–3 周',
    quote: '骨骼为杠杆，关节为支点，肌肉为动力，神经为开关。',
    feynmanTask: '指着自己身体的骨盆区域，讲清楚深层核心“四件套”如同一个封闭气压易拉罐，如何协同保护腰椎并决定盆腔血流。',
    overview: '从解剖学起点和止点剖析骨骼肌收缩机制；深入解析深层核心四件套（腹横肌、多裂肌、膈肌、盆底肌）与骨盆内皮微血管分布。',
    readingList: [
      { title: '《运动解剖学》（Sports Anatomy）', author: '全国体育院校通用教材', tag: '解剖理论' },
      { title: 'Pelvic Floor Functional Anatomy', author: 'Stoker et al.', tag: '盆底解剖文献' }
    ],
    lessons: [
      {
        id: 'les_1_1',
        title: '04. 骨骼关节杠杆与人体四大力学支点',
        tag: '生物力学',
        kicker: '脊柱曲度、骨盆中立与球窝关节',
        text: '脊柱四大生理曲度（颈曲、胸曲、腰曲、骶曲）构成了人体的天然减震弹簧。骨盆是承上启下的力矩中枢：骨盆前倾常导致腰椎代偿与腘绳肌假性紧张；髋关节负责三维发力，肩胛胸壁关节则决定了上肢推拉轨迹的稳定性。'
      },
      {
        id: 'les_1_2',
        title: '05. 深层核心四件套：人体高压气罐模型',
        tag: '核心本质',
        kicker: '腹横肌 + 膈肌 + 多裂肌 + 盆底肌',
        text: '浅层的腹直肌（六块腹肌）仅负责躯干屈曲，真正维持躯干刚度与腹内压（IAP）的是深层核心四件套：顶部是【膈肌】（呼吸活塞），底部是【盆底肌群】（承托底盘），四周环绕是【腹横肌】（天然生物束腰），后侧紧锁脊椎节段的是【多裂肌】。'
      },
      {
        id: 'les_1_3',
        title: '06. 盆底肌深解剖：性能力的动力基石',
        tag: '微血管与肌肉',
        kicker: 'PC 肌、球海绵体肌与坐骨海绵体肌',
        text: '盆底深浅肌群不仅托起膀胱和直肠，更直接包裹生殖动脉与海绵体：【耻骨尾骨肌 (PC 肌)】控制射精潜伏期与骨盆底收紧；【球海绵体肌】与【坐骨海绵体肌】在节律收缩时，强力压迫海绵体静脉背深静脉，阻止血液回流，维持坚硬充血状态。'
      },
      {
        id: 'les_1_4',
        title: '07. 神经血管动力学：勃起的自律切换开关',
        tag: '自主神经',
        kicker: '副交感充血 (Point) vs 交感射精 (Shoot)',
        text: '勃起本质是血管内皮血流事件：非肾上腺素能非胆碱能（NANC）神经元释放一氧化氮（NO），激活鸟苷酸环化酶使 cGMP 升高，平滑肌舒张，海绵体充血压迫静脉。自主神经调控中：【副交感神经】负责充血勃起，【交感神经】负责射精与收缩消退。压力焦虑会导致交感持续兴奋，阻断充血。'
      },
      {
        id: 'les_1_5',
        title: '08. 肩袖四肌与肩胛胸壁动力链',
        tag: '上肢防伤',
        kicker: '冈上、冈下、小圆、肩胛下肌的对中机制',
        text: '肩关节是全身活动度最大的球窝关节，代价是极度依赖软组织动态稳定。肩袖四肌（SITS）如同四根缆绳，将巨大的肱骨头紧紧拉入狭小的关节盂内。卧推或推举时如果没有前锯肌与肩胛下束沉肩，肱骨头就会前移撞击肩峰，引发肩袖撕裂。'
      }
    ],
    quiz: {
      q: '深层核心四件套中，位于人体腹腔力学“底盘”，直接包裹海绵体静脉回流通道的肌群是？',
      options: [
        '腹直肌（Rectus Abdominis）',
        '盆底肌群（Pelvic Floor Muscles 包括 PC 肌/球海绵体肌）',
        '背阔肌（Latissimus Dorsi）',
        '胸大肌锁骨头（Pectoralis Clavicular）'
      ],
      answer: 1,
      explanation: '盆底肌群（尤其是耻骨尾骨肌与球海绵体肌）位于躯干最底端，既是维持腹内压的底托，也是控制海绵体充血闭合与射精阈值的结构基础。'
    }
  },
  {
    id: 'mod_2',
    number: '模块 2',
    title: '健身学 — 刺激：三分化、NSCA 与囚徒六艺',
    duration: '研习周期：3–4 周',
    quote: '负荷是刺激信号，肌肉是神经系统的外在映射。自重进阶与杠铃互补，而非替代。',
    feynmanTask: '解释为什么当杠铃深蹲达到 1.5 倍体重后，进阶到单腿深蹲（Pistol Squat）能带来完全不同维度的神经募集与髋内收肌稳定。',
    overview: '系统掌握 NSCA 渐进超负荷、SAID 原则与减载周；全面解构经典推拉腿（PPL）三分化与《囚徒健身》Big Six 十阶进阶。',
    readingList: [
      { title: '《力量训练基础》', author: 'Mark Rippetoe / NSCA', tag: '动作力学' },
      { title: '《囚徒健身》1 & 2', author: 'Paul Wade', tag: '徒手进阶' }
    ],
    lessons: [
      {
        id: 'les_2_1',
        title: '09. NSCA 黄金训练法则与肌肥大容量甜点区',
        tag: '训练周期化',
        kicker: '渐进超负荷、SAID 原则与减载周 (Deload)',
        text: '渐进超负荷（Progressive Overload）是肌肉生长的唯一动力学前提；大肌群每周 10-20 个有效组（RPE 7-9）是肌肥大黄金甜点区；每 4-6 周必须安排 1 周减载周（削减 40%-50% 容量），让肌腱韧带与中枢神经系统充分超量恢复。'
      },
      {
        id: 'les_2_2',
        title: '10. 经典三分化 (PPL) 架构全解',
        tag: '分化编排',
        kicker: '推 (Push) · 拉 (Pull) · 腿与骨盆 (Legs & Pelvic)',
        text: '三分化是运动生理学公认最高效的分化方案：【推日】胸大肌、三角肌前中束、肱三头肌协同；【拉日】背阔肌、斜方肌、菱形肌、后束、肱二头肌协同；【腿与盆底日】股四头肌、腘绳肌、臀大肌配合深层核心与凯格尔训练，给身体各区域完整的 48-72 小时合成恢复周期。'
      },
      {
        id: 'les_2_3',
        title: '11. 六大基础运动模式与神经募集效率',
        tag: '动作模式',
        kicker: '推、拉、蹲、铰链、旋转、单侧',
        text: '废弃孤立练单块肌肉的落后观念，以动作模式为单元建立动力链。水平推（俯卧撑/卧推）、垂直推（倒立撑/推举）、水平拉（划船）、垂直拉（引体向上）、双腿蹲（深蹲）、髋铰链（硬拉/臀桥）、抗旋转与单侧动作（保加利亚剪蹲），彻底激活全身筋膜网络。'
      },
      {
        id: 'les_2_4',
        title: '12. 囚徒健身 Big Six 十阶全景与自重力矩杠杆',
        tag: '自重进阶',
        kicker: '无器械放大力矩的终极阶梯',
        text: '自重不是杠铃的降级，而是神经系统对自身重力控制的高阶表达。俯卧撑（墙壁→单臂）、深蹲（肩倒立→单腿手枪）、引体（垂直门框→单臂引体）、举腿（坐姿屈膝→悬垂直腿）、桥（短桥→下桥站起）、倒立撑（靠墙顶立→自由单臂倒立撑），每一步都是力矩杠杆的数学倍增。'
      },
      {
        id: 'les_2_5',
        title: '13. 运动后拉伸与肌筋膜张力释放法则',
        tag: '柔韧与防伤',
        kicker: '动态热身激活 vs 静态深层延展',
        text: '训练前严禁长时间静态拉伸（会降低肌肉峰值输出并松动肌腱张力），必须用动态关节绕环与神经激活；训练后则是深层肌筋膜与肌肉被动拉伸的黄金窗口：每次拉伸维持 30-45 秒，伴随深长呼吸让高尔基腱器官（GTO）抑制肌梭痉挛，恢复肌肉原有弹性。',
        stretchGuide: [
          ['门框胸小肌拉伸', '胸小肌 / 前肩囊', '每侧 40 秒 × 2 组，呼气时躯干微前倾', '改善圆肩含胸与卧推肩前痛'],
          ['背阔肌祈祷式/悬吊拉伸', '背阔肌 / 大圆肌', '保持 45 秒，单手交叉压向侧后方', '解除翼状肩胛受限与腰背僵硬'],
          ['弓箭步屈髋肌（髂腰肌）拉伸', '髂腰肌 / 股直肌', '后膝垫软垫，骨盆先做后倾再前移，每侧 45 秒', '纠正久坐骨盆前倾与下背酸痛'],
          ['鸽子式臀深层拉伸', '梨状肌 / 臀中肌', '屈膝前脚横放身前，躯干缓慢下沉 45 秒', '缓解臀部发紧与坐骨神经压迫感'],
          ['站姿/仰卧腘绳肌拉伸', '股二头肌 / 半腱半膜肌', '保持腰背平直做髋铰链屈曲（勿弓腰），每侧 40 秒', '消除弯腰代偿与硬拉底部拉扯感'],
        ],
      },
      {
        id: 'les_2_6',
        title: '14. 各肌群最强刺激动作榜（生物力学与力矩效率）',
        tag: '动作效率',
        kicker: '为什么有些动作练到力竭也没感觉，有些做 8 下就炸裂？',
        text: '决定一个动作对目标肌肉刺激大小的核心不是“重量多重”，而是三件事：① 肌纤维走线是否与阻力方向一致；② 在肌肉被拉长（Stretch-Mediated Hypertrophy）的位置是否有足够张力；③ 协同肌和稳定肌是否抢走了做功。下表列出各部位循证刺激效率最高的黄金动作与避坑对比：',
        stimulusTable: [
          ['上胸（锁骨头）', '30° 上斜哑铃卧推 / 低位龙门架上拉飞鸟', '上胸纤维斜向上走，30° 角刚好让阻力线对齐肌纤维，且哑铃下放拉伸幅度大', '平板杠铃下胸代偿过多、或 45°+ 过陡变成前束主导'],
          ['背阔肌宽度', '宽握高位下拉 / 单臂跪姿下拉', '肘部沿躯干平面向下内收，肩关节内收力矩最大化；单臂可彻底拉长背阔肌下束', '猛仰身借力甩腰（竖脊肌和二头肌抢功）'],
          ['背阔/中背厚度', '俯身杠铃划船 / 胸托器械划船', '胸托排除下背疲劳限制，让菱形肌与中下斜方肌在肩胛后缩全程持续承重', '大重量耸肩甩腰划船（上斜方肌代偿）'],
          ['肩部倒三角（中束）', '绳索单臂侧平举（从体后拉起）/ 靠垫斜身侧平举', '哑铃侧平举底部几乎无阻力；绳索从体后拉起时在起始拉伸位即提供满格张力', '大重量甩腰借力 + 耸肩（变成斜方肌训练）'],
          ['肱二/三头肌', '牧师凳弯举 + 上斜哑铃弯举 / 过头绳索臂屈伸', '过头伸展拉长三头肌长头（占三头体积 2/3），研究证实长头拉伸位增长显著高于下压', '站姿大幅摆动身体借力弯举'],
          ['股四头肌', '高杠深蹲 / 哈克深蹲 / 保加利亚剪蹲', '膝盖大幅前移增加膝关节力矩，股四头肌在底部完全折叠拉长并受载', '半程深蹲（只练到臀大肌浅刺激，股四未充分拉伸）'],
          ['臀大肌与腘绳肌', '罗马尼亚硬拉（RDL）+ 杠铃臀推', 'RDL 在髋完全屈曲的拉伸位给予最大张力，臀推在顶峰缩短位提供峰值负荷，两者互补', '硬拉底部靠腰椎反弓硬拉起（竖脊肌拉伤风险）'],
          ['深层核心', '死虫式 + 健腹轮 + 悬垂举腿', '抗伸展与骨盆后倾发力直接募集腹横肌和下腹，不靠甩动惯性', '抱头仰卧起坐（髂腰肌与颈椎代偿，腰越练越粗）'],
        ],
      },
      {
        id: 'les_2_7',
        title: '15. 形体审美与黄金比例：穿衣显瘦、脱衣有型',
        tag: '形体美学',
        kicker: '练大 ≠ 好看，比例和视觉轮廓才决定气质',
        text: '真正的形体审美不是盲目堆维度，而是控制骨骼视觉的「黄金倒三角比例（Adonis Ratio：肩围 / 腰围 ≈ 1.618）」。同样的体重，肩窄腰粗显得笨重臃肿，而肩宽、上胸饱满、背阔外展、腰腹紧致则会让整个人显得挺拔修长、穿任何基础款 T 恤和衬衫都有高级垂坠感。',
        aestheticNotes: [
          ['三角肌中束 & 后束（决定肩宽与侧身立体度）', '视觉加宽肩距、撑起西装/T恤肩线；后束饱满可消除侧面单薄感与溜肩', '重点练绳索侧平举与面拉（Face Pull），减少不必要的前束过度孤立（卧推已足够练前束）'],
          ['上胸（锁骨头）> 下胸', '上胸饱满会让胸肌如铠甲般向上延伸至锁骨，穿圆领衫极有质感；只练平板易下垂', '所有推日第一动作优先做 30° 上斜推举，下胸只需少量双杠臂屈伸收尾'],
          ['背阔肌外沿宽度 + 中下斜方肌厚度', '从正面看腋下展开呈 V 字倒三角；从背面看脊柱沟深邃且肩胛平贴不圆肩', '少做重训耸肩（斜方上束太厚会显脖子短、溜肩），多做下拉与胸托划船'],
          ['收腰核心：只练腹横肌与腹直肌，慎练大重量侧屈', '把腰围收窄才能衬托肩宽；负重体侧屈会把腹斜肌练厚变成“水桶腰”', '多做真空腹、死虫式、悬垂举腿（强化腹横肌束腰），少做负重哑铃侧弯'],
          ['臀腿分离度与小腿线条', '臀线上提拉长腿部视觉比例，股四外侧头微张而不臃肿；小腿紧致高重心', '臀推 + 保加利亚剪蹲塑臀线，控制整体体脂（12%-15% 男性 / 18%-22% 女性线条最佳）'],
        ],
      }
    ],
    quiz: {
      q: '在力量训练中，当肌肉在特定动作模式中持续几周感到疲劳累积、关节隐痛、且成绩停滞时，最科学的做法是？',
      options: [
        '立刻加倍训练量，强行硬顶突破瓶颈',
        '执行减载周（Deload Week），将容量削减约 40%-50%，促进神经与软组织超量恢复',
        '立刻彻底停止任何运动并连续卧床一个月',
        '换用完全不需要恢复的网红极限有氧'
      ],
      answer: 1,
      explanation: 'NSCA 力量训练体系中，减载周（Deload Week）是有计划降低疲劳累积、释放超量恢复适应的关键周期化环节。'
    }
  },
  {
    id: 'mod_3',
    number: '模块 3',
    title: '营养学 — 原料：能量热力学与证据分级',
    duration: '研习周期：2–3 周',
    quote: '训练是破坏肌肉的信号弹，营养才是重构肌肉与激素的真正砖瓦。',
    feynmanTask: '算清自己当前体重所需的每日蛋白质克数，并用 Morton 2018 荟萃分析数据解释：为什么超过 2.2g/kg 后继续吃蛋白粉对净肌肉增长收益趋于零？',
    overview: '基于热力学第一定律建立 TDEE 能量收支模型；循证确定三大宏量营养素配比；用最新荟萃分析揭开补剂真相（肌酸、咖啡因、精氨酸/瓜氨酸）。',
    readingList: [
      { title: 'Morton et al. 2018 蛋白质荟萃分析 (49 RCTs, n=1863)', author: 'British Journal of Sports Medicine', tag: '经典论文' },
      { title: '2024 Sports Medicine 蛋白质剂量系统综述 (74 RCTs)', author: 'Sports Medicine', tag: '前沿更新' },
      { title: '2025 一水肌酸瘦体重与力量荟萃分析 (22 RCTs)', author: 'Clinical Nutrition', tag: '补剂 A 级' }
    ],
    lessons: [
      {
        id: 'les_3_1',
        title: '14. 能量平衡热力学与 TDEE 缺口精算',
        tag: '代谢热力学',
        kicker: 'BMR + TEF + NEAT + EAT 能量天平',
        text: '人体遵循能量守恒定律。减脂的核心是创造 500-800 kcal 的可持续热量缺口，过大缺口会导致甲状腺素 T3 下调、瘦素崩塌与皮质醇飙升，引发肌肉分解和性欲丧失。利用 7 日体重均线消除水分盐分干扰。'
      },
      {
        id: 'les_3_2',
        title: '15. 蛋白质黄金区间：1.6–2.2g/kg 的科学铁律',
        tag: '宏量营养素',
        kicker: 'Morton 2018 与 2024 Sports Medicine 74 项 RCT 验证',
        text: '49 项 RCT、1863 人荟萃分析及 2024 最新系统综述确立：力量训练人群每日最佳蛋白质为 1.6–2.2g/kg。1.6 是有效下限，2.2 左右达到边际收益顶峰。建议均匀分摊至 3-4 餐，每餐摄入 2.5-3g 亮氨酸（Leucine）以触发 mTOR 蛋白合成开关。'
      },
      {
        id: 'les_3_3',
        title: '16. 脂肪作为激素前体与碳水循环策略',
        tag: '内分泌营养',
        kicker: '胆固醇合成睾酮与肌糖原补给',
        text: '膳食脂肪绝不可过低！每日需维持在 0.6–0.8g/kg，胆固醇是睾酮合成的核心底物；低脂饮食会直接降低男性游离睾酮。碳水化合物是高强度训练时的主要燃料，采用训练日高碳补糖原、休息日中低碳的循环，兼顾胰岛素敏感性与体脂控制。'
      },
      {
        id: 'les_3_4',
        title: '17. 补剂证据金字塔：唯一 A 级一水肌酸与瓜氨酸',
        tag: '循证补剂',
        kicker: '撕开商业炒作，聚焦真正有效的分子',
        text: '【A 级无争议】：一水肌酸（Creatine Monohydrate），每日 3–5g，2025 荟萃分析确认平均增加瘦体重 +1.37kg；【B 级确切辅助】：咖啡因（中枢兴奋与耐力提升）、维生素 D3（内分泌稳态）；【血管内皮前体】：L-瓜氨酸（6–8g），其生物利用度远高于口服精氨酸，能直接提升内皮一氧化氮合成。'
      }
    ],
    quiz: {
      q: '根据 Morton 2018 及 2024 年发表于 Sports Medicine 的大规模系统综述，力量训练人群每日每公斤体重的蛋白质建议最佳摄入范围是？',
      options: [
        '0.5 – 0.8 g/kg（普通静坐防缺乏量）',
        '1.6 – 2.2 g/kg（抗阻训练肌肥大最佳收益平台期）',
        '4.5 – 6.0 g/kg（极度超量肾脏负担期）',
        '不需要吃蛋白质，光靠光合作用'
      ],
      answer: 1,
      explanation: '多项顶级运动医学荟萃分析一致表明，1.6g/kg 是力量训练人群刺激肌蛋白合成的有效下限，2.2g/kg 左右达到边际效益最大值。'
    }
  },
  {
    id: 'mod_4',
    number: '模块 4',
    title: '性能力 — 输出：内皮血流、自主神经与盆底控制',
    duration: '研习周期：2–3 周',
    quote: '性能力不是运气，而是心血管内皮弹性、盆底肌肉泵力、自主神经平衡与激素环境的最终综合输出。',
    feynmanTask: '结合交感神经与副交感神经的分工，解释为什么精神焦虑或身体过度疲劳会导致中枢性疲软，而有氧游泳配合凯格尔训练能从物理与神经层面实现逆转。',
    overview: '深度剖析生理输出四件套（血流、神经、激素、肌肉）；解析 Chen 2024 有氧运动改善勃起的荟萃分析及 Dorey 2005 凯格尔盆底临床实证。',
    readingList: [
      { title: 'Chen et al. 2024 有氧运动与 ED 改善荟萃分析', author: 'The Journal of Sexual Medicine', tag: '效果量 SMD 0.81' },
      { title: 'Dorey et al. 2005 盆底肌训练治疗 ED 随机对照试验', author: 'BJU International', tag: '经典 RCT 突破' },
      { title: 'Myers 2019 / 2025 盆底范围综述 (76 项研究)', author: 'International Journal of Impotence Research', tag: 'IIEF-5 提升 +4.9 分' },
      { title: 'Leproult & Van Cauter 2011 睡眠剥夺对青年男性睾酮的急性抑制', author: 'JAMA', tag: '睡眠与内分泌' }
    ],
    lessons: [
      {
        id: 'les_4_1',
        title: '18. 生理机制四件套：性能力的底层建筑',
        tag: '综合生理学',
        kicker: '血流 · 神经 · 激素 · 肌肉',
        text: '1. 血流：海绵体微动脉内皮功能与一氧化氮介导舒张；2. 神经：副交感启动勃起，交感控制射精；3. 激素：游离睾酮驱动性欲中枢与一氧化氮合酶（NOS）转录；4. 肌肉：盆底肌群（PC肌与球海绵体肌）形成物理止血带，阻断静脉回流维持刚度。'
      },
      {
        id: 'les_4_2',
        title: '19. 有氧运动与微循环：为什么游泳是最强解药？',
        tag: '心血管动力学',
        kicker: 'Chen 2024 荟萃分析效果量 SMD 0.81',
        text: '2024 年 Chen 发表的最新系统荟萃分析证明：规律中高强度有氧运动对勃起功能的改善效果量 SMD 达到 0.81，效果媲美一线磷酸二酯酶-5（PDE5）抑制剂。游泳作为无冲击、全身水平对称、强化肺活量与副交感神经张力的运动，能极大刺激血管内皮一氧化氮合酶（eNOS）的磷酸化。'
      },
      {
        id: 'les_4_3',
        title: '20. 凯格尔盆底训练的循证金标准实践',
        tag: '肌肉泵训练',
        kicker: 'Dorey 2005 经典 RCT 与快慢肌纤维',
        text: 'Dorey 2005 的经典 RCT 证实：3 个月专注盆底肌训练组中，40% 的患者完全逆转 ED，另有 34.5% 显著改善；2025 年 76 项研究的综合范围综述表明，IIEF-5 指数平均提升 +4.9 分，射精潜伏期翻倍。关键：严禁臀腹代偿，结合 5-8 秒慢肌持握与 1 秒快肌爆发。'
      },
      {
        id: 'les_4_4',
        title: '21. 睡眠对睾酮与夜间勃起的绝对裁决',
        tag: '神经内分泌',
        kicker: 'Leproult 2011 睡眠剥夺急跌 10%-15%',
        text: 'Leproult & Van Cauter 2011 在《JAMA》的研究显示：健康青年男性连续 1 周仅睡 5 小时，日间游离睾酮水平暴跌 10%-15%，相当于生理衰老 10-15 年！睡眠第 3 阶段（NREM 慢波深睡）和 REM 快速眼动期是睾酮脉冲式释放与海绵体夜间生理充血给氧（晨勃）的唯一窗口。'
      }
    ],
    quiz: {
      q: '在凯格尔（Kegel）骨盆底肌群收缩训练中，以下哪种操作属于典型的错误代偿动作？',
      options: [
        '呼气时专注将排便与排尿括约肌向腹腔深处提拉',
        '双臀紧绷夹紧、腹肌用力向外鼓起并屏住呼吸',
        '快肌收缩（1 秒爆发）与慢肌持久持握（5-8 秒）组合训练',
        '收缩完成后完全放松盆底，避免过度张力引发骨盆痛'
      ],
      answer: 1,
      explanation: '常见的盆底肌训练误区就是夹紧臀大肌或鼓腹代偿。真正的盆底肌收缩是深层隔离的，体表外部肌肉（臀肌、腹肌、腿部）应保持完全松弛。'
    }
  },
  {
    id: 'mod_5',
    number: '模块 5',
    title: '整合 — 连成一张图：因果全景与一周执行模板',
    duration: '研习周期：1–2 周',
    quote: '所有的知识只有连成因果回路，才能在混乱的日常中坚定执行。',
    feynmanTask: '拿出纸笔，独立画出从“深睡 7-9 小时”出发，如何一步步串联睾酮、蛋白质合成、训练负荷、内皮一氧化氮、到最终性能力的闭环逻辑图。',
    overview: '将解剖结构、动作刺激、营养原料与性能力输出融合为完整的系统动力学闭环；提供可直接落地的 PPL 三分化一周模板与仪表盘。',
    readingList: [
      { title: '《系统动力学与生物学适应闭环》', author: 'Systems Biology & Sports Medicine', tag: '系统思维' }
    ],
    lessons: [
      {
        id: 'les_5_1',
        title: '22. 全维系统因果回路动力学全景图',
        tag: '系统思维',
        kicker: '睡眠 → 睾酮 → 负荷 → 内皮 NO → 终极输出',
        text: '知识只有连成回路才产生行动力。睡眠（7-9h）提供基础睾酮与自主神经放松；蛋白质（1.8g/kg）与热量守恒提供超量恢复砖瓦；PPL三分化抗阻提供肌肉与骨骼刺激；游泳150分钟激活内皮一氧化氮；盆底肌训练提供高压止血带阀门。五大环节环环相扣。'
      },
      {
        id: 'les_5_2',
        title: '23. PPL 三分化 + 游泳有氧 + 盆底日常落地周历',
        tag: '日程架构',
        kicker: '周一至周日严丝合缝的抗疲劳周计划',
        text: '周一推日（胸肩三头）、周二游泳有氧45min、周三拉日（背部二头）、周四主动恢复与深层核心唤醒、周五腿与骨盆日（深蹲硬拉盆底）、周六长距离稳态巡航60min、周日全面去兴奋化与费曼复盘。晨间与晚间各穿插5分钟凯格尔快慢肌交替。'
      },
      {
        id: 'les_5_3',
        title: '24. 每月费曼公开讲演与终身长寿机能',
        tag: '终身进化',
        kicker: '讲给别人听，内化为不可磨灭的本能',
        text: '体能与性能力的巅峰不是年轻人的专利，而是懂得心血管动力学、深层核心张力控制与激素节律调控者的终身红利。每月选一个微专题进行费曼总结，保持对身体客观生理指标的追踪与尊重，让科学取代焦虑。'
      }
    ],
    causalFlow: [
      { step: 1, from: '充足深睡 (7-9h)', to: '睾酮脉冲回升 + 皮质醇下降', mechanism: '解除 HPG 轴抑制，促进组织修复' },
      { step: 2, from: '睾酮高企 + 充足原料 (1.8g/kg蛋白)', to: '神经募集提升 + 肌肉合成加速', mechanism: 'NSCA 超负荷训练质量提升，耐受更高容量' },
      { step: 3, from: '推拉蹲铰链 + 150min 游泳有氧', to: '血管内皮 eNOS 激活 + 一氧化氮丰沛', mechanism: '动脉顺应性提升，阻力小动脉血管弹性年轻化' },
      { step: 4, from: '盆底肌每日快慢练 + 深层核心稳固', to: '海绵体静脉闭合压强增高 + 阈值可控', mechanism: 'IIEF-5 提升、潜伏期翻倍、骨盆中立无压迫' },
      { step: 5, from: '全维生理输出巅峰', to: '主观精力充沛 + 睡眠质量正向反馈', mechanism: '正向增强回路闭环' }
    ],
    weeklyTemplate: [
      { day: '周一', theme: '三分化 A · 推日 (Push)', target: '胸大肌/三角肌前中束/肱三头肌', cardio: '标准俯卧撑与推举进阶 45 分钟', pelvic: '晨间凯格尔慢肌持握 5 组' },
      { day: '周二', theme: '心肺内皮激活（有氧游泳）', target: '心肌/血管内皮/副交感神经', cardio: '有氧游泳巡航 45 分钟（保持匀速节奏）', pelvic: '晚间死虫子与腹横肌抽吸' },
      { day: '周三', theme: '三分化 B · 拉日 (Pull)', target: '背阔肌/斜方肌/三角肌后束/肱二头肌', cardio: '引体向上与划船 45 分钟', pelvic: '晨间凯格尔快肌快速收缩 3 组' },
      { day: '周四', theme: '主动恢复与深层核心', target: '膈肌/腹横肌/多裂肌/肌筋膜拉伸', cardio: '低强度散步 30 分钟 + 泡沫轴滚压', pelvic: '核心四件套唤醒全流程' },
      { day: '周五', theme: '三分化 C · 腿与骨盆 (Legs)', target: '股四头肌/腘绳肌/臀大肌/盆底肌群', cardio: '深蹲/单腿蹲/硬拉 45 分钟', pelvic: '单腿臀桥与顶峰提肛 4 组' },
      { day: '周六', theme: '长距离有氧耐力（游泳或骑行）', target: '内皮一氧化氮超量生成', cardio: '游泳 60 分钟（长距离稳态巡航）', pelvic: '晚间青蛙式与骨盆放松拉伸' },
      { day: '周日', theme: '完全减压日与费曼复盘', target: '中枢神经去兴奋化', cardio: '零高强度，充足日光浴与优质碳水', pelvic: '盆底深层舒张，记录一周生理数据' }
    ],
    quiz: {
      q: '在健身与生理机能的闭环整合体系中，为什么说“睡眠”是所有动力链条的第一张多米诺骨牌？',
      options: [
        '因为睡眠时消耗的热量比任何大重量深蹲都要多',
        '因为睡眠既是夜间睾酮释放、肌肉修复的唯一窗口，也是降低皮质醇、调节自主神经交感/副交感平衡的前提',
        '因为只要睡觉就能自动长出肌肉，根本不需要训练和蛋白质',
        '因为睡眠只能用来打发时间，与力量和性能力无关'
      ],
      answer: 1,
      explanation: '睡眠剥夺会迅速引发下丘脑-垂体-性腺轴受挫、睾酮暴跌、皮质醇激增，直接破坏训练表现和内皮细胞功能，是不可动摇的底座。'
    }
  }
];

// ----------------------------------------------------------------------------
// 2. 3D 人体解剖肌肉数据库（包含丰富解剖学起止点、功能、体态代偿、性能力机制与拉伸关联）
// ----------------------------------------------------------------------------
export const ANATOMICAL_MUSCLES = [
  // 深层核心四件套
  {
    id: 'transversus_abdominis',
    name: '腹横肌',
    latin: 'Musculus transversus abdominis',
    en: 'Transversus Abdominis (TVA)',
    layer: 'core',
    region: 'core',
    view: 'both',
    color: '#06b6d4',
    position: { x: 0, y: 0.05, z: 0.15 },
    origin: '胸腰筋膜、髂嵴内唇、腹股沟韧带外侧1/3、第7-12肋软骨内面',
    insertion: '腹白线、耻骨梳',
    function: '如同人体内置的高性能收腹带，负责紧缩腹部、产生腹内压（IAP）、提供腰椎静态稳定性，是所有肢体发力的前置刚度保障。',
    dysfunction: '腹横肌无力或迟钝会导致腹内压无法锁死，卧推深蹲时脊柱承重下塌，导致腰椎间盘突出与下背部慢性钝痛。',
    sexualRelevance: '与盆底肌协同工作，直接维持腹底力学容器的高压稳定性，防止性活动中腰椎反弓代偿引发的腰骶疼痛。',
    movementPattern: '抗伸展 / 腹压控制 (Anti-Extension & IAP)',
    exercises: ['ex_vacuum', 'ex_dead_bug'],
    stretches: ['ex_str_cobra'],
    badge: '深层核心四件套之一'
  },
  {
    id: 'pelvic_floor',
    name: '盆底肌群 (PC肌 / 球海绵体肌)',
    latin: 'Musculi diaphragmatis pelvis (Pubococcygeus & Bulbospongiosus)',
    en: 'Pelvic Floor (PC Muscle & Bulbospongiosus)',
    layer: 'pelvic',
    region: 'pelvis',
    view: 'both',
    color: '#f43f5e',
    position: { x: 0, y: -0.22, z: 0.05 },
    origin: '耻骨联合内面、坐骨结节、闭孔筋膜腱弓',
    insertion: '会阴中心腱、尾骨、海绵体背侧白膜',
    function: '托起盆腔脏器，控制排尿排便，节律性收缩时强力压迫海绵体背深静脉，阻止充血血液回流，直接决定硬度及射精时机阈值。',
    dysfunction: '盆底肌高张力（过度紧绷）常导致慢性骨盆疼痛综合征（CPPS）与早泄；而盆底肌松弛无力则导致静脉漏性疲软。需兼顾收缩与拉伸放松！',
    sexualRelevance: '【性能力结构基石】：Dorey 2005 及 2025 年 76 项研究范围综述证明，科学锻炼可提升 IIEF-5 国际勃起分值 +4.9 分，射精潜伏期翻倍。',
    movementPattern: '盆底闭合与泵血 (Pelvic Control & Valve)',
    exercises: ['ex_kegel_hold', 'ex_kegel_pulse', 'ex_glute_bridge'],
    stretches: ['ex_str_frog', 'ex_str_child'],
    badge: '性能力核心引擎'
  },
  {
    id: 'diaphragm',
    name: '膈肌',
    latin: 'Diaphragma',
    en: 'Diaphragm',
    layer: 'core',
    region: 'core',
    view: 'both',
    color: '#38bdf8',
    position: { x: 0, y: 0.28, z: 0.08 },
    origin: '胸骨剑突内面、第7-12肋软骨及相邻肋骨内面、上2-3腰椎椎体',
    insertion: '中心腱',
    function: '主要吸气肌；收缩时中心腱下降，腹腔容积缩小、腹压增高，与盆底肌形成完美上下气压活塞对顶。',
    dysfunction: '浅快胸式呼吸导致膈肌下沉不足，颈部斜角肌与胸锁乳突肌代偿，诱发肩颈紧绷与交感神经过度兴奋。',
    sexualRelevance: '腹式深长呼吸直接激活副交感神经，降低皮质醇，让血管平滑肌迅速进入舒张充血状态。',
    movementPattern: '腹压活塞 (Piston Breathing)',
    exercises: ['ex_vacuum'],
    stretches: ['ex_str_cat_cow', 'ex_str_child'],
    badge: '深层核心四件套之一'
  },
  {
    id: 'multifidus',
    name: '多裂肌',
    latin: 'Musculi multifidi',
    en: 'Multifidus',
    layer: 'core',
    region: 'back',
    view: 'posterior',
    color: '#a855f7',
    position: { x: 0, y: 0.1, z: -0.16 },
    origin: '骶骨背面、所有腰椎乳突、胸椎横突、下4颈椎关节突',
    insertion: '跨越2-4个椎骨，止于所有椎骨的棘突',
    function: '深层节段稳定肌，提供脊柱微小节段间的抗剪切力，是防止腰椎间盘突出与腰肌劳损的第一道防线。',
    dysfunction: '长期久坐导致多裂肌萎缩脂肪化，失去节段保护后，大重量训练易引发小关节错位与闪腰。',
    sexualRelevance: '稳定腰骶关节，防止骨盆在屈伸动态中失稳产生坐骨神经压迫。',
    movementPattern: '抗旋转与脊柱节段稳定',
    exercises: ['ex_bird_dog', 'ex_bridge_short'],
    stretches: ['ex_str_cat_cow'],
    badge: '深层核心四件套之一'
  },

  // 胸肌与肩胛
  {
    id: 'pectoralis_major',
    name: '胸大肌',
    latin: 'Musculus pectoralis major',
    en: 'Pectoralis Major',
    layer: 'superficial',
    region: 'chest',
    view: 'anterior',
    color: '#10b981',
    position: { x: 0.18, y: 0.32, z: 0.15 },
    origin: '锁骨内侧半（锁骨头）、胸骨柄及第1-6肋软骨（胸肋头）',
    insertion: '肱骨大结节嵴',
    function: '肩关节水平内收、内收与内旋；负责所有前推与拥抱发力。',
    dysfunction: '胸大肌过度紧绷而上背肌群无力会导致典型的圆肩驼背（Upper Crossed Syndrome），压迫肩袖通道。',
    sexualRelevance: '提供长时间伏地推起与支撑上半身的强劲上肢耐力。',
    movementPattern: '水平推 (Horizontal Push)',
    exercises: ['ex_pushup_classic', 'ex_pushup_incline', 'ex_dips'],
    stretches: ['ex_str_doorway_chest'],
    badge: '推日主原动肌'
  },
  {
    id: 'pectoralis_minor',
    name: '胸小肌',
    latin: 'Musculus pectoralis minor',
    en: 'Pectoralis Minor',
    layer: 'core',
    region: 'chest',
    view: 'anterior',
    color: '#059669',
    position: { x: 0.22, y: 0.34, z: 0.13 },
    origin: '第3-5肋骨外侧面',
    insertion: '肩胛骨喙突',
    function: '拉肩胛骨向前下方；在用力吸气时协助提肋助吸气。',
    dysfunction: '久坐伏案使胸小肌严重挛缩，直接向前拉倾肩胛骨，压迫下方臂丛神经与锁骨下血管（胸廓出口综合征 TOS），引发手部发麻。',
    sexualRelevance: '维持开阔深长的呼吸容量，解除上半身神经血管压迫。',
    movementPattern: '肩胛稳定与下回旋',
    exercises: ['ex_pushup_plus'],
    stretches: ['ex_str_doorway_chest'],
    badge: '圆肩体态纠正关键'
  },
  {
    id: 'serratus_anterior',
    name: '前锯肌 (拳击手肌)',
    latin: 'Musculus serratus anterior',
    en: 'Serratus Anterior',
    layer: 'superficial',
    region: 'chest',
    view: 'both',
    color: '#14b8a6',
    position: { x: 0.26, y: 0.22, z: 0.12 },
    origin: '第1-9肋骨外面',
    insertion: '肩胛骨内侧缘及下角的前面',
    function: '肩胛骨前引（Protraction）与上回旋；将肩胛骨紧扣在胸壁上，防止翼状肩胛（Winged Scapula）。',
    dysfunction: '前锯肌失活会导致肩胛骨下角翘起（翼状肩胛），卧推时失去背部基底支撑，推举时肩峰撞击。',
    sexualRelevance: '增强上肢躯干协同抗推能力，打造鲨鱼线侧肋视觉美感。',
    movementPattern: '肩胛前引与推力终末强化',
    exercises: ['ex_pushup_plus', 'ex_handstand_hold'],
    stretches: ['ex_str_lat_child'],
    badge: '肩关节防撞装甲'
  },

  // 背部动力系统
  {
    id: 'latissimus_dorsi',
    name: '背阔肌',
    latin: 'Musculus latissimus dorsi',
    en: 'Latissimus Dorsi',
    layer: 'superficial',
    region: 'back',
    view: 'posterior',
    color: '#6366f1',
    position: { x: 0.22, y: 0.22, z: -0.12 },
    origin: '下6胸椎及全部腰椎棘突、骶正中嵴、髂嵴后部、胸腰筋膜',
    insertion: '肱骨小结节嵴',
    function: '肩关节内收、内旋与后伸；通过胸腰筋膜与对侧臀大肌构成著名的“后斜动力链”，传递全身扭矩。',
    dysfunction: '背阔肌短缩会限制双臂完全上举（肩屈不足），导致推举或倒立时过度反弓腰椎代偿。',
    sexualRelevance: '倒三角体格的核心肌群，在肢体拉动中提供强大的核心刚度传递。',
    movementPattern: '垂直拉与水平拉 (Pull)',
    exercises: ['ex_pullup_standard', 'ex_pullup_horiz', 'ex_row_single_arm'],
    stretches: ['ex_str_lat_child'],
    badge: '拉日主原动肌'
  },
  {
    id: 'trapezius',
    name: '斜方肌 (上/中/下束)',
    latin: 'Musculus trapezius',
    en: 'Trapezius (Upper, Middle, Lower)',
    layer: 'superficial',
    region: 'back',
    view: 'posterior',
    color: '#8b5cf6',
    position: { x: 0.16, y: 0.44, z: -0.12 },
    origin: '枕外隆凸、项韧带、第7颈椎至第12胸椎棘突',
    insertion: '锁骨外侧1/3、肩峰、肩胛冈',
    function: '上束提肩胛骨（耸肩）；中束后缩肩胛骨（展胸）；下束使肩胛骨下沉与上回旋，是肩峰减压的核心刹车皮。',
    dysfunction: '常见上束代偿过度肥厚（高低肩/颈痛），而下束严重无力，导致举手时无法下沉肩胛骨。',
    sexualRelevance: '消除紧张性肩颈头痛，改善颈动脉供血。',
    movementPattern: '肩胛后缩与下沉',
    exercises: ['ex_face_pull', 'ex_pullup_horiz'],
    stretches: ['ex_str_neck_trap'],
    badge: '开肩挺胸锚定点'
  },
  {
    id: 'erector_spinae',
    name: '竖脊肌',
    latin: 'Musculus erector spinae',
    en: 'Erector Spinae',
    layer: 'superficial',
    region: 'back',
    view: 'posterior',
    color: '#7c3aed',
    position: { x: 0.1, y: 0.15, z: -0.15 },
    origin: '骶骨背面、髂嵴后部、腰椎棘突及胸腰筋膜',
    insertion: '颈胸椎棘突与横突、肋角、颞骨乳突',
    function: '维持脊柱直立、防止前屈塌陷，是人体抗重力直立行走的钢索。',
    dysfunction: '臀大肌失忆时，竖脊肌会过度代偿后仰发力，导致竖脊肌下段常年板结僵硬。',
    sexualRelevance: '承托躯干反弓与支撑张力，消除腰酸乏力。',
    movementPattern: '脊柱抗屈曲 (Spinal Anti-Flexion)',
    exercises: ['ex_bridge_short', 'ex_rdl_single_leg'],
    stretches: ['ex_str_cat_cow', 'ex_str_child'],
    badge: '脊椎抗屈曲钢索'
  },

  // 肩部与手臂
  {
    id: 'deltoids',
    name: '三角肌 (前束/中束/后束)',
    latin: 'Musculus deltoideus',
    en: 'Deltoid (Anterior, Lateral, Posterior)',
    layer: 'superficial',
    region: 'shoulders',
    view: 'both',
    color: '#0ea5e9',
    position: { x: 0.38, y: 0.38, z: 0 },
    origin: '锁骨外侧1/3（前束）、肩峰（中束）、肩胛冈（后束）',
    insertion: '肱骨三角肌粗隆',
    function: '前束负责肩屈与推举；中束负责外展打造南瓜肩；后束负责水平外展与后伸，平衡前侧推力链。',
    dysfunction: '大部分人前束过度紧张发达，后束退化无力，加剧圆肩体态。',
    sexualRelevance: '提供多维立体上肢推举与防疲劳支撑力。',
    movementPattern: '垂直推与多维外展 (Push & Abduction)',
    exercises: ['ex_overhead_press', 'ex_lateral_raise', 'ex_face_pull'],
    stretches: ['ex_str_cross_body_shoulder'],
    badge: '肩关节三维装甲'
  },
  {
    id: 'triceps_brachii',
    name: '肱三头肌',
    latin: 'Musculus triceps brachii',
    en: 'Triceps Brachii',
    layer: 'superficial',
    region: 'arms',
    view: 'posterior',
    color: '#0284c7',
    position: { x: 0.42, y: 0.24, z: -0.06 },
    origin: '长头起自肩胛骨盂下结节；外侧头与内侧头起自肱骨背面',
    insertion: '尺骨鹰嘴',
    function: '强力伸肘关节；长头协助肩关节后伸与内收，占大臂肌肉体积的 60% 以上。',
    dysfunction: '长期缺乏推伸锁止导致肘肌腱炎或三头肌肌腱退行性变。',
    sexualRelevance: '俯卧支撑动作中的决定性臂力支撑柱。',
    movementPattern: '垂直推与肘伸 (Elbow Extension)',
    exercises: ['ex_dips', 'ex_pushup_diamond'],
    stretches: ['ex_str_overhead_triceps'],
    badge: '推力终末锁止'
  },
  {
    id: 'biceps_brachii',
    name: '肱二头肌',
    latin: 'Musculus biceps brachii',
    en: 'Biceps Brachii',
    layer: 'superficial',
    region: 'arms',
    view: 'anterior',
    color: '#06b6d4',
    position: { x: 0.40, y: 0.24, z: 0.08 },
    origin: '长头起自肩胛骨盂上结节；短头起自肩胛骨喙突',
    insertion: '桡骨粗隆',
    function: '屈肘关节、前臂旋后（手心向上翻），长头协同屈肩。',
    dysfunction: '长头肌腱在结节间沟易产生摩擦性肌腱炎（投掷或拉扯损伤）。',
    sexualRelevance: '肢体近端抓握与拉近控制力。',
    movementPattern: '肘屈与前臂旋后',
    exercises: ['ex_pullup_standard', 'ex_hammer_curl'],
    stretches: ['ex_str_biceps_wall'],
    badge: '拉力终端收束'
  },

  // 腹壁肌群
  {
    id: 'rectus_abdominis',
    name: '腹直肌',
    latin: 'Musculus rectus abdominis',
    en: 'Rectus Abdominis',
    layer: 'superficial',
    region: 'core',
    view: 'anterior',
    color: '#22c55e',
    position: { x: 0, y: 0.12, z: 0.18 },
    origin: '耻骨联合与耻骨结节',
    insertion: '第5-7肋软骨外面及胸骨剑突',
    function: '躯干屈曲（弯腰）、骨盆后倾，维持胸腹腔压力。',
    dysfunction: '过度疯狂练卷腹会导致胸椎后凸加重，若缺乏后侧链抗衡会导致骨盆过度后倾平背体态。',
    sexualRelevance: '协同腹横肌稳定骨盆前向位置，传递屈伸动能。',
    movementPattern: '躯干屈曲 / 悬垂举腿 (Trunk Flexion)',
    exercises: ['ex_leg_raise', 'ex_plank'],
    stretches: ['ex_str_cobra'],
    badge: '体表腹肌图腾'
  },
  {
    id: 'obliques',
    name: '腹内外斜肌',
    latin: 'Musculi obliqui abdominis',
    en: 'Internal & External Obliques',
    layer: 'superficial',
    region: 'core',
    view: 'both',
    color: '#84cc16',
    position: { x: 0.2, y: 0.08, z: 0.12 },
    origin: '下8肋骨外面（外斜肌）；胸腰筋膜、髂嵴（内斜肌）',
    insertion: '髂嵴、腹白线、耻骨结节',
    function: '负责躯干侧屈与对侧/同侧旋转；在抗旋转训练中防止躯干被扭矩带偏。',
    dysfunction: '单侧肌力失衡会导致骨盆旋转与脊柱假性侧弯。',
    sexualRelevance: '旋转发力与多角度骨盆侧向控制的中枢。',
    movementPattern: '旋转与抗旋转 (Rotation & Anti-Rotation)',
    exercises: ['ex_russian_twist', 'ex_side_plank'],
    stretches: ['ex_str_seated_twist'],
    badge: '旋转力矩绞盘'
  },

  // 骨盆、臀部与下肢
  {
    id: 'gluteus_maximus',
    name: '臀大肌',
    latin: 'Musculus gluteus maximus',
    en: 'Gluteus Maximus',
    layer: 'superficial',
    region: 'glutes',
    view: 'posterior',
    color: '#f97316',
    position: { x: 0.18, y: -0.18, z: -0.16 },
    origin: '髂骨翼外面后部、骶骨及尾骨背面、骶结节韧带',
    insertion: '髂胫束、股骨臀肌粗隆',
    function: '人体体积最大、力量最强的单一肌肉；负责强力伸髋、骨盆后倾与外旋，是奔跑、起跳与骨盆顶送的原动力。',
    dysfunction: '久坐引发“臀肌失忆症”（Gluteal Amnesia），下背和膝盖全面代偿受损。',
    sexualRelevance: '强有力的髋伸肌群是所有下肢运动与骨盆前后运动的力量之源。',
    movementPattern: '髋铰链 / 髋伸展 (Hip Hinge & Extension)',
    exercises: ['ex_glute_bridge', 'ex_squat_bodyweight', 'ex_rdl_single_leg'],
    stretches: ['ex_str_pigeon', 'ex_str_figure_four'],
    badge: '动力链黄金原动机'
  },
  {
    id: 'gluteus_medius',
    name: '臀中肌',
    latin: 'Musculus gluteus medius',
    en: 'Gluteus Medius',
    layer: 'superficial',
    region: 'glutes',
    view: 'posterior',
    color: '#fb923c',
    position: { x: 0.28, y: -0.1, z: -0.1 },
    origin: '髂骨翼外面',
    insertion: '股骨大转子外侧面',
    function: '髋外展、骨盆额状面稳定；单腿站立时防止对侧骨盆下垂（Trendelenburg 征），保护膝关节免受内扣剪切力。',
    dysfunction: '臀中肌无力会导致深蹲跑步时严重“膝内扣”（Knee Valgus），前交叉韧带与半月板承受毁灭性扭矩。',
    sexualRelevance: '维持站立与对抗姿态下骨盆平衡，防止髋关节扭转损伤。',
    movementPattern: '单侧稳定与髋外展 (Abduction & Stability)',
    exercises: ['ex_clamshell', 'ex_squat_bulgarian'],
    stretches: ['ex_str_pigeon'],
    badge: '骨盆防晃稳定器'
  },
  {
    id: 'iliopsoas',
    name: '髂腰肌 (腰大肌 + 髂肌)',
    latin: 'Musculus iliopsoas',
    en: 'Iliopsoas (Psoas major & Iliacus)',
    layer: 'core',
    region: 'pelvis',
    view: 'anterior',
    color: '#ea580c',
    position: { x: 0.12, y: -0.08, z: 0.06 },
    origin: '第12胸椎及第1-5腰椎椎体侧面（腰大肌）；髂窝（髂肌）',
    insertion: '股骨小转子',
    function: '主要屈髋肌；近固定时使大腿屈并微外旋；远固定时使骨盆前倾并协助躯干前屈。',
    dysfunction: '现代人久坐的万恶之源：长期处于缩短位导致过度痉挛挛缩，将腰椎向前拉扯，产生不可逆的骨盆前倾与慢性下背痛。必须每日重点拉伸！',
    sexualRelevance: '连接脊柱与下肢的深层肌肉，过度紧缩会压迫盆腔神经丛并限制髋关节伸展。',
    movementPattern: '屈髋主力与骨盆前向力矩',
    exercises: ['ex_leg_raise'],
    stretches: ['ex_str_couch_lunge'],
    badge: '久坐松解头号目标'
  },
  {
    id: 'adductors',
    name: '髋内收肌群 (大收肌/长收肌/耻骨肌)',
    latin: 'Musculi adductores femoris',
    en: 'Adductor Group',
    layer: 'superficial',
    region: 'legs',
    view: 'anterior',
    color: '#e11d48',
    position: { x: 0.08, y: -0.42, z: 0.08 },
    origin: '耻骨下支、坐骨支及坐骨结节',
    insertion: '股骨粗线内侧唇及内上髁（收肌结节）',
    function: '髋关节强力内收、协助屈髋或伸髋，与骨盆底肌群在筋膜解剖学上紧密相连。',
    dysfunction: '内收肌过紧会限制髋外展外旋，把膝盖往内拽，引发股骨内旋综合征。',
    sexualRelevance: '与盆底肌协同形成盆底外周吊床，松解内收肌是释放慢性盆底肌痉挛的必由之路。',
    movementPattern: '髋内收与骨盆地基稳定',
    exercises: ['ex_squat_sumo', 'ex_clamshell'],
    stretches: ['ex_str_frog', 'ex_str_butterfly'],
    badge: '骨盆内侧底座'
  },
  {
    id: 'piriformis',
    name: '梨状肌 (深层臀髋外旋肌)',
    latin: 'Musculus piriformis',
    en: 'Piriformis',
    layer: 'deep',
    region: 'hips',
    view: 'posterior',
    color: '#ec4899',
    position: { x: 0.12, y: -0.22, z: -0.12 },
    origin: '第2-4骶前孔外侧的骶骨前面',
    insertion: '股骨大转子尖端及后上缘',
    function: '髋关节主要外旋肌，屈髋时协助髋外展，对股骨头在髋臼内的中心化起关键稳定作用。',
    dysfunction: '梨状肌综合征：坐骨神经与阴部神经穿经此肌裂孔，长期久坐紧张直接卡压神经，导致下肢麻痛及会阴区钝痛。',
    compensation: '久坐骨盆前倾或骨盆旋转时过度代偿，引发深层臀肌压痛。',
    sexualRelevance: '紧邻阴部神经与盆底血管网通道，梨状肌高张力痉挛直接阻碍盆腔深层动静脉回流。',
    movementPattern: '髋外旋、髋关节深层稳定',
    exercises: ['ex_glute_bridge', 'ex_clamshell'],
    stretches: ['ex_str_pigeon'],
    badge: '神经血管咽喉要道'
  },
  {
    id: 'quadriceps',
    name: '股四头肌 (直肌/外侧/中间/内侧肌)',
    latin: 'Musculus quadriceps femoris',
    en: 'Quadriceps',
    layer: 'superficial',
    region: 'legs',
    view: 'anterior',
    color: '#eab308',
    position: { x: 0.16, y: -0.5, z: 0.14 },
    origin: '股直肌起自髂前下棘；股内/外/中间肌起自股骨干各面',
    insertion: '经髌骨与髌韧带止于胫骨粗隆',
    function: '强有力的伸膝肌群；股直肌同时跨髋关节协同屈髋。承载人体下肢自重与大负荷下蹲的最坚实底座。',
    dysfunction: '股外侧肌过度紧张而股内侧肌（VMO）无力会导致髌骨运动轨迹外倾，磨损髌骨软骨（髌骨软化症）。',
    sexualRelevance: '长时间支撑下肢体位、提供大肌群代谢内分泌刺激的基石。',
    movementPattern: '双腿蹲 / 单腿蹲 (Squat)',
    exercises: ['ex_squat_bodyweight', 'ex_squat_bulgarian'],
    stretches: ['ex_str_quad_standing'],
    badge: '下肢承重立柱'
  },
  {
    id: 'hamstrings',
    name: '腘绳肌 (股二头肌/半腱肌/半膜肌)',
    latin: 'Musculi ischiocrurales',
    en: 'Hamstrings',
    layer: 'superficial',
    region: 'legs',
    view: 'posterior',
    color: '#f59e0b',
    position: { x: 0.16, y: -0.52, z: -0.14 },
    origin: '坐骨结节（股二头肌短头起自股骨粗线外侧唇）',
    insertion: '腓骨头、胫骨内侧髁',
    function: '强力屈膝与协同伸髋，减速下肢前摆，是人体后侧动力链（Posterior Chain）的发动机。',
    dysfunction: '腘绳肌过紧会下拉坐骨结节导致骨盆后倾平背；或在硬拉弯腰时过度紧绷代偿腰椎。',
    sexualRelevance: '与臀肌紧密配合完成骨盆与大腿后拉动作。',
    movementPattern: '髋铰链与膝屈 (Hinge & Leg Curl)',
    exercises: ['ex_rdl_single_leg'],
    stretches: ['ex_str_hamstring_standing'],
    badge: '后侧链强力发动机'
  },
  {
    id: 'calves',
    name: '小腿肌群 (腓肠肌 / 比目鱼肌)',
    latin: 'Musculus triceps surae',
    en: 'Calf Muscles (Gastrocnemius & Soleus)',
    layer: 'superficial',
    region: 'legs',
    view: 'posterior',
    color: '#d97706',
    position: { x: 0.14, y: -0.82, z: -0.1 },
    origin: '股骨内/外侧髁后面（腓肠肌）；胫腓骨上端后面（比目鱼肌）',
    insertion: '跟骨结节（跟腱）',
    function: '踝关节跖屈（踮脚）、屈膝；被称为人体的“第二心脏”，强力挤压下肢静脉丛促进静脉血逆重力回流心脏。',
    dysfunction: '踝关节背屈活动度受限（小腿过紧）会导致深蹲时脚跟离地、前倾代偿。',
    sexualRelevance: '强化全身外周微循环与静脉回流效率，维持持久有氧输出。',
    movementPattern: '踝跖屈 (Plantar Flexion)',
    exercises: ['ex_calf_raise', 'ex_jump_rope'],
    stretches: ['ex_str_calf_wall'],
    badge: '下肢第二心脏泵'
  }
];

// ----------------------------------------------------------------------------
// 3. 动作库 (EXERCISE_LIBRARY: 覆盖推、拉、腿臀、深层核心、盆底肌与专业拉伸)
// ----------------------------------------------------------------------------
export const EXERCISE_LIBRARY = [
  // 三分化 A · 推 (Push)
  {
    id: 'ex_pushup_classic',
    name: '标准俯卧撑 (Push-up)',
    targetMuscleId: 'pectoralis_major',
    secondaryMuscleId: 'triceps_brachii',
    defaultSec: 40,
    restSec: 25,
    cues: '核心收紧如铁板，下落至胸口轻触地面，大臂与躯干夹角约 45 度，推起时完全锁止。',
    pattern: '水平推',
    category: 'push'
  },
  {
    id: 'ex_pushup_incline',
    name: '上斜俯卧撑 (Incline Push-up)',
    targetMuscleId: 'pectoralis_major',
    secondaryMuscleId: 'deltoids',
    defaultSec: 45,
    restSec: 20,
    cues: '双手撑在凳面或高位，下落受控，重点刺激胸大肌下缘与上肢稳定力矩。',
    pattern: '上斜推',
    category: 'push'
  },
  {
    id: 'ex_dips',
    name: '双杠 / 凳上臂屈伸 (Dips)',
    targetMuscleId: 'triceps_brachii',
    secondaryMuscleId: 'pectoralis_major',
    defaultSec: 35,
    restSec: 30,
    cues: '屈肘下落至大臂与地面平行，躯干微前倾，推起时集中收紧肱三头肌。',
    pattern: '垂直推',
    category: 'push'
  },
  {
    id: 'ex_overhead_press',
    name: '自重倒立撑 / 顶峰俯卧撑 (Pike Push-up)',
    targetMuscleId: 'deltoids',
    secondaryMuscleId: 'triceps_brachii',
    defaultSec: 35,
    restSec: 30,
    cues: '臀部高高抬起呈倒 V 字，头部在双手前方下落，垂直推起激活三角肌前中束。',
    pattern: '垂直推',
    category: 'push'
  },
  {
    id: 'ex_lateral_raise',
    name: '哑铃/弹力带侧平举 (Lateral Raise)',
    targetMuscleId: 'deltoids',
    secondaryMuscleId: 'trapezius',
    defaultSec: 40,
    restSec: 20,
    cues: '沉肩不要耸肩，肘部微屈带动手臂平举至水平位，感受三角肌中束灼烧感。',
    pattern: '肩外展',
    category: 'push'
  },
  {
    id: 'ex_pushup_diamond',
    name: '窄距钻石俯卧撑 (Diamond Push-up)',
    targetMuscleId: 'triceps_brachii',
    secondaryMuscleId: 'pectoralis_major',
    defaultSec: 30,
    restSec: 25,
    cues: '双手食指与大拇指相触构成菱形，集中将推力转移至肱三头肌内侧与长头。',
    pattern: '臂力推伸',
    category: 'push'
  },
  {
    id: 'ex_pushup_plus',
    name: '前锯肌俯卧撑推进 (Push-up Plus)',
    targetMuscleId: 'serratus_anterior',
    secondaryMuscleId: 'pectoralis_minor',
    defaultSec: 35,
    restSec: 15,
    cues: '在俯卧撑最高点，手臂伸直不屈，纯粹靠肩胛骨用力前引含胸将后背拱起，激活前锯肌。',
    pattern: '肩胛前引防伤',
    category: 'push'
  },

  // 三分化 B · 拉 (Pull)
  {
    id: 'ex_pullup_standard',
    name: '标准正手引体向上 (Pull-up)',
    targetMuscleId: 'latissimus_dorsi',
    secondaryMuscleId: 'biceps_brachii',
    defaultSec: 35,
    restSec: 35,
    cues: '沉肩起动，下巴过杠，在顶峰挤压背阔肌与大圆肌，下放全程受控不借惯性。',
    pattern: '垂直拉',
    category: 'pull'
  },
  {
    id: 'ex_pullup_horiz',
    name: '水平引体向上 / 澳洲划船 (Inverted Row)',
    targetMuscleId: 'latissimus_dorsi',
    secondaryMuscleId: 'trapezius',
    defaultSec: 40,
    restSec: 25,
    cues: '握住杠铃或桌沿，脚跟着地保持全身笔直，拉至胸骨触碰，肩胛骨在顶峰充分后缩下沉。',
    pattern: '水平拉',
    category: 'pull'
  },
  {
    id: 'ex_row_single_arm',
    name: '单臂俯身划船 (Single Arm Row)',
    targetMuscleId: 'latissimus_dorsi',
    secondaryMuscleId: 'rhomboids',
    defaultSec: 40,
    restSec: 20,
    cues: '背部挺直与地面平行，手肘贴近身体向臀部方向拉起，顶峰后缩肩胛骨。',
    pattern: '水平拉',
    category: 'pull'
  },
  {
    id: 'ex_face_pull',
    name: '面拉纠正训练 (Face Pull)',
    targetMuscleId: 'trapezius',
    secondaryMuscleId: 'deltoids',
    defaultSec: 45,
    restSec: 20,
    cues: '将弹力带或绳索向面部鼻梁拉动，同时做肩关节外旋（做展示二头肌动作），强化下斜方肌与冈下肌。',
    pattern: '肩外旋与肩胛下沉',
    category: 'pull'
  },
  {
    id: 'ex_hammer_curl',
    name: '锤式弯举 (Hammer Curl)',
    targetMuscleId: 'biceps_brachii',
    secondaryMuscleId: 'forearms',
    defaultSec: 40,
    restSec: 20,
    cues: '掌心相对掌背朝外，肘部固定在大臂侧面，强化肱肌、肱桡肌与二头肌外侧。',
    pattern: '肘屈力量',
    category: 'pull'
  },

  // 三分化 C · 腿与骨盆 (Legs & Pelvic Core)
  {
    id: 'ex_squat_bodyweight',
    name: '徒手深蹲 (Bodyweight Squat)',
    targetMuscleId: 'quadriceps',
    secondaryMuscleId: 'gluteus_maximus',
    defaultSec: 45,
    restSec: 25,
    cues: '双脚略宽于肩，膝盖与脚尖同向，臀部向后下坐至大腿低于水平面，脚跟紧贴地面。',
    pattern: '双腿蹲',
    category: 'legs'
  },
  {
    id: 'ex_squat_bulgarian',
    name: '保加利亚分腿蹲 (Bulgarian Split Squat)',
    targetMuscleId: 'quadriceps',
    secondaryMuscleId: 'gluteus_medius',
    defaultSec: 45,
    restSec: 25,
    cues: '单脚后搭在长凳上，前腿下蹲至大腿水平，躯干微前倾，强力激活单侧臀肌与股四头肌。',
    pattern: '单侧下蹲',
    category: 'legs'
  },
  {
    id: 'ex_rdl_single_leg',
    name: '单腿罗马尼亚硬拉 (Single Leg RDL)',
    targetMuscleId: 'hamstrings',
    secondaryMuscleId: 'gluteus_maximus',
    defaultSec: 40,
    restSec: 25,
    cues: '支撑腿膝盖微屈，以髋关节为折叠铰链，后腿沿水平线向后伸展，骨盆绝不翻转。',
    pattern: '髋铰链',
    category: 'legs'
  },
  {
    id: 'ex_squat_sumo',
    name: '相扑宽距深蹲 (Sumo Squat)',
    targetMuscleId: 'adductors',
    secondaryMuscleId: 'gluteus_maximus',
    defaultSec: 45,
    restSec: 20,
    cues: '超宽站距，脚尖外展 45 度，直上直下深蹲，大幅度激活髋内收肌群与盆底底托。',
    pattern: '宽距髋伸',
    category: 'legs'
  },
  {
    id: 'ex_calf_raise',
    name: '单腿站姿提踵 (Calf Raise)',
    targetMuscleId: 'calves',
    secondaryMuscleId: 'soleus',
    defaultSec: 45,
    restSec: 20,
    cues: '前脚掌站在台阶边缘，脚跟下沉深拉伸，顶峰全力踮起维持 1.5 秒，挤压下肢静脉泵。',
    pattern: '踝跖屈第二心脏',
    category: 'legs'
  },
  {
    id: 'ex_clamshell',
    name: '侧卧蚌式开合 (Clamshell)',
    targetMuscleId: 'gluteus_medius',
    secondaryMuscleId: 'pelvic_floor',
    defaultSec: 40,
    restSec: 15,
    cues: '屈膝侧卧双脚并拢，骨盆保持垂直不后翻，膝盖如贝壳般展开，孤立轰击臀中肌。',
    pattern: '髋外展外旋',
    category: 'legs'
  },

  // 深层核心与盆底专训
  {
    id: 'ex_kegel_hold',
    name: '凯格尔慢肌持久持握 (Kegel Slow Hold)',
    targetMuscleId: 'pelvic_floor',
    secondaryMuscleId: 'transversus_abdominis',
    defaultSec: 35,
    restSec: 15,
    cues: '呼气时深提肛门与尿道括约肌向腹腔深处收拢，维持 6 秒高压紧缩，吸气平复放松 4 秒，严禁臀部和腹肌代偿。',
    pattern: '盆底泵血',
    category: 'pelvic'
  },
  {
    id: 'ex_kegel_pulse',
    name: '凯格尔快肌快速点射 (Kegel Rapid Pulse)',
    targetMuscleId: 'pelvic_floor',
    secondaryMuscleId: 'bulbospongiosus',
    defaultSec: 30,
    restSec: 15,
    cues: '以 1 秒 1 次的高频快速收缩与完全舒张，激活 II 型快肌纤维，强化瞬间闭合反射与射精控制力。',
    pattern: '盆底爆发',
    category: 'pelvic'
  },
  {
    id: 'ex_glute_bridge',
    name: '单腿臀桥与顶峰提肛',
    targetMuscleId: 'gluteus_maximus',
    secondaryMuscleId: 'pelvic_floor',
    defaultSec: 40,
    restSec: 20,
    cues: '脚跟蹬地挺起髋部至膝髋肩成一条直线，顶峰收缩臀大肌同时伴随深层凯格尔提拉 2 秒。',
    pattern: '髋铰链与盆底',
    category: 'pelvic'
  },
  {
    id: 'ex_vacuum',
    name: '腹部真空抽吸 (Stomach Vacuum)',
    targetMuscleId: 'transversus_abdominis',
    secondaryMuscleId: 'diaphragm',
    defaultSec: 25,
    restSec: 15,
    cues: '将肺部气体完全吐空，屏住呼吸同时用力将肚脐向脊柱和肋骨下方内吸，紧锁腹横肌。',
    pattern: '深层核心腹压',
    category: 'core'
  },
  {
    id: 'ex_dead_bug',
    name: '死虫子核心抗伸展 (Dead Bug)',
    targetMuscleId: 'transversus_abdominis',
    secondaryMuscleId: 'multifidus',
    defaultSec: 45,
    restSec: 20,
    cues: '平躺下背部紧贴地面不留缝隙，对侧手脚缓慢下落至贴近地面，腰椎严禁拱起。',
    pattern: '抗伸展',
    category: 'core'
  },
  {
    id: 'ex_bird_dog',
    name: '四足鸟狗式 (Bird Dog)',
    targetMuscleId: 'multifidus',
    secondaryMuscleId: 'gluteus_maximus',
    defaultSec: 45,
    restSec: 20,
    cues: '四足跪姿，对侧手臂与后腿缓慢沿水平线伸展，骨盆保持绝对水平，感受多裂肌节段锁定。',
    pattern: '抗旋转与脊柱稳定',
    category: 'core'
  },
  {
    id: 'ex_leg_raise',
    name: '悬垂/仰卧屈膝举腿 (Leg Raise)',
    targetMuscleId: 'rectus_abdominis',
    secondaryMuscleId: 'iliopsoas',
    defaultSec: 35,
    restSec: 20,
    cues: '双手固定，不借晃动惯性，利用下腹和骨盆后倾将双腿提至胸前，缓慢下放。',
    pattern: '躯干屈曲',
    category: 'core'
  },
  {
    id: 'ex_side_plank',
    name: '侧支撑举髋 (Side Plank Hip Lift)',
    targetMuscleId: 'obliques',
    secondaryMuscleId: 'gluteus_medius',
    defaultSec: 35,
    restSec: 15,
    cues: '单肘撑地身体成一条直线，髋部下沉触地后强力上挺至最高点，强化侧腹与对侧臀中肌。',
    pattern: '抗侧屈',
    category: 'core'
  },

  // 动态热身 (Dynamic Warm-up)
  {
    id: 'ex_warm_jumping_jacks',
    name: '轻盈开合跳 (Jumping Jacks)',
    targetMuscleId: 'calves',
    secondaryMuscleId: 'deltoids',
    defaultSec: 45,
    restSec: 15,
    cues: '前脚掌着地轻盈弹跳，核心微收，迅速提升体温与心脏每搏输出量。',
    pattern: '全身神经激活',
    category: 'warmup'
  },
  {
    id: 'ex_warm_greatest_stretch',
    name: '世界最伟大拉伸步 (World\'s Greatest Stretch)',
    targetMuscleId: 'iliopsoas',
    secondaryMuscleId: 'thoracic',
    defaultSec: 50,
    restSec: 15,
    cues: '大弓箭步下沉屈髋，同侧手臂向天空旋转展胸，同时打开髋关节与胸椎灵活性。',
    pattern: '多关节链条激活',
    category: 'warmup'
  },
  {
    id: 'ex_warm_cat_cow',
    name: '四足猫牛式脊柱波浪 (Cat-Cow Flow)',
    targetMuscleId: 'erector_spinae',
    secondaryMuscleId: 'rectus_abdominis',
    defaultSec: 45,
    restSec: 10,
    cues: '吸气沉腰抬头展胸，呼气拱背低头收腹，逐节润滑脊椎小关节。',
    pattern: '脊柱活动度',
    category: 'warmup'
  },

  // 专业拉伸与柔韧性 (Stretching & Mobility)
  {
    id: 'ex_str_frog',
    name: '青蛙趴骨盆底与内收肌拉伸 (Frog Stretch)',
    targetMuscleId: 'pelvic_floor',
    secondaryMuscleId: 'adductors',
    defaultSec: 45,
    restSec: 15,
    cues: '双膝尽最大幅度打开跪在瑜伽垫上，小腿与大腿成90度，臀部缓慢向后坐，深长呼气彻底释放骨盆底过度张力。',
    pattern: '盆底深层被动松解',
    category: 'stretch'
  },
  {
    id: 'ex_str_pigeon',
    name: '鸽子式臀大肌与梨状肌拉伸 (Pigeon Stretch)',
    targetMuscleId: 'gluteus_maximus',
    secondaryMuscleId: 'piriformis',
    defaultSec: 45,
    restSec: 15,
    cues: '前腿屈膝横放在身前，后腿完全伸直贴地，上身缓慢向前俯卧，深长呼吸释放臀深层梨状肌，缓解坐骨神经压迫。',
    pattern: '臀外旋深层延展',
    category: 'stretch'
  },
  {
    id: 'ex_str_couch_lunge',
    name: '龙步髂腰肌深度拉伸 (Couch Lunge Stretch)',
    targetMuscleId: 'iliopsoas',
    secondaryMuscleId: 'quadriceps',
    defaultSec: 40,
    restSec: 15,
    cues: '低位弓箭步，后脚背贴地，骨盆做轻微后倾，将重心向前下方推移，彻底逆转久坐骨盆前倾。',
    pattern: '屈髋肌解痉',
    category: 'stretch'
  },
  {
    id: 'ex_str_doorway_chest',
    name: '门框胸大肌与胸小肌拉伸 (Doorway Chest Stretch)',
    targetMuscleId: 'pectoralis_major',
    secondaryMuscleId: 'pectoralis_minor',
    defaultSec: 40,
    restSec: 15,
    cues: '手臂小臂贴住门框成 90 度，身体向前迈步微转向对侧，感受胸前大束与深层小肌的深层拉伸，纠正圆肩。',
    pattern: '开胸解压',
    category: 'stretch'
  },
  {
    id: 'ex_str_lat_child',
    name: '婴儿式背阔肌舒展 (Child\'s Pose Lat Stretch)',
    targetMuscleId: 'latissimus_dorsi',
    secondaryMuscleId: 'erector_spinae',
    defaultSec: 45,
    restSec: 15,
    cues: '臀部坐向脚跟，双臂尽可能向前延展爬行，身体向侧方轻微倾斜拉伸侧背与下腰。',
    pattern: '背部肌筋膜放松',
    category: 'stretch'
  },
  {
    id: 'ex_str_hamstring_standing',
    name: '站姿/坐姿腘绳肌后侧链拉伸 (Hamstring Stretch)',
    targetMuscleId: 'hamstrings',
    secondaryMuscleId: 'calves',
    defaultSec: 40,
    restSec: 15,
    cues: '脚跟着地勾脚尖，背部保持笔直向前俯身折叠髋关节，膝盖微屈不锁死，深长呼气感受大腿后侧拉伸。',
    pattern: '后侧链延展',
    category: 'stretch'
  },
  {
    id: 'ex_str_quad_standing',
    name: '站姿股四头肌拉伸 (Standing Quad Stretch)',
    targetMuscleId: 'quadriceps',
    secondaryMuscleId: 'iliopsoas',
    defaultSec: 35,
    restSec: 15,
    cues: '单手扶墙，另一手抓同侧脚踝贴近臀部，双膝并拢，微收腹防止骨盆前倾，感受大腿前侧肌肉延展。',
    pattern: '大腿前侧伸展',
    category: 'stretch'
  }
];

// ----------------------------------------------------------------------------
// 4. 预设科学训练套组 (PRESET_ROUTINES: 涵盖三分化 PPL、核心盆底、囚徒、热身与拉伸)
// ----------------------------------------------------------------------------
export const PRESET_ROUTINES = [
  // 经典三分化体系
  {
    id: 'routine_ppl_push',
    name: '三分化 A · 经典推日 (Push Day)',
    en: 'Push Day: Chest, Shoulders & Triceps',
    badge: '三分化动力链',
    category: 'ppl',
    durationTotalSec: 720, // 12 分钟
    desc: '聚焦水平推、垂直推与肘伸肌群（胸大肌、三角肌前中束、肱三头肌），构建厚实胸廓与立体肩甲。',
    exercises: [
      { exerciseId: 'ex_pushup_classic', sec: 40, rest: 25 },
      { exerciseId: 'ex_overhead_press', sec: 35, rest: 30 },
      { exerciseId: 'ex_pushup_incline', sec: 45, rest: 20 },
      { exerciseId: 'ex_dips', sec: 35, rest: 30 },
      { exerciseId: 'ex_lateral_raise', sec: 40, rest: 20 },
      { exerciseId: 'ex_pushup_diamond', sec: 30, rest: 25 },
      { exerciseId: 'ex_pushup_plus', sec: 35, rest: 0 }
    ]
  },
  {
    id: 'routine_ppl_pull',
    name: '三分化 B · 经典拉日 (Pull Day)',
    en: 'Pull Day: Back, Rear Delts & Biceps',
    badge: '三分化动力链',
    category: 'ppl',
    durationTotalSec: 700, // 约 11.6 分钟
    desc: '强力激活后侧上肢动力链：背阔肌大V形开背、斜方肌中下束挺胸开肩、三角肌后束与肱二头肌深度收束。',
    exercises: [
      { exerciseId: 'ex_pullup_standard', sec: 35, rest: 35 },
      { exerciseId: 'ex_pullup_horiz', sec: 40, rest: 25 },
      { exerciseId: 'ex_row_single_arm', sec: 40, rest: 20 },
      { exerciseId: 'ex_face_pull', sec: 45, rest: 20 },
      { exerciseId: 'ex_hammer_curl', sec: 40, rest: 20 },
      { exerciseId: 'ex_pullup_horiz', sec: 35, rest: 25 },
      { exerciseId: 'ex_pullup_standard', sec: 30, rest: 0 }
    ]
  },
  {
    id: 'routine_ppl_legs_pelvic',
    name: '三分化 C · 腿臀与骨盆核心日 (Legs & Pelvic)',
    en: 'Legs & Pelvic Core: Quads, Glutes & Floor',
    badge: '三分化动力链',
    category: 'ppl',
    durationTotalSec: 750, // 12.5 分钟
    desc: '下肢原动机与深层骨盆底托的强力结合：股四头肌双腿/单侧蹲，后侧腘绳肌铰链，配合单腿臀桥与凯格尔提肛。',
    exercises: [
      { exerciseId: 'ex_squat_bodyweight', sec: 45, rest: 25 },
      { exerciseId: 'ex_squat_bulgarian', sec: 45, rest: 25 },
      { exerciseId: 'ex_rdl_single_leg', sec: 40, rest: 25 },
      { exerciseId: 'ex_squat_sumo', sec: 45, rest: 20 },
      { exerciseId: 'ex_glute_bridge', sec: 40, rest: 20 },
      { exerciseId: 'ex_kegel_hold', sec: 35, rest: 15 },
      { exerciseId: 'ex_calf_raise', sec: 45, rest: 0 }
    ]
  },

  // 核心与盆底专训
  {
    id: 'routine_core_deep_four',
    name: '深层核心四件套唤醒方案',
    en: 'Deep Core 4-Pillar Awakening',
    badge: '脊柱与腹内压中枢',
    category: 'core',
    durationTotalSec: 460, // 约 7.6 分钟
    desc: '专门针对腹横肌、多裂肌、膈肌与盆底肌的医学级唤醒链条，为腰椎提供天然坚甲，激活腹内高压容器。',
    exercises: [
      { exerciseId: 'ex_vacuum', sec: 30, rest: 15 },
      { exerciseId: 'ex_dead_bug', sec: 45, rest: 20 },
      { exerciseId: 'ex_bird_dog', sec: 45, rest: 20 },
      { exerciseId: 'ex_kegel_hold', sec: 35, rest: 15 },
      { exerciseId: 'ex_glute_bridge', sec: 45, rest: 20 },
      { exerciseId: 'ex_vacuum', sec: 30, rest: 15 },
      { exerciseId: 'ex_dead_bug', sec: 45, rest: 20 },
      { exerciseId: 'ex_kegel_pulse', sec: 35, rest: 0 }
    ]
  },
  {
    id: 'routine_pelvic_bloodflow',
    name: '盆底肌血流爆发与持久控制',
    en: 'Pelvic Vascular & Endurance Matrix',
    badge: '性能力循证进阶',
    category: 'core',
    durationTotalSec: 540, // 9 分钟
    desc: '严格遵循 Dorey 2005 经典 RCT 与 2025 年 76 项范围综述规范，结合快慢肌纤维交替训练与单腿髋伸，提升海绵体静脉闭合压强。',
    exercises: [
      { exerciseId: 'ex_kegel_hold', sec: 40, rest: 15 },
      { exerciseId: 'ex_kegel_pulse', sec: 35, rest: 15 },
      { exerciseId: 'ex_glute_bridge', sec: 45, rest: 20 },
      { exerciseId: 'ex_kegel_hold', sec: 40, rest: 15 },
      { exerciseId: 'ex_dead_bug', sec: 45, rest: 20 },
      { exerciseId: 'ex_kegel_pulse', sec: 40, rest: 15 },
      { exerciseId: 'ex_glute_bridge', sec: 45, rest: 20 },
      { exerciseId: 'ex_kegel_hold', sec: 40, rest: 0 }
    ]
  },

  // 囚徒六艺自重进阶
  {
    id: 'routine_convict_chain',
    name: '囚徒六艺基础进阶链',
    en: 'Convict Conditioning Big Six Foundation',
    badge: '高力矩自重经典',
    category: 'convict',
    durationTotalSec: 680, // 约 11.3 分钟
    desc: '以自身体重为器械，沿着动作模式阶梯逐步放大骨骼力矩，兼顾关节柔韧与深层神经肌肉募集。',
    exercises: [
      { exerciseId: 'ex_pushup_classic', sec: 45, rest: 30 },
      { exerciseId: 'ex_squat_bodyweight', sec: 50, rest: 30 },
      { exerciseId: 'ex_pullup_horiz', sec: 45, rest: 30 },
      { exerciseId: 'ex_leg_raise', sec: 40, rest: 25 },
      { exerciseId: 'ex_glute_bridge', sec: 40, rest: 25 },
      { exerciseId: 'ex_pushup_classic', sec: 45, rest: 30 },
      { exerciseId: 'ex_overhead_press', sec: 30, rest: 0 }
    ]
  },

  // 热身与拉伸专项
  {
    id: 'routine_warmup_flow',
    name: '运动前动态热身与关节激活',
    en: 'Pre-Workout Dynamic Mobility & Warm-up',
    badge: '防伤神经激活',
    category: 'mobility',
    durationTotalSec: 360, // 6 分钟
    desc: '训练前严禁静止死拉！通过开合跳、世界最伟大拉伸、猫牛式波浪迅速升温滑液，激活肩袖与骨盆核心。',
    exercises: [
      { exerciseId: 'ex_warm_jumping_jacks', sec: 45, rest: 15 },
      { exerciseId: 'ex_warm_greatest_stretch', sec: 50, rest: 15 },
      { exerciseId: 'ex_warm_cat_cow', sec: 45, rest: 10 },
      { exerciseId: 'ex_warm_jumping_jacks', sec: 45, rest: 15 },
      { exerciseId: 'ex_warm_greatest_stretch', sec: 50, rest: 0 }
    ]
  },
  {
    id: 'routine_deep_stretch_flow',
    name: '运动后肌筋膜深度拉伸与骨盆放松',
    en: 'Post-Workout Deep Fascial Stretch & Pelvic Release',
    badge: '肌筋膜深层解痉',
    category: 'mobility',
    durationTotalSec: 580, // 约 9.6 分钟
    desc: '训练后的黄金拉伸窗口：青蛙趴彻底释放盆底过度张力、鸽子式松解梨状肌释放坐骨神经、龙步逆转髂腰肌紧缩。',
    exercises: [
      { exerciseId: 'ex_str_frog', sec: 45, rest: 15 },
      { exerciseId: 'ex_str_pigeon', sec: 45, rest: 15 },
      { exerciseId: 'ex_str_couch_lunge', sec: 40, rest: 15 },
      { exerciseId: 'ex_str_doorway_chest', sec: 40, rest: 15 },
      { exerciseId: 'ex_str_lat_child', sec: 45, rest: 15 },
      { exerciseId: 'ex_str_hamstring_standing', sec: 40, rest: 15 },
      { exerciseId: 'ex_str_frog', sec: 45, rest: 0 }
    ]
  }
];

// ----------------------------------------------------------------------------
// 5. 段位与成就勋章系统
// ----------------------------------------------------------------------------
export const FITNESS_RANKS = [
  { level: 1, minExp: 0, title: '运动解剖学徒', en: 'Anatomy Apprentice', desc: '刚开始认知骨骼杠杆与肌肉起止点，建立了基线数据。' },
  { level: 2, minExp: 150, title: '铁馆实践执业者', en: 'Applied Practitioner', desc: '掌握 NSCA 超负荷与囚徒六艺动作模式，能自组动作流。' },
  { level: 3, minExp: 350, title: '运动生物力学学者', en: 'Biomechanics Scholar', desc: '融会贯通深层核心与营养能量平衡，懂得根据疲劳调节减载。' },
  { level: 4, minExp: 650, title: '高阶身心调控大师', en: 'Neuro-Vascular Master', desc: '完成结构→刺激→原料→输出的全闭环整合，精力充沛，神机圆满。' }
];

export const FITNESS_ACHIEVEMENTS = [
  { id: 'ach_first_explore', category: '解剖探索', name: '人体图腾探索者', exp: 30, badge: 'anatomy', desc: '首次在人体解剖台中交互点选肌肉组织，开启起止点认知' },
  { id: 'ach_deep_core', category: '解剖探索', name: '深层核心四件套觉醒', exp: 50, badge: 'shield', desc: '全面研习并点选了腹横肌、多裂肌、膈肌与盆底肌' },
  { id: 'ach_ch1_start', category: '课程体系', name: '杠杆初醒', exp: 30, badge: 'book', desc: '完成第一章《骨骼与肌肉》第 1 课打卡或自测' },
  { id: 'ach_ch1_master', category: '课程体系', name: '骨骼与肌肉宗师', exp: 120, badge: 'award', desc: '通关第一章《骨骼与肌肉》全部 20 节核心课' },
  { id: 'ach_ch2_master', category: '课程体系', name: '六大肌群全解', exp: 150, badge: 'target', desc: '通关第二章《肌肉群与动作》全部 24 节动作拆解课' },
  { id: 'ach_first_workout', category: '跟练实战', name: '动作模式破壁', exp: 60, badge: 'dumbbell', desc: '使用跟练播放器完成一次完整的计时/力量训练' },
  { id: 'ach_custom_routine', category: '跟练实战', name: '工坊战术架构师', exp: 50, badge: 'save', desc: '在跟练工坊中自定义组合并保存私人训练方案' },
  { id: 'ach_baseline_first', category: '体测基线', name: '客观基线建立者', exp: 40, badge: 'chart', desc: '在体测仪表盘录入第 1 条身体维度与生理指标基线' },
  { id: 'ach_baseline_streak', category: '体测基线', name: '数据驱动追踪官', exp: 70, badge: 'activity', desc: '累计记录至少 3 次带时间的体测数据并形成变化趋势' },
  { id: 'ach_ppl_master', category: '跟练实战', name: '经典三分化践行者', exp: 70, badge: 'push', desc: '完成推、拉、腿任意分化训练并记录训练时长' },
  { id: 'ach_mobility_guru', category: '跟练实战', name: '肌筋膜柔韧大师', exp: 40, badge: 'stretch', desc: '完成运动后深层拉伸与肌筋膜恢复套组' },
  { id: 'ach_feynman_master', category: '课程体系', name: '费曼认知闭环', exp: 80, badge: 'book', desc: '完成所有 6 个专题模块的费曼挑战思考与单元自测' },
  { id: 'ach_system_integrated', category: '课程体系', name: '全维因果图合一', exp: 100, badge: 'sparkle', desc: '掌握因果全景，将睡眠、营养、训练与体测闭环串联' },
];
