export const categories = ['热身', '核心', '凯格尔', '弹力绳', '拉伸'];

const rows = [
  [
    'ab-wheel',
    '跪姿健腹轮',
    1,
    '#99d9ba',
    30,
    '双膝跪垫，从短距离开始缓慢推出健腹轮，再平稳收回。',
    '推出时平稳吸气，收回时呼气',
    '推得过远容易塌腰，保持能控制的幅度。',
    'abWheel',
    false,
    '健腹轮',
  ],

  [
    'ex_warm_cat_cow',
    '猫牛式',
    0,
    '#ffc187',
    30,
    '四点跪撑，交替拱背和舒展胸口。',
    '吸气展胸，呼气拱背',
    '抬头过猛会挤压后颈。',
    'cat',
  ],
  [
    'warm-bug',
    '死虫热身',
    0,
    '#ffcf72',
    30,
    '仰卧抬腿，左右脚跟轮流轻点垫面。',
    '落脚呼气，收腿吸气',
    '脚跟伸太远容易让腰拱起。',
    'tap',
  ],
  [
    'hip-circle',
    '髋部绕环',
    0,
    '#edac82',
    30,
    '四点跪撑，一侧屈膝画小圈，半程换侧。',
    '绕圈时自然呼吸',
    '身体跟着膝盖侧翻会减少髋部活动。',
    'circle',
  ],
  [
    'ex_dead_bug',
    '死虫式',
    1,
    '#a7e9c0',
    40,
    '仰卧抬起四肢，交替伸出对侧手脚。',
    '伸展呼气，收回吸气',
    '手脚放得太低容易让腰离垫。',
    'bug',
  ],
  [
    'plank',
    '平板支撑',
    1,
    '#b8e399',
    40,
    '前臂撑垫，脚尖点地，让头、髋和脚跟排成一线。',
    '保持均匀呼吸',
    '髋部下沉会让腰背塌下。',
    'plank',
  ],
  [
    'side-plank',
    '侧平板',
    1,
    '#8ee4d4',
    30,
    '侧卧用前臂支撑，将髋抬离垫面。',
    '抬髋呼气，保持时自然呼吸',
    '手肘离肩太远会让支撑不稳。',
    'side',
    true,
  ],
  [
    'ex_bird_dog',
    '鸟狗式',
    1,
    '#c5de8b',
    40,
    '四点跪撑，交替向远处伸展对侧手脚。',
    '伸展呼气，收回吸气',
    '后腿抬得过高容易带动骨盆翻转。',
    'bird',
  ],
  [
    'curl',
    '麦吉尔卷腹',
    1,
    '#99d9ba',
    40,
    '仰卧屈一膝，双手托住腰部，头肩一起微微抬起。',
    '抬起呼气，落下吸气',
    '用下巴向胸口猛点会拉扯颈部。',
    'curl',
  ],
  [
    'bridge',
    '臀桥',
    1,
    '#bde8ab',
    40,
    '仰卧屈膝踩稳垫面，将髋抬到肩膝连线。',
    '抬髋呼气，落下吸气',
    '顶端过度挺腰会让肋骨翻起。',
    'bridge',
  ],
  [
    'ex_kegel_hold',
    '慢速凯格尔',
    2,
    '#ddbbec',
    60,
    '仰卧屈膝，轻提盆底五秒，再完全放松五秒。',
    '持续自然呼吸',
    '收紧时夹臀或憋气容易代偿。',
    'pelvis',
  ],
  [
    'ex_kegel_pulse',
    '快速凯格尔',
    2,
    '#f3b9d9',
    30,
    '仰卧屈膝，轻收盆底一秒，再松开一秒。',
    '呼吸保持自然',
    '抢拍会缩短完全放松的时间。',
    'pelvis',
  ],
  [
    'kegel-bridge',
    '凯格尔 + 臀桥',
    2,
    '#d8baf9',
    40,
    '仰卧屈膝，轻提盆底并抬髋，落下后放松。',
    '抬髋呼气，放松吸气',
    '持续夹紧会漏掉放松阶段。',
    'bridge',
  ],
  [
    'band-row',
    '弹力绳划船',
    3,
    '#f7cc75',
    40,
    '坐在垫上让绳绕稳双脚中部，双肘向后拉。',
    '拉绳呼气，还原吸气',
    '躯干前后摇摆会借力。',
    'row',
  ],
  [
    'band-face',
    '弹力绳面拉',
    3,
    '#ffaf92',
    40,
    '坐姿屈膝，用脚掌中部踩稳绕过的绳，将两手拉向脸侧。',
    '拉开呼气，回程吸气',
    '绳套在脚尖容易滑脱。',
    'face',
  ],
  [
    'band-squat',
    '弹力绳深蹲',
    3,
    '#f6de89',
    40,
    '双脚踩住绳中段，两手握在肩旁，下蹲再站起。',
    '下蹲吸气，站起呼气',
    '站起时双膝向内扣。',
    'squat',
  ],
  [
    'band-step',
    '弹力绳侧步走',
    3,
    '#ffc4a2',
    30,
    '将环绳套在膝上，微蹲朝垫子两端交替侧移。',
    '侧移时自然呼吸',
    '并脚过近会让绳子松垮。',
    'step',
  ],
  [
    'cobra',
    '眼镜蛇式',
    4,
    '#a1dced',
    40,
    '俯卧双手放在肩旁，轻抬胸口，骨盆贴垫。',
    '抬胸吸气，回落呼气',
    '强行伸直手肘容易过度后仰。',
    'cobra',
  ],
  [
    'ex_str_lat_child',
    '婴儿式',
    4,
    '#b7ccf3',
    40,
    '跪坐向后沉髋，手臂沿垫面向前伸。',
    '呼气时放松肩背',
    '耸肩会让颈部紧张。',
    'child',
  ],
  [
    'hip-flex',
    '髋屈肌拉伸',
    4,
    '#addef0',
    30,
    '单膝跪垫，轻收骨盆后将重心稍向前移，拉伸后腿。',
    '缓慢呼气，保持自然',
    '向前挺腰会抵消髋部伸展。',
    'lunge',
    true,
  ],
  [
    'hamstring',
    '腘绳肌拉伸',
    4,
    '#b3c4ee',
    30,
    '半跪伸直前腿，脚跟着垫，从髋部向前折叠。',
    '前倾时呼气',
    '弓背够脚容易让伸展集中在腰部。',
    'ham',
    true,
  ],
];

export const stretchGroups = ['推日', '拉日', '腿日'];

const extraStretches = [
  [
    'chest-open',
    '侧卧开胸',
    '推日',
    '胸部',
    '侧卧屈膝叠放，上侧手臂向后打开，视线跟着手走。',
    '膝盖跟着手臂翻起。',
    'openChest',
  ],
  [
    'chest-prone',
    '俯卧单臂开胸',
    '推日',
    '胸部',
    '俯卧伸出一侧手臂，用另一手轻撑垫，身体向伸直手臂的反侧微转。',
    '把肩前侧压到疼痛。',
    'proneChest',
  ],
  [
    'overhead-triceps',
    '过顶肱三头肌拉伸',
    '推日',
    '肱三头肌',
    '跪坐，将一只手伸到颈后，另一手轻扶其肘部。',
    '为了抬高肘部而挺腰。',
    'triceps',
  ],
  [
    'lat-reach',
    '婴儿式侧向伸手',
    '拉日',
    '背阔肌',
    '从婴儿式把双手移到垫子一侧，臀部向后坐。',
    '臀部跟着双手偏移。',
    'childSide',
  ],
  [
    'rear-shoulder',
    '横臂拉伸',
    '拉日',
    '肩后侧',
    '跪坐，将一只手臂横过胸前，另一手托住上臂轻拉。',
    '耸肩或直接压住肘关节。',
    'crossArm',
  ],
  [
    'thread-needle',
    '穿针式',
    '拉日',
    '上背',
    '四点跪撑，一只手从对侧腋下穿过，让肩轻轻靠近垫面。',
    '把重量压到头颈。',
    'thread',
  ],
  [
    'forearm',
    '掌心向上前臂拉伸',
    '拉日',
    '前臂',
    '坐姿伸直一臂，掌心朝上，用另一手把手指轻轻向下带。',
    '用力扳手指直到发麻。',
    'forearm',
  ],
  [
    'quad-side',
    '侧卧股四头肌拉伸',
    '腿日',
    '大腿前侧',
    '侧卧，弯上侧膝，用同侧手握脚踝，让两膝保持靠近。',
    '用挺腰代替大腿前侧的伸展。',
    'quad',
  ],
  [
    'figure-four',
    '仰卧四字拉伸',
    '腿日',
    '臀部',
    '仰卧屈膝，将一侧脚踝搭到对侧大腿上，抱住对侧大腿向胸口带。',
    '用手压搭起的膝盖。',
    'figureFour',
  ],
  [
    'butterfly',
    '蝴蝶式',
    '腿日',
    '大腿内侧',
    '坐在垫上让两脚脚掌相对，挺直上身向前微倾。',
    '用手强压膝盖。',
    'butterfly',
    false,
  ],
  [
    'calf-kneel',
    '跪姿小腿拉伸',
    '腿日',
    '小腿',
    '半跪，前脚全掌贴垫，前膝沿脚尖方向缓慢向前移动。',
    '前脚脚跟抬离垫面。',
    'calf',
  ],
];
const existingStretchGroups = {
  ex_str_lat_child: ['拉日', '背阔肌'],
  'hip-flex': ['腿日', '髋屈肌'],
  hamstring: ['腿日', '腘绳肌'],
};

export const gymBodyParts = ['胸', '背', '腿', '肩', '手臂', '核心'];

// 常见健身房器械与自由重量动作：[id, name, bodyPart, equipment, color, sets, reps, weight, sec, rest, how, breath, mistake, pose]
const gymRows = [
  ['gym_bench_flat', '杠铃平板卧推', '胸', '杠铃', '#f28b82', 4, 8, 60, 40, 90, '沉肩收紧肩胛贴凳，手肘内收 45–75° 下放至下胸，2 秒离心控制后推起。', '下放吸气，推过粘滞点呼气', '手肘张成 90° T 字形或肩胛耸起离凳。', 'push'],
  ['gym_incline_db', '15°–30° 上斜哑铃卧推', '胸', '哑铃', '#f28b82', 4, 10, 20, 40, 75, '靠背调至 15°–30° 微斜，沿锁骨上胸纤维方向稳定推起。', '下放吸气，推起呼气', '靠背调太陡（45°+）导致三角肌前束抢工。', 'push'],
  ['gym_cable_fly', '龙门架绳索夹胸', '胸', '龙门架', '#f28b82', 3, 12, 15, 40, 60, '微屈手肘锁定角度，用肘内侧画弧向胸前合拢挤压 1 秒。', '打开吸气，合拢呼气', '累了之后把飞鸟弯成窄卧推。', 'chest'],
  ['gym_pec_deck', '蝴蝶机夹胸', '胸', '固定器械', '#f28b82', 3, 12, 35, 40, 60, '调好座椅高度使手柄齐平中胸，全程保持肩胛贴靠背。', '打开吸气，夹紧呼气', '含胸耸肩借斜方肌往前凑。', 'chest'],
  ['gym_smith_incline', '史密斯机上斜推胸', '胸', '固定器械', '#f28b82', 3, 10, 40, 40, 75, '轨迹固定安全，专注锁骨上胸底端慢放拉伸 2–3 秒。', '下放吸气，推起呼气', '肘关节完全锁死还往上顶肩。', 'push'],

  ['gym_pullup', '标准正握引体向上', '背', '自重/单杠', '#7dd3fc', 4, 8, 0, 40, 90, '起手先沉肩离开耳朵，手肘往胯部两侧夹拉，胸口迎向横杆。', '上拉呼气，慢放吸气', '起手直接屈手肘硬掰或甩腿借力。', 'pull'],
  ['gym_lat_pulldown', '高位下拉（宽握/对握）', '背', '固定器械', '#7dd3fc', 4, 10, 45, 40, 75, '膝垫卡紧大腿，躯干微仰 10°–15°，先沉肩再拉至锁骨上方。', '下拉呼气，还原吸气', '大幅后仰躺倒靠体重硬拽或拉到肚脐。', 'pull'],
  ['gym_barbell_row', '杠铃俯身划船', '背', '杠铃', '#7dd3fc', 4, 10, 50, 40, 90, '髋铰链俯身锁平腰背，拉向肚脐或下胸，顶峰主动夹紧两片肩胛。', '拉起呼气，下放吸气', '靠腰一顿一顿猛甩借力。', 'row'],
  ['gym_seated_row', '坐姿绳索划船', '背', '龙门架', '#7dd3fc', 3, 12, 40, 40, 60, '底部允许肩胛微前放拉长中背，拉回时夹紧菱形肌与中下斜方停 1 秒。', '拉回呼气，前放吸气', '含胸耸肩只用手臂往回拉。', 'row'],
  ['gym_db_row', '单臂哑铃划船', '背', '哑铃', '#7dd3fc', 3, 12, 22.5, 45, 60, '一手扶凳锁稳躯干，哑铃向后斜上方画弧拉往胯部口袋方向。', '上拉呼气，下放吸气', '躯干大幅度拧转借力甩起。', 'row'],

  ['gym_squat', '杠铃深蹲', '腿', '杠铃', '#a5b4fc', 4, 8, 70, 45, 120, '360° 腹内压吸气锁稳，足底三点抓地，髋膝同步折叠至大腿平行或略低。', '吸气憋压下蹲，站过半程呼气', '脚跟离地或膝盖内扣、屁股眨眼塌腰。', 'squat'],
  ['gym_leg_press', '45° 倒蹬腿举机', '腿', '固定器械', '#a5b4fc', 4, 12, 120, 45, 90, '全脚掌踩稳踏板，慢放至膝关节充分屈曲但不允许臀部和尾椎翘离椅垫。', '下放吸气，蹬起呼气', '下放过深导致骨盆翻卷、腰椎翘起离开靠背。', 'squat'],
  ['gym_rdl', '罗马尼亚硬拉（RDL）', '腿', '杠铃', '#a5b4fc', 4, 10, 60, 45, 90, '微屈膝 15° 锁死角度，纯靠臀部水平后推拉长腘绳肌，杠铃贴腿过膝下即起身。', '后推吸气，夹臀站直呼气', '超过柔韧极限硬下放导致弯腰代偿。', 'hinge'],
  ['gym_leg_ext', '坐姿腿屈伸机', '腿', '固定器械', '#a5b4fc', 3, 12, 40, 40, 60, '靠背贴紧固定髋部，专注股四头肌与股直肌顶峰停顿 1 秒、慢放 3 秒。', '踢起呼气，下放吸气', '猛踢甩动砸回配重片。', 'lunge'],
  ['gym_leg_curl', '坐姿 / 俯卧腿弯举机', '腿', '固定器械', '#a5b4fc', 3, 12, 35, 40, 60, '压腿垫锁稳骨盆防翘臀，在充分拉长起始位可控发力屈膝。', '弯举呼气，还原吸气', '借助屁股猛抬借力拉起。', 'hinge'],
  ['gym_calf_machine', '站姿 / 坐姿提踵机', '腿', '固定器械', '#a5b4fc', 4, 15, 40, 45, 45, '脚跟沉至最低点停顿 1–2 秒消掉跟腱反弹，直膝练腓肠肌、屈膝 90° 练比目鱼肌。', '踮起呼气，沉底吸气', '弹簧式快速上下抖脚借跟腱弹性。', 'calf'],

  ['gym_db_ohp', '坐姿哑铃推举（肩胛平面）', '肩', '哑铃', '#fbbf24', 4, 10, 15, 40, 75, '大臂微向前收 30° 进入肩胛平面，夹臀收肋不反弓腰，垂直推过头顶。', '推起呼气，下放吸气', '腰椎大幅反弓变成“坐姿上斜卧推”。', 'press'],
  ['gym_lat_raise_db', '哑铃/绳索侧平举', '肩', '哑铃', '#fbbf24', 4, 15, 7.5, 40, 45, '沉肩沿肩胛平面往两侧远远甩出至齐肩高，摒弃“大拇指朝下倒水”内旋。', '抬起呼气，慢放吸气', '大重量耸肩甩腰，全靠上斜方拉起。', 'raise'],
  ['gym_face_pull', '龙门架绳索面拉（Face Pull）', '肩', '龙门架', '#fbbf24', 3, 15, 15, 40, 45, '拉向眉心同时前臂外旋成“双招财猫 W 型”，同步练三角肌后束与肩袖外旋。', '拉回呼气，还原吸气', '手肘下垂或借身体后倒甩拉。', 'pull'],
  ['gym_reverse_fly', '蝴蝶机反向飞鸟', '肩', '固定器械', '#fbbf24', 3, 15, 25, 40, 45, '掌心相对或微向下，肩后束主导水平向后打开，控制离心不猛甩。', '打开呼气，合拢吸气', '一上来先猛夹死肩胛骨让斜方肌抢光。', 'pull'],

  ['gym_incline_curl', '45° 上斜哑铃弯举', '手臂', '哑铃', '#f9a8d4', 3, 12, 10, 40, 60, '大臂垂在体后充分拉长二头长头，手肘固定不前移，掌心朝上旋后弯举。', '弯举呼气，慢放吸气', '甩动大臂与腰椎借惯性甩起。', 'curl'],
  ['gym_hammer_curl', '哑铃锤式弯举', '手臂', '哑铃', '#f9a8d4', 3, 12, 12.5, 40, 60, '大拇指朝上对握，稳定肘关节集中刺激肱桡肌与深层肱肌增加手臂厚度。', '弯举呼气，下放吸气', '手腕向内过度扭转代偿。', 'curl'],
  ['gym_triceps_oh', '绳索过顶臂屈伸', '手臂', '龙门架', '#f9a8d4', 3, 12, 20, 40, 60, '大臂高举贴耳预拉长三头肌长头，只屈伸肘关节充分拉满底端拉伸位。', '伸直呼气，下放吸气', '手肘大幅外撇或塌腰顶肚。', 'press'],
  ['gym_triceps_pushdown', '绳索直杆/V把下压', '手臂', '龙门架', '#f9a8d4', 3, 12, 25, 40, 45, '大臂夹紧体侧钉死不动，由肘伸展压至底部锁定三头外侧头。', '下压呼气，还原吸气', '整个人压上去用体重往下怼。', 'press'],

  ['gym_hanging_raise', '悬垂举腿 / 罗马椅抬腿', '核心', '自重/器械', '#6ee7b7', 3, 12, 0, 40, 60, '抬过水平后必须把骨盆与屁股继续往胸口方向卷翻上去，才能真正吃到下腹直肌。', '卷腹上抬呼气，慢放吸气', '骨盆不动只直腿甩来甩去，全练髂腰肌。', 'legRaise'],
  ['gym_cable_crunch', '绳索跪姿负重卷腹', '核心', '龙门架', '#6ee7b7', 3, 15, 25, 40, 60, '髋部固定不后坐，纯靠胸口向肚脐卷曲折叠脊柱，绳索贴住额侧不掰脖子。', '卷下呼气，还原吸气', '靠屁股往脚后跟坐下去来往下拉绳索。', 'curl'],
];

export const exercises = [
  ...rows.map(([id, name, group, color, sec, how, breath, mistake, pose, bilateral, equipment]) => ({
    id,
    name,
    category: categories[group],
    color,
    sec,
    sets: 1,
    reps: 10,
    weight: 0,
    rest: 10,
    how,
    breath,
    mistake,
    pose,
    bilateral: !!bilateral,
    band: group === 3,
    equipment,
    stretchGroup: existingStretchGroups[id]?.[0],
    bodyPart: existingStretchGroups[id]?.[1],
  })),
  ...extraStretches.map(([id, name, stretchGroup, bodyPart, how, mistake, pose, bilateral = true]) => ({
    id,
    name,
    stretchGroup,
    bodyPart,
    how,
    mistake,
    pose,
    bilateral,
    category: '拉伸',
    color: stretchGroup === '推日' ? '#efbed5' : stretchGroup === '拉日' ? '#a1dced' : '#b3c4ee',
    sec: 30,
    sets: 1,
    reps: 10,
    weight: 0,
    rest: 10,
    breath: '自然呼吸，呼气时放松肩颈',
    band: false,
  })),
];
export const gymExercises = gymRows.map(
  ([id, name, bodyPart, equipment, color, sets, reps, weight, sec, rest, how, breath, mistake, pose]) => ({
    id,
    name,
    bodyPart,
    equipment,
    category: '器械',
    color,
    sets,
    reps,
    weight,
    sec,
    rest,
    how,
    breath,
    mistake,
    pose,
    bilateral: id === 'gym_db_row',
    band: false,
  }),
);
export const allExercises = [...exercises, ...gymExercises];
export const byId = new Map(allExercises.map((ex) => [ex.id, ex]));
export function itemFor(ex) {
  return {
    exerciseId: ex.id,
    sec: ex.sec,
    sets: ex.sets,
    reps: ex.reps ?? 10,
    weight: ex.weight ?? 0,
    rest: ex.rest,
  };
}
export const gymPresets = [
  {
    id: 'gym_push_chest',
    name: '今日推日 · 胸肩三头',
    exercises: ['gym_bench_flat', 'gym_incline_db', 'gym_cable_fly', 'gym_db_ohp', 'gym_lat_raise_db', 'gym_triceps_oh']
      .map((id) => itemFor(byId.get(id))),
  },
  {
    id: 'gym_pull_back',
    name: '今日拉日 · 背阔二头',
    exercises: ['gym_pullup', 'gym_barbell_row', 'gym_lat_pulldown', 'gym_face_pull', 'gym_incline_curl', 'gym_hammer_curl']
      .map((id) => itemFor(byId.get(id))),
  },
  {
    id: 'gym_legs_core',
    name: '今日腿日 · 蹲拉小腿',
    exercises: ['gym_squat', 'gym_rdl', 'gym_leg_press', 'gym_leg_ext', 'gym_calf_machine', 'gym_hanging_raise']
      .map((id) => itemFor(byId.get(id))),
  },
];
export const presets = [
  ...categories.map((name) => ({
    id: name,
    name,
    exercises: exercises
      .filter(
        (ex) =>
          ex.category === name &&
          !ex.equipment &&
          (name !== '拉伸' || !extraStretches.some(([id]) => id === ex.id)),
      )
      .map(itemFor),
  })),
  ...stretchGroups.map((group) => ({
    id: group + '拉伸',
    name: group + '拉伸',
    exercises: exercises.filter((ex) => ex.stretchGroup === group).map(itemFor),
  })),
];
export function bounded(value, fallback, min, max) {
  const number = Number(value);
  return value === '' || value == null || !Number.isFinite(number)
    ? fallback
    : Math.max(min, Math.min(max, Math.round(number)));
}
export function boundedWeight(value, fallback, min = 0, max = 400) {
  const number = Number(value);
  return value === '' || value == null || !Number.isFinite(number)
    ? fallback
    : Math.max(min, Math.min(max, Math.round(number * 2) / 2));
}
export function normalizeItems(items = []) {
  return items.flatMap((item) => {
    const ex = byId.get(item?.exerciseId);
    return ex
      ? [
          {
            exerciseId: ex.id,
            sec: bounded(item.sec, ex.sec, 1, 600),
            sets: bounded(item.sets, ex.sets, 1, 20),
            reps: bounded(item.reps, ex.reps ?? 10, 1, 100),
            weight: boundedWeight(item.weight, ex.weight ?? 0, 0, 400),
            rest: bounded(item.rest, ex.rest, 0, 300),
          },
        ]
      : [];
  });
}
export function timelineFor(items) {
  const phases = [];
  const plan = normalizeItems(items);
  for (const [index, item] of plan.entries()) {
    const ex = byId.get(item.exerciseId);
    for (let set = 1; set <= item.sets; set++) {
      for (const side of ex.bilateral ? ['左', '右'] : ['']) {
        phases.push({
          type: 'work',
          ex,
          index,
          set,
          sets: item.sets,
          side,
          sec: item.sec,
        });
      }
      if (item.rest && (set < item.sets || index < plan.length - 1)) {
        phases.push({ type: 'rest', ex, index, set, sets: item.sets, sec: item.rest });
      }
    }
  }
  return phases;
}
export function clockText(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

export const preparationMs = 5000;

export function newSession(now, readyMs = 0) {
  return {
    readyMs,
    index: 0,
    elapsed: 0,
    progress: 0,
    last: now,
    paused: false,
    ended: false,
    completed: [],
    setSignal: 0,
    visit: 0,
  };
}
export function sessionStats(phases, state) {
  const done = new Set(state.completed);
  const sets = new Map();
  const actions = new Set();
  for (const [i, p] of phases.entries()) {
    if (p.type !== 'work') continue;
    const key = p.index + '-' + p.set;
    sets.set(key, (sets.get(key) ?? true) && done.has(i));
    if (done.has(i)) actions.add(p.ex.id);
  }
  return {
    seconds: Math.floor(state.elapsed / 1000),
    actions: actions.size,
    sets: [...sets.values()].filter(Boolean).length,
  };
}
export function updateSession(phases, state, { type, now }) {
  if (state.ended) return state;
  let { index, progress, elapsed, completed, setSignal, visit } = state;
  let delta = state.paused ? 0 : Math.max(0, now - state.last);
  const preparing = state.readyMs > 0;
  const readyUsed = Math.min(state.readyMs, delta);
  const readyMs = preparing && type === 'next' ? 0 : state.readyMs - readyUsed;
  delta -= readyUsed;
  while (delta > 0 && index < phases.length) {
    const phase = phases[index];
    const needed = phase.sec * 1000 - progress;
    const used = Math.min(delta, needed);
    progress += used;
    elapsed += used;
    delta -= used;
    if (used < needed) break;
    if (phase.type === 'work' && !completed.includes(index)) {
      completed = [...completed, index];
      if (!phase.ex.bilateral || completed.includes(phase.side === '左' ? index + 1 : index - 1)) setSignal++;
    }
    index++;
    visit++;
    progress = 0;
  }
  if (!preparing && index < phases.length && (type === 'next' || type === 'prev')) {
    const current = phases[index];
    let target;
    if (type === 'prev') {
      const previousItem = current.type === 'rest' ? current.index : current.index - 1;
      target = phases.findIndex((p) => p.index === previousItem && p.type === 'work');
    } else {
      target = phases.findIndex(
        (p, i) => i > index && p.type === 'work' && (current.type === 'rest' || p.index !== current.index),
      );
      if (target < 0) target = phases.length;
    }
    if (target >= 0) {
      index = target;
      progress = 0;
      visit++;
    }
  }
  return {
    readyMs,
    index,
    progress,
    elapsed,
    completed,
    setSignal,
    visit,
    last: now,
    paused: type === 'pause' ? !state.paused : state.paused,
    ended: index >= phases.length || type === 'end',
  };
}
