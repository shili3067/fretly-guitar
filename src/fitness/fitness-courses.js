import { EXTRA_LESSONS } from './fitness-extra-lessons.js';

// Stable lesson IDs are persisted independently from the original module IDs.
export const FITNESS_STAGES = [
  {
    "id": "foundation",
    "title": "入门基础",
    "description": "目标、基线、记录、用力与热身",
    "gate": "能记录一次完整练习，并安排可执行的一周。"
  },
  {
    "id": "movement",
    "title": "基础动作",
    "description": "蹲、髋铰链、推、拉、平衡与核心",
    "gate": "为六类动作找到可控版本，能说出调整方法。"
  },
  {
    "id": "strength",
    "title": "力量进阶",
    "description": "训练量、动作控制、渐进与复盘",
    "gate": "能用实际记录解释一次进阶或降低难度的决定。"
  },
  {
    "id": "sustainable",
    "title": "长期训练",
    "description": "心肺、恢复、饮食与计划编排",
    "gate": "能独立制定两周计划，包含记录和调整条件。"
  }
];

export const FITNESS_COURSE_SOURCES = [
  {
    "title": "CDC · 身体活动强度与谈话测试",
    "url": "https://www.cdc.gov/physical-activity-basics/measuring/index.html"
  },
  {
    "title": "CDC · 成年人活动建议",
    "url": "https://www.cdc.gov/physical-activity-basics/guidelines/adults.html"
  },
  {
    "title": "NHS · 居家力量练习与动作图示",
    "url": "https://www.nhs.uk/live-well/exercise/strength-exercises/"
  },
  {
    "title": "ACSM · 抗阻训练证据综述（2026）",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/"
  }
];

const coreLessons = [
  {
    "id": "fit_goals",
    "stage": "foundation",
    "title": "确定你的训练目标",
    "minutes": 8,
    "concept": "先把目标写成能执行和回顾的行为。",
    "detail": "力量、耐力和身体组成需要不同的观察指标。先选择一个主要目标，再选一个每周能记录的行为，避免一次改动所有生活习惯。",
    "practice": "写下一个主要目标、每周可用的两个时段，以及四周后要复查的指标。",
    "criteria": "能说清何时练、练多久、用什么记录变化。",
    "mistake": "只写“变强”，没有可执行的安排。",
    "quiz": {
      "q": "哪一个目标更容易执行？",
      "options": [
        "尽快变强",
        "每周二、六各练一次并记录动作",
        "每天都练到极限"
      ],
      "answer": 1,
      "explanation": "固定时段和记录方式让你能实际执行并回顾。"
    }
  },
  {
    "id": "fit_baseline",
    "stage": "foundation",
    "title": "建立可比较的身体基线",
    "minutes": 8,
    "concept": "测量条件一致，数据才容易比较。",
    "detail": "同一指标尽量在相似时间、设备和条件下测量。体重一天的变化可能包含水分与食物重量，因此保留多次记录，观察趋势。",
    "practice": "在身体仪表盘添加一次真实测量，并记下测量时间和条件。",
    "criteria": "能找到这条记录，并说明下次如何复用测量条件。",
    "mistake": "把一天的体重变化直接判断成脂肪增减。",
    "quiz": {
      "q": "比较两次测量时优先统一什么？",
      "options": [
        "背景音乐",
        "测量时间、设备与条件",
        "运动服颜色"
      ],
      "answer": 1,
      "explanation": "相似条件有助于减少与训练无关的波动。"
    }
  },
  {
    "id": "fit_log",
    "stage": "foundation",
    "title": "读懂组数、次数与休息",
    "minutes": 8,
    "concept": "次数描述一个动作重复几次，组数描述做了几轮。",
    "detail": "例如两组各五次，中间休息，是完成第一组后休息，再开始第二组。计时动作记录秒数，重复动作记录次数，两种记录不要混用。",
    "practice": "给一次轻松练习写出动作、组数、次数或秒数、休息与感受。",
    "criteria": "别人能仅凭这份记录复现你的练习安排。",
    "mistake": "只记总分钟，忘记动作和实际完成量。",
    "quiz": {
      "q": "“2 组 × 5 次”是什么意思？",
      "options": [
        "连续做 25 次",
        "做两轮，每轮五次",
        "休息五次"
      ],
      "answer": 1,
      "explanation": "组与次共同描述训练量，休息位于组与组之间。"
    }
  },
  {
    "id": "fit_effort",
    "stage": "foundation",
    "title": "认识用力程度与余力",
    "minutes": 8,
    "concept": "一组结束时，估计自己还能规范完成几次。",
    "detail": "剩余次数叫 RIR，它是主观估计。刚开始学习时，把动作控制放在首位，留有余力，并记录估计值，之后用实际表现校正。",
    "practice": "选一个熟悉的轻松动作，做少量重复，在明显变形前停止，写下预计还能做几次。",
    "criteria": "能区分呼吸变快、肌肉费力与动作失控。",
    "mistake": "把每一组都做到无法继续，当作唯一有效标准。",
    "quiz": {
      "q": "RIR 记录的是什么？",
      "options": [
        "心率数值",
        "一周练几天",
        "估计还能规范完成的次数"
      ],
      "answer": 2,
      "explanation": "RIR 帮助描述这一组离无法继续还有多远。"
    }
  },
  {
    "id": "fit_warmup",
    "stage": "foundation",
    "title": "为当天的动作热身",
    "minutes": 8,
    "concept": "热身要逐步接近今天要练的动作。",
    "detail": "先用轻松活动让身体进入运动状态，再以较小幅度或较低负荷试做目标动作。热身后应更熟悉动作，而不是已经疲劳到无法训练。",
    "practice": "用几分钟轻松走动，再缓慢试做今天准备练的动作各少量次数。",
    "criteria": "能平稳呼吸，目标动作比刚开始更顺畅。",
    "mistake": "热身做得太累，正式练习反而失控。",
    "quiz": {
      "q": "热身最后适合做什么？",
      "options": [
        "直接挑战最重重量",
        "较轻、较慢地试做目标动作",
        "只坐着等待"
      ],
      "answer": 1,
      "explanation": "与目标动作相近的练习能帮助准备正式训练。"
    }
  },
  {
    "id": "fit_breathing",
    "stage": "foundation",
    "title": "基础动作中的呼吸",
    "minutes": 8,
    "concept": "低负荷学习动作时，让呼吸保持连续。",
    "detail": "先在安静坐姿感受自然呼吸，再把它带进轻松动作。不要为了收紧腹部而全程憋气，学习时可在较费力的一段缓慢呼气。",
    "practice": "坐姿自然呼吸五轮，再完成五次轻松坐站，观察是否能保持呼吸。",
    "criteria": "能在低负荷动作中自然呼吸，肩颈没有持续耸起。",
    "mistake": "把腹部收紧理解成屏住呼吸。",
    "quiz": {
      "q": "低负荷学习时更合适的做法是？",
      "options": [
        "全程憋气",
        "越快喘气越好",
        "保持连续呼吸"
      ],
      "answer": 2,
      "explanation": "连续呼吸有助于建立可控制的低负荷动作习惯。"
    }
  },
  {
    "id": "fit_signals",
    "stage": "foundation",
    "title": "识别需要停止的信号",
    "minutes": 8,
    "concept": "动作中的尖锐疼痛、胸痛或眩晕需要认真对待。",
    "detail": "肌肉费力与疼痛不同。遇到新出现的明显不适应停止练习；持续或严重症状需要专业评估。调整难度时关注症状变化，不用疼痛来证明训练效果。",
    "practice": "写下你会停止练习的信号，以及出现不适时联系谁或如何寻求帮助。",
    "criteria": "能描述停止、休息观察与寻求评估的处理顺序。",
    "mistake": "把疼痛一律当成“有效刺激”。",
    "quiz": {
      "q": "动作中突然出现尖锐疼痛怎么办？",
      "options": [
        "继续完成计划",
        "先停止该动作并评估不适",
        "立即增加重量"
      ],
      "answer": 1,
      "explanation": "新出现的疼痛值得处理，不能靠坚持次数来判断安全。"
    }
  },
  {
    "id": "fit_firstweek",
    "stage": "foundation",
    "title": "入门阶段复盘",
    "minutes": 8,
    "concept": "先建立可以重复的一周。",
    "detail": "把已学的热身、记录和用力感受串起来，安排容易完成的练习。保留休息时间，复盘出勤、动作控制与恢复情况，再决定下一步。",
    "practice": "完成一周记录，挑出一次顺利的练习和一个需要调整的环节。",
    "criteria": "有真实练习记录，能解释下一周只调整哪个环节。",
    "mistake": "第一周就把频率、时长、负荷同时加满。",
    "quiz": {
      "q": "下一周计划优先依据什么？",
      "options": [
        "别人的最高纪录",
        "本周实际完成与恢复情况",
        "应用里的等级"
      ],
      "answer": 1,
      "explanation": "真实表现比计划数字更能说明你目前适合的安排。"
    }
  },
  {
    "id": "fit_joints",
    "stage": "movement",
    "title": "用动作认识关节与肌群",
    "minutes": 8,
    "concept": "先观察哪里在动，再理解哪些肌群参与。",
    "detail": "坐站时髋和膝同时变化；推墙时肩和肘协同。一个动作通常涉及多个关节与肌群，人体图上的高亮只能作为学习位置的线索。",
    "practice": "缓慢做一次坐站和一次推墙，用自己的话描述关节位置变化。",
    "criteria": "能指出动作涉及的至少两个关节。",
    "mistake": "把复合动作理解成只练一块肌肉。",
    "quiz": {
      "q": "坐站动作主要涉及哪些关节？",
      "options": [
        "只有手腕",
        "髋和膝等多个关节",
        "只有肘"
      ],
      "answer": 1,
      "explanation": "坐站需要下肢多个关节协调完成。"
    }
  },
  {
    "id": "fit_sitstand",
    "stage": "movement",
    "title": "坐站与深蹲基础",
    "minutes": 8,
    "concept": "借助稳定座椅学习可控地坐下和站起。",
    "detail": "选择不会滑动的座椅，双脚稳定着地，缓慢站起再坐回。需要时使用扶手或提高座面，先找到能控制的范围。",
    "practice": "用稳定座椅完成五次舒适范围内的坐站，中途需要可休息。",
    "criteria": "坐下过程可控，双脚保持稳定，无明显不适。",
    "mistake": "跌坐回椅子，或为了次数牺牲控制。",
    "quiz": {
      "q": "坐下时控制不住怎么办？",
      "options": [
        "加快速度",
        "改用更高座面或适当扶手",
        "闭眼继续"
      ],
      "answer": 1,
      "explanation": "降低难度可以让动作重新变得可控。"
    }
  },
  {
    "id": "fit_hinge",
    "stage": "movement",
    "title": "髋铰链与向后坐髋",
    "minutes": 8,
    "concept": "髋铰链让髋部向后移动，躯干随之倾斜。",
    "detail": "站在墙前少许距离，背朝墙，膝微屈，尝试把臀部轻轻向后送。先做小幅度，不追求摸地或大幅弯腰。",
    "practice": "做五次小幅度向后坐髋，记录与普通蹲下的感觉差别。",
    "criteria": "能描述髋向后与膝弯曲主导动作的区别。",
    "mistake": "用快速弯腰代替可控的髋部移动。",
    "quiz": {
      "q": "髋铰链的主要学习线索是什么？",
      "options": [
        "臀部向后移动",
        "肩膀耸向耳朵",
        "膝盖完全锁死"
      ],
      "answer": 0,
      "explanation": "向后坐髋是辨认髋铰链的直观线索。"
    }
  },
  {
    "id": "fit_push",
    "stage": "movement",
    "title": "从推墙学习推的动作",
    "minutes": 8,
    "concept": "支撑面越高，通常越容易控制推的动作。",
    "detail": "双手放在稳固墙面，缓慢屈肘让身体靠近，再推回。保持身体整体移动，根据舒适程度调整脚与墙的距离。",
    "practice": "做五次推墙，记录手的位置和身体距离。",
    "criteria": "身体整体靠近与远离墙，动作平稳且可重复。",
    "mistake": "腰先塌下，头先伸出去。",
    "quiz": {
      "q": "想降低俯卧撑类动作的难度，可先怎么做？",
      "options": [
        "提高支撑面",
        "加重背包",
        "憋气更久"
      ],
      "answer": 0,
      "explanation": "墙面或较高支撑面可降低初学时的负担。"
    }
  },
  {
    "id": "fit_pull",
    "stage": "movement",
    "title": "划船与拉的动作",
    "minutes": 8,
    "concept": "拉的动作需要稳定支撑和可控阻力。",
    "detail": "使用牢固器械或按厂家要求固定的弹力带。先轻阻力练习肘部向后移动，躯干保持稳定，回程也要控制。",
    "practice": "在可靠器械上轻阻力试做五次划船；没有合适器材时，先记录器材要求与动作观察点。",
    "criteria": "能说明固定点检查方法，以及拉回和放回都需要控制。",
    "mistake": "用不稳定家具充当固定点，或猛拉阻力。",
    "quiz": {
      "q": "弹力带划船前先检查什么？",
      "options": [
        "手机亮度",
        "固定点与弹力带是否完好",
        "鞋子颜色"
      ],
      "answer": 1,
      "explanation": "器材与固定方式直接影响动作是否能安全进行。"
    }
  },
  {
    "id": "fit_split",
    "stage": "movement",
    "title": "分腿站姿与平衡",
    "minutes": 8,
    "concept": "先学会稳定分腿站立，再增加上下移动。",
    "detail": "扶着牢固支撑，双脚前后分开，观察重心与足底接触。需要时缩小步幅与下沉幅度，先让两侧都能稳定控制。",
    "practice": "扶稳支撑，左右各保持分腿站姿十秒，再尝试小幅上下移动。",
    "criteria": "能在两侧保持稳定，并找到适合自己的步幅。",
    "mistake": "把平衡失控当成动作必须达到的难度。",
    "quiz": {
      "q": "分腿姿势不稳时应先？",
      "options": [
        "放开支撑加快动作",
        "使用支撑并缩小幅度",
        "直接负重"
      ],
      "answer": 1,
      "explanation": "支撑和小幅度有助于先学会控制。"
    }
  },
  {
    "id": "fit_core",
    "stage": "movement",
    "title": "核心稳定与四足支撑",
    "minutes": 8,
    "concept": "四肢移动时，观察躯干是否随意摇晃。",
    "detail": "从四足支撑开始，一次只轻轻移动一只手或一条腿。动作幅度小一些，保持呼吸与稳定，再逐步尝试对侧手脚配合。",
    "practice": "左右各做三次单肢小幅移动，动作之间回到稳定支撑。",
    "criteria": "躯干晃动可控，能持续呼吸，腰背无不适。",
    "mistake": "一开始就抬得很高，靠腰背大幅弯曲完成。",
    "quiz": {
      "q": "四足练习摇晃明显时应？",
      "options": [
        "加大抬腿幅度",
        "降低动作幅度或只动一侧肢体",
        "加快完成"
      ],
      "answer": 1,
      "explanation": "减少同时移动的肢体与幅度能降低控制难度。"
    }
  },
  {
    "id": "fit_movementreview",
    "stage": "movement",
    "title": "基础动作阶段复盘",
    "minutes": 8,
    "concept": "为每一种动作找到适合自己的版本。",
    "detail": "回顾蹲、髋铰链、推、拉、分腿和核心控制。把当前做得稳的版本记录下来，作为后续比较的起点。",
    "practice": "整理六类动作的当前版本、器材条件和一个重点提示。",
    "criteria": "能指出哪些动作可练、哪些需要降低难度或进一步指导。",
    "mistake": "为了通过课程，照搬超出当前能力的动作。",
    "quiz": {
      "q": "阶段复盘应该留下什么？",
      "options": [
        "可重复的动作版本和观察记录",
        "一次最高强度纪录",
        "别人的整套安排"
      ],
      "answer": 0,
      "explanation": "记录适合自己的版本，才能安排后续训练与比较进步。"
    }
  },
  {
    "id": "fit_sets",
    "stage": "strength",
    "title": "安排工作组与组间休息",
    "minutes": 8,
    "concept": "把练习分成组，给下一组留出恢复时间。",
    "detail": "学习时从少量工作组开始。下一组前检查呼吸与动作准备程度，记录休息时间，逐渐找到可重复的安排。",
    "practice": "为一个熟悉动作安排两组轻松练习，记录每组完成量与休息时间。",
    "criteria": "第二组仍能保持动作控制，记录完整。",
    "mistake": "休息越短越好，疲劳时仍赶进度。",
    "quiz": {
      "q": "休息安排应优先支持什么？",
      "options": [
        "下一组的动作质量",
        "让计时器越快结束越好",
        "让每组都更痛苦"
      ],
      "answer": 0,
      "explanation": "休息帮助你在下一组维持需要的表现。"
    }
  },
  {
    "id": "fit_tempo",
    "stage": "strength",
    "title": "控制下放与回程",
    "minutes": 8,
    "concept": "一次重复包含用力和回程，两段都值得观察。",
    "detail": "用你能控制的速度完成动作，不借弹震抢次数。学习较慢动作是为了看清控制问题，不需要把所有动作永久固定为同一种速度。",
    "practice": "选择轻松动作做五次，刻意观察下放和回程是否同样可控。",
    "criteria": "能在动作任意阶段保持控制，而非突然跌落。",
    "mistake": "只关注推起或拉回，放回时完全松掉。",
    "quiz": {
      "q": "哪一段需要控制？",
      "options": [
        "只有开始",
        "用力和回程都需要",
        "只有最后一次"
      ],
      "answer": 1,
      "explanation": "完整的重复包括两个方向的控制。"
    }
  },
  {
    "id": "fit_range",
    "stage": "strength",
    "title": "选择可控的动作幅度",
    "minutes": 8,
    "concept": "用当前可控且舒适的范围建立练习。",
    "detail": "动作幅度与负荷共同影响难度。先记录自己稳定完成的范围，随着能力变化调整，避免用他人的活动范围作为唯一标准。",
    "practice": "对比同一动作的小幅度与稍大幅度，选择控制最好的一种记录。",
    "criteria": "能说明当前幅度的选择理由，动作无明显不适。",
    "mistake": "为了达到固定深度而扭转、憋气或失去支撑。",
    "quiz": {
      "q": "幅度扩大后失控时应怎么做？",
      "options": [
        "缩回可控范围重新练习",
        "强行保持大幅度",
        "增加负重固定身体"
      ],
      "answer": 0,
      "explanation": "控制能力决定当前合适的练习范围。"
    }
  },
  {
    "id": "fit_progression",
    "stage": "strength",
    "title": "一次调整一个训练变量",
    "minutes": 8,
    "concept": "训练变化要能追溯到具体调整。",
    "detail": "次数、组数、负荷与幅度都能改变刺激。先确认当前安排已稳定完成，再挑一个变量小幅调整，观察表现与恢复。",
    "practice": "对一项已稳定完成的动作写下下一次只调整的变量，以及保持不变的记录条件。",
    "criteria": "能比较调整前后，并说明是否继续使用新安排。",
    "mistake": "次数、组数、负荷一起增加，无法判断影响。",
    "quiz": {
      "q": "为了看清调整效果，优先怎么做？",
      "options": [
        "一次改变一个主要变量",
        "每项都加倍",
        "每次随机训练"
      ],
      "answer": 0,
      "explanation": "单一主要变化更容易解释训练反馈。"
    }
  },
  {
    "id": "fit_doubleprogression",
    "stage": "strength",
    "title": "用次数区间安排进阶",
    "minutes": 8,
    "concept": "先稳定次数，再考虑小幅增加阻力。",
    "detail": "给动作设定一个适合当前能力的次数区间。能够以相近动作质量和余力完成上限后，再评估是否增加少量阻力，并从较低次数重新适应。",
    "practice": "以一项熟悉动作为例，写出次数区间、当前结果与下一次决定。",
    "criteria": "进阶决定同时包含次数、控制和余力，而非只看数字。",
    "mistake": "刚完成一次上限就大幅加重。",
    "quiz": {
      "q": "何时更适合考虑加阻力？",
      "options": [
        "动作稳定且完成区间上限后",
        "每次都必须加",
        "第一组做不完时"
      ],
      "answer": 0,
      "explanation": "次数上限需要结合动作质量和用力程度判断。"
    }
  },
  {
    "id": "fit_balance",
    "stage": "strength",
    "title": "覆盖主要动作与肌群",
    "minutes": 8,
    "concept": "一周安排需要兼顾不同动作方向。",
    "detail": "回看推、拉、下肢与躯干练习是否都有位置。总训练量要适合恢复与时间，不需要每次把所有动作堆到一起。",
    "practice": "将自己一周动作按推、拉、下肢、核心分类，找出遗漏或重复过多的部分。",
    "criteria": "能解释每类动作如何进入一周安排。",
    "mistake": "只练喜欢或镜子里容易看见的部位。",
    "quiz": {
      "q": "检查训练覆盖时，应该看？",
      "options": [
        "不同动作方向与主要肌群",
        "只有手臂围度",
        "只有每天总汗量"
      ],
      "answer": 0,
      "explanation": "动作与肌群覆盖有助于组织较完整的训练。"
    }
  },
  {
    "id": "fit_plateau",
    "stage": "strength",
    "title": "遇到停滞如何排查",
    "minutes": 8,
    "concept": "先看记录与恢复，再决定是否调整训练量。",
    "detail": "连续几次表现相近可能只是正常波动。检查动作条件、睡眠、休息与近期训练变化，避免仅凭一次状态差就重写整套计划。",
    "practice": "找出最近三次同一动作的记录，标注条件差别，提出一个可验证的调整。",
    "criteria": "能提出具体原因假设，并用下一次记录验证。",
    "mistake": "状态不好就不断增加训练量。",
    "quiz": {
      "q": "一次表现下降时先做什么？",
      "options": [
        "查看条件和近期恢复",
        "立即训练量翻倍",
        "永久放弃动作"
      ],
      "answer": 0,
      "explanation": "排查条件能够避免对短期波动作过度反应。"
    }
  },
  {
    "id": "fit_strengthreview",
    "stage": "strength",
    "title": "力量阶段复盘",
    "minutes": 8,
    "concept": "你应该能根据记录解释每次调整。",
    "detail": "整理一项动作从初次学习到最近练习的变化。用版本、完成量、余力和恢复来描述进步，选出接下来仍值得练的重点。",
    "practice": "提交三次以上可比较记录，并写出下一次保留或调整的理由。",
    "criteria": "能够独立解释一次训练安排与一次进阶决定。",
    "mistake": "只用等级或经验值证明力量提高。",
    "quiz": {
      "q": "哪项最能支持训练调整？",
      "options": [
        "真实可比较的动作记录",
        "连续打卡动画",
        "课程数量"
      ],
      "answer": 0,
      "explanation": "实际记录能反映你完成了什么以及当时的表现。"
    }
  },
  {
    "id": "fit_aerobic",
    "stage": "sustainable",
    "title": "建立有氧活动习惯",
    "minutes": 8,
    "concept": "从能持续完成的活动时长开始。",
    "detail": "步行、骑行或游泳可以成为有氧活动。选择方便执行的方式，先建立规律，再根据适应情况增加时长与频率。",
    "practice": "安排一次舒适的短时步行或其他熟悉活动，记录时长与感受。",
    "criteria": "能找到可重复的活动时间和路线或场地。",
    "mistake": "一开始就追求长距离或高心率。",
    "quiz": {
      "q": "刚开始有氧活动更应优先？",
      "options": [
        "可持续执行的频率与时长",
        "最高速度",
        "一次完成全部周目标"
      ],
      "answer": 0,
      "explanation": "从可执行的安排开始更容易建立习惯。"
    }
  },
  {
    "id": "fit_talktest",
    "stage": "sustainable",
    "title": "用谈话测试感受有氧强度",
    "minutes": 8,
    "concept": "活动中说话的难易能帮助理解强度。",
    "detail": "通常中等强度时能说话但难以唱歌；更高强度时说几个字就需要换气。结合个人感受使用，不把它当作精确心率测量。",
    "practice": "在轻松和稍快的步行中各说一句完整的话，记录呼吸变化。",
    "criteria": "能分辨两种速度下说话的难易。",
    "mistake": "把别人的速度直接当成自己的强度。",
    "quiz": {
      "q": "通常中等强度的谈话表现是？",
      "options": [
        "能说话但难以唱歌",
        "完全无法说话",
        "必须屏住呼吸"
      ],
      "answer": 0,
      "explanation": "谈话测试用呼吸和说话能力粗略反映相对强度。"
    }
  },
  {
    "id": "fit_intervals",
    "stage": "sustainable",
    "title": "理解间歇与恢复段",
    "minutes": 8,
    "concept": "间歇练习交替安排活动段与较轻松的恢复段。",
    "detail": "先掌握稳定的有氧活动，再考虑改变节奏。活动段可以只是稍快，恢复段让呼吸回落；间歇不等于每轮都要冲刺。",
    "practice": "在熟悉且舒适的活动中写出一段稍快、一段轻松的示例安排，说明何时降低强度。",
    "criteria": "能解释活动段、恢复段和停止调整条件。",
    "mistake": "把每次间歇都理解为全力冲刺。",
    "quiz": {
      "q": "间歇训练一定要求什么？",
      "options": [
        "每轮全力冲刺",
        "活动与恢复交替",
        "彻底耗尽体力"
      ],
      "answer": 1,
      "explanation": "交替结构是间歇安排的特点，强度可随能力调整。"
    }
  },
  {
    "id": "fit_recovery",
    "stage": "sustainable",
    "title": "把恢复写进计划",
    "minutes": 8,
    "concept": "恢复情况会影响下一次训练的表现。",
    "detail": "观察睡眠、主观疲劳和动作表现。疲劳明显时可以降低当次负荷或安排轻松活动，之后再用记录判断是否恢复。",
    "practice": "连续三天简单记录睡眠感受、疲劳和活动，写下今天的训练调整。",
    "criteria": "能把恢复记录与具体计划联系起来。",
    "mistake": "把休息日视为失败，累了仍按原计划硬练。",
    "quiz": {
      "q": "疲劳明显且动作变差时更合适？",
      "options": [
        "评估并降低当次要求",
        "加倍补练",
        "忽略感受"
      ],
      "answer": 0,
      "explanation": "计划应根据当前可完成的能力调整。"
    }
  },
  {
    "id": "fit_nutrition",
    "stage": "sustainable",
    "title": "建立饮食观察记录",
    "minutes": 8,
    "concept": "先了解自己平时怎么吃，再制定调整。",
    "detail": "记录正餐、加餐与饮水，观察是否规律以及食物是否多样。把饮食和精力、训练感受放在一起看，具体能量与营养需求因人而异。",
    "practice": "记录一天真实饮食与饮水，找出一个容易执行的小调整。",
    "criteria": "能说明准备调整的行为及如何观察效果。",
    "mistake": "照搬他人的热量或补剂清单。",
    "quiz": {
      "q": "开始调整饮食前最值得做什么？",
      "options": [
        "了解自己的实际饮食",
        "购买所有补剂",
        "完全跳过正餐"
      ],
      "answer": 0,
      "explanation": "观察真实饮食有助于发现可执行的调整点。"
    }
  },
  {
    "id": "fit_schedule",
    "stage": "sustainable",
    "title": "编排一周力量与有氧",
    "minutes": 8,
    "concept": "把训练放进实际日程，并为恢复留位置。",
    "detail": "成年人一般活动建议包括每周至少两天肌肉强化活动及适量有氧。把这作为逐步靠近的方向，根据当前能力安排，不必从第一周就完成全部目标。",
    "practice": "在日历中安排力量、有氧、轻松活动和休息，写出忙碌时的缩短版本。",
    "criteria": "计划与实际空闲时间一致，并有可执行的备用方案。",
    "mistake": "只写理想计划，忽略工作和恢复时间。",
    "quiz": {
      "q": "遇到忙碌的一周可以怎么做？",
      "options": [
        "采用事先准备的缩短方案",
        "完全放弃记录",
        "把所有训练挤到一天"
      ],
      "answer": 0,
      "explanation": "备用方案有助于在现实变化中维持练习。"
    }
  },
  {
    "id": "fit_review",
    "stage": "sustainable",
    "title": "用月度报表调整目标",
    "minutes": 8,
    "concept": "把训练表现和身体测量放在较长时间里比较。",
    "detail": "挑选几个与目标相关的指标，检查测量条件是否一致。趋势、执行程度与恢复共同决定下一阶段重点，单次峰值或低谷的信息有限。",
    "practice": "查看本月训练与身体记录，写出一项进步、一项不确定和下一步调整。",
    "criteria": "每个判断都有对应记录，能够区分观察与猜测。",
    "mistake": "只挑最好的数据，或把所有变化归因于一个动作。",
    "quiz": {
      "q": "月度回顾更应该参考？",
      "options": [
        "可比较的多次记录",
        "一天最低体重",
        "一次训练后的疲劳"
      ],
      "answer": 0,
      "explanation": "多次记录能帮助辨别持续变化与短期波动。"
    }
  },
  {
    "id": "fit_independent",
    "stage": "sustainable",
    "title": "独立制定下一轮训练",
    "minutes": 8,
    "concept": "把目标、动作、负荷、恢复和回顾连成完整计划。",
    "detail": "选择下一轮最重要的一个目标，使用熟悉动作，说明怎样记录以及何时调整。阶段完成代表掌握这套学习方法，后续仍需要通过练习积累能力。",
    "practice": "制定未来两周计划，列出练习安排、进阶条件、简化方案和复盘日期。",
    "criteria": "能够解释每项安排的理由，并根据记录调整。",
    "mistake": "课程通关后就停止记录，或认为已经适合所有高难度动作。",
    "quiz": {
      "q": "独立计划应包含什么？",
      "options": [
        "只有动作名称",
        "目标、安排、记录与调整条件",
        "每天随机挑战"
      ],
      "answer": 1,
      "explanation": "完整计划应让你知道做什么、如何观察以及何时改变。"
    }
  }
];

export const FITNESS_CHAPTERS = [
  { id: 'plan', stage: 'foundation', title: '目标、基线与训练记录',
    lessonIds: ['fit_goals', 'fit_baseline', 'fit_log', 'fit_effort'] },
  { id: 'preparation', stage: 'foundation', title: '器材、热身与呼吸',
    lessonIds: ['fit_equipment', 'fit_warmup', 'fit_breathing', 'fit_signals'] },
  { id: 'first-check', stage: 'foundation', title: '录像检查与阶段复盘',
    lessonIds: ['fit_video', 'fit_firstweek'] },
  { id: 'lower-body', stage: 'movement', title: '下肢：蹲、髋与单腿控制',
    lessonIds: ['fit_joints', 'fit_sitstand', 'fit_hinge', 'fit_glute_bridge', 'fit_split', 'fit_stepup', 'fit_calf'] },
  { id: 'upper-body', stage: 'movement', title: '上肢：推、拉与手臂',
    lessonIds: ['fit_push', 'fit_press_setup', 'fit_pull', 'fit_vertical_pull', 'fit_curl'] },
  { id: 'trunk', stage: 'movement', title: '核心、负重行走与复盘',
    lessonIds: ['fit_core', 'fit_carry', 'fit_movementreview'] },
  { id: 'load', stage: 'strength', title: '组数、节奏与负荷',
    lessonIds: ['fit_sets', 'fit_tempo', 'fit_range', 'fit_load_baseline'] },
  { id: 'progression', stage: 'strength', title: '力量、增肌与渐进',
    lessonIds: ['fit_strength_goal', 'fit_hypertrophy', 'fit_progression', 'fit_doubleprogression'] },
  { id: 'programming', stage: 'strength', title: '排课、替换动作与停滞',
    lessonIds: ['fit_balance', 'fit_full_body', 'fit_substitution', 'fit_plateau', 'fit_fatigue_week', 'fit_strengthreview'] },
  { id: 'cardio', stage: 'sustainable', title: '有氧与间歇',
    lessonIds: ['fit_aerobic', 'fit_talktest', 'fit_cardio_mode', 'fit_intervals'] },
  { id: 'recovery', stage: 'sustainable', title: '活动度、恢复与饮食',
    lessonIds: ['fit_mobility', 'fit_recovery', 'fit_sleep_log', 'fit_nutrition', 'fit_meal_plan'] },
  { id: 'review', stage: 'sustainable', title: '周计划、月度复盘与独立训练',
    lessonIds: ['fit_schedule', 'fit_review', 'fit_independent'] },
];

const lessonsById = new Map([...coreLessons, ...EXTRA_LESSONS].map(lesson => [lesson.id, lesson]));
export const FITNESS_LESSONS = FITNESS_CHAPTERS.flatMap(chapter => chapter.lessonIds.map(id => lessonsById.get(id)));
