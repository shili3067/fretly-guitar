// 香味实验室 · 知识库、原料档案、名香反编译库、香水编年史与高维嗅觉算法

export const FAMILIES = [
  { id: 'citrus', name: '柑橘调', en: 'Citrus', color: '#f2d16d', desc: '活泼清爽、高挥发度，犹如晨光初绽的晶莹气泡。', traits: ['清冽醒神', '无负担', '挥发快'] },
  { id: 'floral', name: '花香调', en: 'Floral', color: '#e7889e', desc: '柔美丰盈、情感层次丰富，从清雅白花到馥郁晚香。', traits: ['优雅浪漫', '骨架柔韧', '中调核心'] },
  { id: 'woody', name: '木质调', en: 'Woody', color: '#fda16f', desc: '温暖干燥、深邃静谧，源自树干、根茎与干燥树皮。', traits: ['克制内敛', '高级沉静', '绝佳骨架'] },
  { id: 'oriental', name: '东方琥珀调', en: 'Amber', color: '#d48872', desc: '浓郁温暖、丝绒质感，充满树脂、香草与异域香辛。', traits: ['性感厚实', '持香极长', '冬夜包裹感'] },
  { id: 'spicy', name: '辛香调', en: 'Spicy', color: '#e58f65', desc: '微麻干爽、温热与空气张力，赋予香气温度与火花。', traits: ['体温微热', '空气张力', '打破平庸'] },
  { id: 'aquatic_green', name: '绿意水生调', en: 'Green / Marine', color: '#75ccaa', desc: '青翠汁液、晨间露水与咸涩海风，轻盈空灵而旷远。', traits: ['空气透亮', '盐感微风', '雨后森林'] },
  { id: 'musk', name: '麝香贴肤调', en: 'Musk / Skin', color: '#b19af5', desc: '干净皂感、体温微热与棉织物般的安抚感，定香之王。', traits: ['贴肤伪体香', '温柔绵长', '最强定香'] },
];

export const RADAR_AXES = [
  { key: 'citrus', label: '柑橘清冽' },
  { key: 'floral', label: '花香柔美' },
  { key: 'woody', label: '木质干燥' },
  { key: 'oriental', label: '琥珀树脂' },
  { key: 'spicy', label: '温辛空气' },
  { key: 'aquatic_green', label: '绿叶海盐' },
  { key: 'musk', label: '贴肤麝香' },
];

export const RAW_INGREDIENTS = [
  // --- 前调区 (Top Notes, 挥发快 15-30min) ---
  {
    id: 'bergamot', code: 'T-01', name: '意大利佛手柑', en: 'Bergamot', tier: 'top', family: 'citrus',
    liquidColor: '#f7d358', volatility: '快',
    desc: '微苦清甜的贵族柑橘，带有轻微花香气息，几乎所有高级香水的前调灵魂。',
    scent: '明亮·清冽·微苦花果',
    tenacity: '0.5h',
    vector: { citrus: 95, floral: 15, woody: 5, oriental: 0, spicy: 5, aquatic_green: 10, musk: 0 }
  },
  {
    id: 'mandarin', code: 'T-02', name: '西西里蜜橘', en: 'Mandarin', tier: 'top', family: 'citrus',
    liquidColor: '#fca34d', volatility: '快',
    desc: '甘甜多汁、阳光温润的橘皮果肉香，为香调注入亲和与晨曦温度。',
    scent: '温暖·甘甜·多汁果香',
    tenacity: '0.5h',
    vector: { citrus: 90, floral: 10, woody: 0, oriental: 10, spicy: 0, aquatic_green: 5, musk: 0 }
  },
  {
    id: 'grapefruit', code: 'T-03', name: '粉红葡萄柚', en: 'Grapefruit', tier: 'top', family: 'citrus',
    liquidColor: '#fb7185', volatility: '快',
    desc: '带有微苦多酚的酸爽果肉，具有极强的水润穿透力与爽脆感。',
    scent: '苦涩·爽脆·气泡感',
    tenacity: '0.4h',
    vector: { citrus: 95, floral: 5, woody: 10, oriental: 0, spicy: 10, aquatic_green: 15, musk: 0 }
  },
  {
    id: 'cardamom', code: 'T-04', name: '危地马拉小豆蔻', en: 'Cardamom', tier: 'top', family: 'spicy',
    liquidColor: '#d97706', volatility: '中偏快',
    desc: '清凉温润、带有轻微桉树脑感的芳香辛香，赋予香水克制的高级暖意，事后清晨之魂。',
    scent: '微辛·芳香·温润体温',
    tenacity: '1.5h',
    vector: { citrus: 10, floral: 5, woody: 30, oriental: 20, spicy: 85, aquatic_green: 15, musk: 10 }
  },
  {
    id: 'pink_pepper', code: 'T-05', name: '留尼汪粉红胡椒', en: 'Pink Pepper', tier: 'top', family: 'spicy',
    liquidColor: '#f43f5e', volatility: '快',
    desc: '干燥微麻、带有轻盈果香的花香辛香，瞬间引爆前调活力而无黑胡椒的呛辣。',
    scent: '干爽·轻辛·晶莹火花',
    tenacity: '1h',
    vector: { citrus: 25, floral: 20, woody: 15, oriental: 5, spicy: 80, aquatic_green: 5, musk: 0 }
  },
  {
    id: 'mint', code: 'T-06', name: '冷杉留兰薄荷', en: 'Mint & Fir', tier: 'top', family: 'aquatic_green',
    liquidColor: '#38bdf8', volatility: '极快',
    desc: '冰爽透澈的冷意，瞬间唤醒鼻腔，带来晨间山涧般的微凉。',
    scent: '冰凉·清爽·醒神',
    tenacity: '0.3h',
    vector: { citrus: 15, floral: 0, woody: 15, oriental: 0, spicy: 10, aquatic_green: 95, musk: 0 }
  },
  {
    id: 'fig_leaf', code: 'T-07', name: '地中海无花果叶', en: 'Fig Leaf', tier: 'top', family: 'aquatic_green',
    liquidColor: '#4ade80', volatility: '中偏快',
    desc: '折断枝条时溢出的青翠白浆汁液，带着被日光暴晒后的树皮清涩。',
    scent: '青绿·微苦·生涩枝叶',
    tenacity: '2h',
    vector: { citrus: 10, floral: 10, woody: 35, oriental: 5, spicy: 0, aquatic_green: 90, musk: 5 }
  },

  // --- 中调区 (Heart Notes, 核心灵魂 2-4h) ---
  {
    id: 'cedarwood', code: 'H-01', name: '弗吉尼亚雪松', en: 'Cedarwood', tier: 'heart', family: 'woody',
    liquidColor: '#b45309', volatility: '中',
    desc: '干净干燥的铅笔木屑香，肃穆而沉静，是现代沙龙木质香调最完美的骨架原料。',
    scent: '干燥·沉肃·铅笔木香',
    tenacity: '6h',
    vector: { citrus: 5, floral: 0, woody: 95, oriental: 10, spicy: 10, aquatic_green: 5, musk: 5 }
  },
  {
    id: 'sandalwood', code: 'H-02', name: '迈索尔檀香', en: 'Sandalwood', tier: 'heart', family: 'woody',
    liquidColor: '#ca8a04', volatility: '慢',
    desc: '温润如玉、带有一丝奶滑醇厚的贵重木香，安抚神经，质感如丝绸。',
    scent: '奶润·醇厚·安宁温润',
    tenacity: '12h',
    vector: { citrus: 0, floral: 10, woody: 90, oriental: 30, spicy: 5, aquatic_green: 0, musk: 20 }
  },
  {
    id: 'rose', code: 'H-03', name: '格拉斯大马士革玫瑰', en: 'Damask Rose', tier: 'heart', family: 'floral',
    liquidColor: '#fb7185', volatility: '中',
    desc: '花中之后，带有露水花瓣的清甜与深邃的蜂蜜蜜腺气息，张力十足。',
    scent: '馥郁·清甜·浪漫骨架',
    tenacity: '4h',
    vector: { citrus: 5, floral: 95, woody: 10, oriental: 15, spicy: 10, aquatic_green: 10, musk: 5 }
  },
  {
    id: 'jasmine', code: 'H-04', name: '摩洛哥小花茉莉', en: 'Jasmine', tier: 'heart', family: 'floral',
    liquidColor: '#fef08a', volatility: '中',
    desc: '清丽高贵与性感吲哚共存，极具层次感，能大幅提升香气华丽度。',
    scent: '幽雅·清透·丰盈白花',
    tenacity: '4.5h',
    vector: { citrus: 5, floral: 95, woody: 5, oriental: 20, spicy: 5, aquatic_green: 5, musk: 10 }
  },
  {
    id: 'geranium', code: 'H-05', name: '波旁天竺葵', en: 'Geranium', tier: 'heart', family: 'aquatic_green',
    liquidColor: '#86efac', volatility: '中',
    desc: '带有薄荷清凉绿意的草本玫瑰感，常用于为厚重木质调注入空气感。',
    scent: '草本·微凉·干爽绿意',
    tenacity: '3.5h',
    vector: { citrus: 10, floral: 45, woody: 15, oriental: 0, spicy: 10, aquatic_green: 75, musk: 0 }
  },
  {
    id: 'iris', code: 'H-06', name: '佛罗伦萨鸢尾根', en: 'Orris / Iris', tier: 'heart', family: 'floral',
    liquidColor: '#c084fc', volatility: '慢',
    desc: '世界上最昂贵的原料之一，带来极致细腻的丝绒粉质感与高贵书卷气。',
    scent: '粉质·丝绒·书卷雅致',
    tenacity: '8h',
    vector: { citrus: 0, floral: 70, woody: 40, oriental: 15, spicy: 0, aquatic_green: 15, musk: 25 }
  },
  {
    id: 'sea_salt', code: 'H-07', name: '布列塔尼海盐水生', en: 'Sea Salt Accord', tier: 'heart', family: 'aquatic_green',
    liquidColor: '#67e8f9', volatility: '中',
    desc: '潮润咸湿的浪花微风，去除了甜腻水生感，还原矿物与海盐结晶。',
    scent: '咸鲜·空气·海风矿物',
    tenacity: '3h',
    vector: { citrus: 15, floral: 0, woody: 10, oriental: 0, spicy: 5, aquatic_green: 95, musk: 10 }
  },
  {
    id: 'cypress', code: 'H-08', name: '托斯卡纳丝柏', en: 'Cypress', tier: 'heart', family: 'woody',
    liquidColor: '#15803d', volatility: '中',
    desc: '挺拔常绿树的松针清香，带有微苦药草与木质树脂的清旷之气。',
    scent: '苍翠·松针·清冽山林',
    tenacity: '4h',
    vector: { citrus: 10, floral: 0, woody: 85, oriental: 5, spicy: 15, aquatic_green: 45, musk: 0 }
  },

  // --- 后调区 (Base Notes, 定香留香 6-24h+) ---
  {
    id: 'white_musk', code: 'B-01', name: '亲肤白麝香', en: 'White Musk', tier: 'base', family: 'musk',
    liquidColor: '#e0e7ff', volatility: '极慢',
    desc: '如刚烘干的纯白棉衬衫包裹在带有体温的肌肤上，纯净、温柔、永恒定香。',
    scent: '干净·贴肤·温暖伪体香',
    tenacity: '18h',
    vector: { citrus: 0, floral: 10, woody: 10, oriental: 15, spicy: 5, aquatic_green: 5, musk: 95 }
  },
  {
    id: 'patchouli', code: 'B-02', name: '苏门答腊广藿香', en: 'Patchouli', tier: 'base', family: 'woody',
    liquidColor: '#78350f', volatility: '极慢',
    desc: '深邃泥土、微苦中草药与深林苔藓感，为香水赋予厚度和古典西普灵魂。',
    scent: '药香·泥土·幽邃底蕴',
    tenacity: '16h',
    vector: { citrus: 0, floral: 5, woody: 75, oriental: 35, spicy: 25, aquatic_green: 20, musk: 15 }
  },
  {
    id: 'vetiver', code: 'B-03', name: '海地香根草', en: 'Haitian Vetiver', tier: 'base', family: 'woody',
    liquidColor: '#854d0e', volatility: '慢',
    desc: '抓地极深的草本根茎，混杂着篝火烟熏感与大地湿润泥土，沉静坚韧。',
    scent: '烟熏·大地·干木根茎',
    tenacity: '14h',
    vector: { citrus: 5, floral: 0, woody: 90, oriental: 15, spicy: 15, aquatic_green: 20, musk: 10 }
  },
  {
    id: 'ambroxan', code: 'B-04', name: '降龙涎香醚', en: 'Ambroxan', tier: 'base', family: 'oriental',
    liquidColor: '#f1f5f9', volatility: '极慢',
    desc: '现代分子调香奇迹，带来晶莹通透的咸甜琥珀暖香，拥有惊人的空气扩散力。',
    scent: '空灵·琥珀·极强扩散',
    tenacity: '24h',
    vector: { citrus: 0, floral: 5, woody: 25, oriental: 85, spicy: 10, aquatic_green: 15, musk: 60 }
  },
  {
    id: 'vanilla', code: 'B-05', name: '马达加斯加波旁香草', en: 'Vanilla Bourbon', tier: 'base', family: 'oriental',
    liquidColor: '#f59e0b', volatility: '慢',
    desc: '绝非廉价甜精，而是带有木质与酒酿深沉底色的天然香草豆荚醇香。',
    scent: '绵润·微甜·安抚包容',
    tenacity: '14h',
    vector: { citrus: 0, floral: 10, woody: 15, oriental: 95, spicy: 10, aquatic_green: 0, musk: 25 }
  },
  {
    id: 'tonka_bean', code: 'B-06', name: '巴西零陵香豆', en: 'Tonka Bean', tier: 'base', family: 'oriental',
    liquidColor: '#b45309', volatility: '慢',
    desc: '含有高纯度天然香豆素，散发杏仁、干草与轻微烟草的暖甜，馥奇调基石。',
    scent: '暖甜·杏仁·干燥烟草',
    tenacity: '12h',
    vector: { citrus: 0, floral: 5, woody: 25, oriental: 90, spicy: 25, aquatic_green: 0, musk: 20 }
  },
  {
    id: 'frankincense', code: 'B-07', name: '阿曼绿乳香', en: 'Frankincense', tier: 'base', family: 'oriental',
    liquidColor: '#e2e8f0', volatility: '慢',
    desc: '树脂冷烟，寺庙静修般的清肃与神圣感，平复一切杂念。',
    scent: '冷烟·静谧·古寺树脂',
    tenacity: '12h',
    vector: { citrus: 10, floral: 0, woody: 40, oriental: 80, spicy: 25, aquatic_green: 5, musk: 15 }
  },
  {
    id: 'leather', code: 'B-08', name: '托斯卡纳烟熏皮革', en: 'Smoky Leather', tier: 'base', family: 'woody',
    liquidColor: '#451a03', volatility: '极慢',
    desc: '手工鞣制旧皮衣与篝火余烬的结合，沉实、粗粝而极度富有荷尔蒙。',
    scent: '皮革·烟熏·硬朗质感',
    tenacity: '18h',
    vector: { citrus: 0, floral: 0, woody: 80, oriental: 40, spicy: 30, aquatic_green: 0, musk: 25 }
  },
];

export const ICONIC_PERFUMES = [
  {
    id: 'loewe_001_man',
    name: '罗意威 · 事后清晨男香',
    en: 'Loewe 001 Man',
    house: 'Loewe',
    perfumer: 'Emilio Valeros',
    year: 2016,
    family: '木质花香调 (Woody Floral Musk)',
    tags: ['贴肤体温', '清晨微光', '克制性感', '伪体香天花板'],
    pyramid: {
      top: ['意大利佛手柑', '西西里蜜橘', '危地马拉小豆蔻'],
      heart: ['弗吉尼亚雪松', '迈索尔檀香', '托斯卡纳丝柏'],
      base: ['亲肤白麝香', '苏门答腊广藿香']
    },
    vibe: '“缠绵之后的清晨微光，第一缕晨曦透过百叶窗照在白色床单上”。既有干燥利落的雪松骨架，又被白麝香与小豆蔻烘托出极具亲近感的温暖体温。',
    secret: '为什么它能营造出惊人的“事后贴肤感”？核心秘密在于用小豆蔻（Cardamom）在前调提供如同微温呼吸般的芳香，搭配高比例雪松与白麝香，把木头的生硬完全柔化成肌肤的延展。',
    formula: { bergamot: 15, mandarin: 10, cardamom: 10, cedarwood: 25, sandalwood: 15, white_musk: 15, patchouli: 10 },
    radar: { citrus: 35, floral: 10, woody: 78, oriental: 22, spicy: 42, aquatic_green: 12, musk: 68 }
  },
  {
    id: 'terre_d_hermes',
    name: '爱马仕 · 大地',
    en: "Terre d'Hermès",
    house: 'Hermès',
    perfumer: 'Jean-Claude Ellena (JCE)',
    year: 2006,
    family: '木质辛香调 (Woody Spicy)',
    tags: ['矿物火石', '广袤大地', '极简留白', '男士必经之路'],
    pyramid: {
      top: ['粉红葡萄柚', '西西里蜜橘'],
      heart: ['留尼汪粉红胡椒', '波旁天竺葵'],
      base: ['弗吉尼亚雪松', '海地香根草', '苏门答腊广藿香']
    },
    vibe: '“站在泥土、岩石与天空之间，迎着吹过无垠荒野的风”。微苦多汁的葡萄柚与火石矿物，瞬间切入香根草和雪松的干燥坚韧。',
    secret: 'JCE大师极简水彩风代表作。不用浓重膏香，而是用葡萄柚的苦酸与粉红胡椒摩擦出“火石”感，中后调由香根草和雪松搭建出无可撼动的大地脊梁。',
    formula: { grapefruit: 20, mandarin: 10, pink_pepper: 15, geranium: 10, cedarwood: 25, vetiver: 15, patchouli: 5 },
    radar: { citrus: 52, floral: 12, woody: 82, oriental: 15, spicy: 58, aquatic_green: 24, musk: 18 }
  },
  {
    id: 'le_labo_santal_33',
    name: '勒拉博 · 檀香 33',
    en: 'Le Labo Santal 33',
    house: 'Le Labo',
    perfumer: 'Frank Voelkl',
    year: 2011,
    family: '木质馥奇调 (Woody Aromatic)',
    tags: ['干燥檀木', '书卷纸莎草', '旧皮鞍', '纽约沙龙经典'],
    pyramid: {
      top: ['危地马拉小豆蔻', '地中海无花果叶'],
      heart: ['佛罗伦萨鸢尾根', '弗吉尼亚雪松'],
      base: ['迈索尔檀香', '托斯卡纳烟熏皮革', '降龙涎香醚']
    },
    vibe: '“美国西部旷野的篝火，旧皮鞍与图书馆泛黄的书页”。空旷、干燥、清冷，完全不同于传统寺庙奶油檀香，充满了都市沙龙的高级疏离感。',
    secret: '彻底颠覆了东方甜檀香的刻板印象。用小豆蔻与无花果叶带来冷冽微青开场，以鸢尾根与雪松注入烟熏粉质，配合高浓缩檀香和皮革，形成标志性的“木屑书卷香”。',
    formula: { cardamom: 12, fig_leaf: 8, iris: 12, sandalwood: 35, cedarwood: 18, leather: 10, ambroxan: 5 },
    radar: { citrus: 8, floral: 22, woody: 88, oriental: 28, spicy: 38, aquatic_green: 20, musk: 34 }
  },
  {
    id: 'bleu_de_chanel',
    name: '香奈儿 · 蔚蓝',
    en: 'Bleu de Chanel',
    house: 'Chanel',
    perfumer: 'Jacques Polge',
    year: 2010,
    family: '木质芳香调 (Woody Aromatic)',
    tags: ['深蓝夜幕', '现代荷尔蒙', '层次分明', '商业香王者'],
    pyramid: {
      top: ['意大利佛手柑', '冷杉留兰薄荷', '留尼汪粉红胡椒'],
      heart: ['波旁天竺葵', '格拉斯大马士革玫瑰'],
      base: ['弗吉尼亚雪松', '迈索尔檀香', '降龙涎香醚', '阿曼绿乳香']
    },
    vibe: '“暗夜破晓时分，深蓝海岸激起的冷冽浪花与隐秘力量”。清凉果辛瞬间引爆，后调转入极具现代张力的稳健降龙涎香与沉郁木质。',
    secret: '商业香架构的教科书巅峰。利用薄荷与粉红胡椒产生冰火交融的爆发力，而现代分子降龙涎香醚（Ambroxan）带来如同发电机般的持续空间扩散感。',
    formula: { bergamot: 15, mint: 10, pink_pepper: 12, geranium: 8, cedarwood: 22, sandalwood: 13, ambroxan: 15, frankincense: 5 },
    radar: { citrus: 42, floral: 16, woody: 68, oriental: 40, spicy: 52, aquatic_green: 38, musk: 44 }
  },
  {
    id: 'diptyque_philosykos',
    name: '迪普提克 · 希腊无花果',
    en: 'Diptyque Philosykos',
    house: 'Diptyque',
    perfumer: 'Olivia Giacobetti',
    year: 1996,
    family: '绿叶木质调 (Aromatic Green)',
    tags: ['爱琴海阳光', '青绿汁液', '温润椰香', '伪体香果实'],
    pyramid: {
      top: ['地中海无花果叶', '意大利佛手柑'],
      heart: ['波旁天竺葵', '格拉斯大马士革玫瑰'],
      base: ['弗吉尼亚雪松', '马达加斯加波旁香草', '亲肤白麝香']
    },
    vibe: '“烈日照耀下的希腊果园，漫步在无花果树荫下”。咬开一片带青翠汁液的树叶，随之而来的是温润微甜的奶香椰果肉与干燥树干。',
    secret: '无花果香水难以逾越的高峰。调香师 Olivia 用无花果叶的微苦青绿与香草的醇滑奶香进行极致对冲，雪松与白麝香稳稳收底，不甜不腻，充满地中海的清澈空气。',
    formula: { fig_leaf: 25, bergamot: 12, geranium: 8, cedarwood: 25, vanilla: 10, white_musk: 20 },
    radar: { citrus: 28, floral: 18, woody: 62, oriental: 32, spicy: 8, aquatic_green: 78, musk: 54 }
  },
  {
    id: 'jo_malone_wood_sage',
    name: '祖玛珑 · 鼠尾草与海盐',
    en: 'Jo Malone Wood Sage & Sea Salt',
    house: 'Jo Malone London',
    perfumer: 'Christine Nagel',
    year: 2014,
    family: '海洋木质调 (Aromatic Marine)',
    tags: ['海浪白沫', '英伦海岸', '矿物海风', '清新旷远'],
    pyramid: {
      top: ['粉红葡萄柚', '西西里蜜橘'],
      heart: ['布列塔尼海盐水生', '波旁天竺葵'],
      base: ['弗吉尼亚雪松', '海地香根草', '亲肤白麝香']
    },
    vibe: '“海浪拍打在英格兰悬崖岩石上，咸涩海风卷起白色泡沫”。没有俗套的西瓜甜水生，只有纯净的矿物海盐感与崖壁野生灌木的清风。',
    secret: '打破传统“甜水生”常规，以真实的矿物海盐（Sea Salt）作为灵魂，搭配葡萄柚的爽脆与雪松的干爽，营造出如同站在岸边深吸一口凉气的旷达。',
    formula: { grapefruit: 15, mandarin: 5, sea_salt: 28, geranium: 12, cedarwood: 20, vetiver: 8, white_musk: 12 },
    radar: { citrus: 38, floral: 12, woody: 54, oriental: 8, spicy: 12, aquatic_green: 88, musk: 46 }
  }
];

// 创作命题挑战（游戏化趣味玩法）
export const CREATIVE_BRIEFS = [
  {
    id: 'brief_morning_sheets',
    title: '命题一：清晨白床单',
    en: 'Morning Linen & Breath',
    difficulty: 'Lv.2 入门',
    badge: '晨光伪体香',
    vibe: '缠绵过后的清晨微光，百叶窗投下的日光条纹，干净纯棉织物与体温的亲近依恋。',
    targetFam: 'woody',
    targetTraits: ['白麝香 >= 15%', '木质调 >= 20%', '含小豆蔻或柑橘前调', '总滴数 >= 50'],
    checkPass: (formula, profile) => {
      const total = profile.totalDrops;
      if (total < 50) return false;
      const muskPct = ((formula.white_musk ?? 0) / total) * 100;
      const woodyPct = (((formula.cedarwood ?? 0) + (formula.sandalwood ?? 0) + (formula.vetiver ?? 0)) / total) * 100;
      const topSpicyCitrus = ((formula.cardamom ?? 0) + (formula.bergamot ?? 0) + (formula.mandarin ?? 0)) / total * 100;
      return muskPct >= 14 && woodyPct >= 20 && topSpicyCitrus >= 12;
    },
    defaultTemplate: { bergamot: 15, mandarin: 10, cardamom: 10, cedarwood: 25, sandalwood: 15, white_musk: 20, patchouli: 5 },
    rewardExp: 80
  },
  {
    id: 'brief_rainy_forest',
    title: '命题二：暴雨针叶林',
    en: 'Rainforest Tempest',
    difficulty: 'Lv.3 进阶',
    badge: '冷冽青翠',
    vibe: '暴雨倾盆浇透托斯卡纳的古老冷杉与黑泥，折断的松针与潮湿矿物散发清冽空灵。',
    targetFam: 'woody',
    targetTraits: ['绿意水生 >= 20%', '丝柏或雪松 >= 25%', '含香根草或广藿泥土香', '总滴数 >= 50'],
    checkPass: (formula, profile) => {
      const total = profile.totalDrops;
      if (total < 50) return false;
      const greenPct = profile.vector.aquatic_green;
      const woodPct = (((formula.cypress ?? 0) + (formula.cedarwood ?? 0)) / total) * 100;
      const earthPct = (((formula.vetiver ?? 0) + (formula.patchouli ?? 0)) / total) * 100;
      return greenPct >= 20 && woodPct >= 24 && earthPct >= 8;
    },
    defaultTemplate: { mint: 10, fig_leaf: 15, cypress: 25, cedarwood: 20, vetiver: 15, sea_salt: 10, patchouli: 5 },
    rewardExp: 100
  },
  {
    id: 'brief_aegean_sun',
    title: '命题三：爱琴海日光无花果',
    en: 'Aegean Solitude & Salt',
    difficulty: 'Lv.3 进阶',
    badge: '地中海微风',
    vibe: '站在圣托里尼蓝色圆顶下，咸涩海风浪花拍打岩石，身边是结满青涩果实与滴淌白浆的无花果树。',
    targetFam: 'aquatic_green',
    targetTraits: ['无花果叶 >= 15%', '海盐水生 >= 15%', '佛手柑或葡萄柚 >= 10%', '总滴数 >= 50'],
    checkPass: (formula, profile) => {
      const total = profile.totalDrops;
      if (total < 50) return false;
      const figPct = ((formula.fig_leaf ?? 0) / total) * 100;
      const saltPct = ((formula.sea_salt ?? 0) / total) * 100;
      const citrusPct = (((formula.bergamot ?? 0) + (formula.grapefruit ?? 0)) / total) * 100;
      return figPct >= 14 && saltPct >= 14 && citrusPct >= 10;
    },
    defaultTemplate: { fig_leaf: 25, sea_salt: 20, bergamot: 15, geranium: 10, cedarwood: 20, white_musk: 10 },
    rewardExp: 100
  },
  {
    id: 'brief_midnight_library',
    title: '命题四：午夜壁炉旧书库',
    en: 'Midnight Stacks & Embers',
    difficulty: 'Lv.4 大师',
    badge: '羊皮纸与余烬',
    vibe: '深冬暴雪夜的大英图书馆深处，翻开泛黄的古老羊皮纸，远处壁炉木柴燃烧噼啪作响。',
    targetFam: 'oriental',
    targetTraits: ['烟熏皮革 >= 8%', '檀香或雪松 >= 25%', '含鸢尾根或香草豆荚', '总滴数 >= 50'],
    checkPass: (formula, profile) => {
      const total = profile.totalDrops;
      if (total < 50) return false;
      const leatherPct = ((formula.leather ?? 0) / total) * 100;
      const woodyPct = (((formula.sandalwood ?? 0) + (formula.cedarwood ?? 0)) / total) * 100;
      const warmPowderPct = (((formula.iris ?? 0) + (formula.vanilla ?? 0) + (formula.tonka_bean ?? 0)) / total) * 100;
      return leatherPct >= 7 && woodyPct >= 22 && warmPowderPct >= 12;
    },
    defaultTemplate: { cardamom: 8, iris: 12, sandalwood: 30, cedarwood: 18, leather: 12, vanilla: 10, tonka_bean: 10 },
    rewardExp: 120
  }
];

// 调香师等级与段位系统（统一使用标准矢量标识键，杜绝 Emoji）
export const PERFUMER_RANKS = [
  { level: 1, minExp: 0, title: '调香学徒', en: 'Apprentice Nose', badge: 'seedling', desc: '初入芳香工坊，辨识基础单体与挥发金字塔。' },
  { level: 2, minExp: 150, title: '独立配方师', en: 'Artisan Formulator', badge: 'flask', desc: '能娴熟掌控 25:40:35 黄金比，调和多重香调对冲。' },
  { level: 3, minExp: 400, title: '驻室调香师', en: 'Senior Perfumer', badge: 'temple', desc: '精通世界名香反编译逻辑，游刃有余地创作特定意境叙事。' },
  { level: 4, minExp: 800, title: '首席大鼻子', en: 'Master Nose', badge: 'crown', desc: '通感大师，将文学、触觉与音乐融入不可替代的传世之息。' },
];

export function getPerfumerRank(exp = 0) {
  for (let i = PERFUMER_RANKS.length - 1; i >= 0; i--) {
    if (exp >= PERFUMER_RANKS[i].minExp) {
      const current = PERFUMER_RANKS[i];
      const next = PERFUMER_RANKS[i + 1] ?? null;
      const progress = next
        ? Math.min(100, Math.round(((exp - current.minExp) / (next.minExp - current.minExp)) * 100))
        : 100;
      return { ...current, next, progress, exp };
    }
  }
  return { ...PERFUMER_RANKS[0], next: PERFUMER_RANKS[1], progress: 0, exp: 0 };
}

// 成就勋章列表（统一使用标准矢量标识键）
export const ACHIEVEMENTS = [
  { id: 'ach_first_blend', name: '工坊第一滴', badge: 'droplet', desc: '在调香台成功调配第一支香水配方并保存', exp: 30 },
  { id: 'ach_quiz_master', name: '香氛博学家', badge: 'scroll', desc: '完成所有 6 门大师课程并全对通过测验', exp: 90 },
  { id: 'ach_clone_master', name: '嗅觉猎犬', badge: 'target', desc: '与任意世界级名香配方达成 85% 以上相似度', exp: 80 },
  { id: 'ach_creative_challenge', name: '命题大师', badge: 'award', desc: '成功达成任意一项沙龙创作灵感命题挑战', exp: 100 },
  { id: 'ach_spray_ritual', name: '试香仪式', badge: 'spray', desc: '按压喷雾并生成第一张高定试香纸香评', exp: 30 },
  { id: 'ach_molecule_alchemist', name: '分子炼金术', badge: 'molecule', desc: '在配方中使用现代分子降龙涎香醚或亲肤白麝香', exp: 40 },
];

// 计算多原料混合后的真实液体颜色 (RGB 线性加权合成)
export function getLiquidBlendColor(formula) {
  const keys = Object.keys(formula).filter(k => (formula[k] ?? 0) > 0);
  const total = keys.reduce((s, k) => s + formula[k], 0);
  if (total <= 0) return 'rgba(230, 230, 245, 0.15)';

  let rTotal = 0; let gTotal = 0; let bTotal = 0;

  for (const k of keys) {
    const ing = RAW_INGREDIENTS.find(i => i.id === k);
    if (!ing || !ing.liquidColor) continue;
    const hex = ing.liquidColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16) || 200;
    const g = parseInt(hex.substring(2, 4), 16) || 200;
    const b = parseInt(hex.substring(4, 6), 16) || 200;
    const weight = formula[k] / total;
    rTotal += r * weight;
    gTotal += g * weight;
    bTotal += b * weight;
  }

  return `rgba(${Math.round(rTotal)}, ${Math.round(gTotal)}, ${Math.round(bTotal)}, 0.78)`;
}

// 计算当前配方与名香数据库的相似度算法
export function matchFormula(userFormula) {
  const userKeys = Object.keys(userFormula).filter(k => (userFormula[k] ?? 0) > 0);
  const totalDrops = userKeys.reduce((s, k) => s + userFormula[k], 0);
  if (totalDrops <= 0) return [];

  const userPct = {};
  for (const k of userKeys) {
    userPct[k] = (userFormula[k] / totalDrops) * 100;
  }

  const results = ICONIC_PERFUMES.map(perfume => {
    const target = perfume.formula;
    const targetKeys = Object.keys(target);
    const targetTotal = targetKeys.reduce((s, k) => s + target[k], 0);
    const targetPct = {};
    for (const k of targetKeys) targetPct[k] = (target[k] / targetTotal) * 100;

    // 原料交集点积匹配
    const allIngredients = new Set([...userKeys, ...targetKeys]);
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (const id of allIngredients) {
      const a = userPct[id] ?? 0;
      const b = targetPct[id] ?? 0;
      dotProduct += a * b;
      normA += a * a;
      normB += b * b;
    }

    const cosineRaw = normA > 0 && normB > 0 ? (dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))) : 0;
    const score = Math.round(cosineRaw * 100);

    // 智能调校建议
    const tips = [];
    for (const [id, tVal] of Object.entries(targetPct)) {
      const uVal = userPct[id] ?? 0;
      const ing = RAW_INGREDIENTS.find(i => i.id === id);
      if (uVal === 0 && tVal >= 10) {
        tips.push(`参考配方含「${ing?.name ?? id}」约 ${Math.round(tVal)}%`);
      } else if (uVal > 0 && uVal < tVal - 6) {
        tips.push(`「${ing?.name ?? id}」比例略低（当前 ${Math.round(uVal)}%，建议补至 ${Math.round(tVal)}%）`);
      }
    }

    for (const [id, uVal] of Object.entries(userPct)) {
      const tVal = targetPct[id] ?? 0;
      const ing = RAW_INGREDIENTS.find(i => i.id === id);
      if (tVal === 0 && uVal >= 12) {
        tips.push(`参考配方中没有「${ing?.name ?? id}」（当前 ${Math.round(uVal)}%）`);
      }
    }

    return {
      perfume,
      score,
      tips: tips.slice(0, 3)
    };
  });

  results.sort((a, b) => b.score - a.score);
  return results;
}

// 综合香气分析
export function analyzeScentProfile(userFormula) {
  const keys = Object.keys(userFormula).filter(k => (userFormula[k] ?? 0) > 0);
  const total = keys.reduce((s, k) => s + userFormula[k], 0);
  if (total <= 0) {
    return {
      summary: '调香台烧杯尚空，请在阶梯原料架挑选香精单体注入滴数。',
      primaryFamily: null,
      primaryFamName: '尚未调配',
      pyramidStatus: { top: 0, heart: 0, base: 0 },
      vector: { citrus: 0, floral: 0, woody: 0, oriental: 0, spicy: 0, aquatic_green: 0, musk: 0 },
      liquidColor: '#30313b',
      totalDrops: 0,
      activeNotesAtHour: () => []
    };
  }

  const pcts = {};
  const famMap = {};
  let top = 0; let heart = 0; let base = 0;
  const vector = { citrus: 0, floral: 0, woody: 0, oriental: 0, spicy: 0, aquatic_green: 0, musk: 0 };

  for (const k of keys) {
    const val = (userFormula[k] / total) * 100;
    pcts[k] = val;
    const ing = RAW_INGREDIENTS.find(i => i.id === k);
    if (!ing) continue;
    famMap[ing.family] = (famMap[ing.family] ?? 0) + val;
    if (ing.tier === 'top') top += val;
    if (ing.tier === 'heart') heart += val;
    if (ing.tier === 'base') base += val;

    if (ing.vector) {
      for (const axis of Object.keys(vector)) {
        vector[axis] += (ing.vector[axis] ?? 0) * (val / 100);
      }
    }
  }

  // 四舍五入雷达向量
  for (const ax of Object.keys(vector)) {
    vector[ax] = Math.round(vector[ax]);
  }

  const topFamilies = Object.entries(famMap).sort((a, b) => b[1] - a[1]);
  const primary = topFamilies[0]?.[0] ?? 'woody';
  const primaryFamName = FAMILIES.find(f => f.id === primary)?.name ?? '木质调';

  // 评价文字生成
  let impression = '';
  if (primary === 'woody') {
    impression = (pcts.white_musk ?? 0) > 10
      ? '以清朗深邃的木质为基底，融合亲肤白麝香，呈现出克制、干净且充满体温感的贴肤木质香。'
      : '以高比例雪松与檀香为主导，香气干燥深肃，具有如大教堂或图书馆木桌般的安宁骨架。';
  } else if (primary === 'citrus') {
    impression = '前奏充满晶莹活泼的柑橘气泡感，明亮清冽，适合夏日与晨间唤醒。';
  } else if (primary === 'floral') {
    impression = '中调花香丰盈盛放，细腻的玫瑰与茉莉勾勒出优雅而有张力的浪漫线条。';
  } else if (primary === 'aquatic_green') {
    impression = '海盐、无花果叶与旷野清风掠过，带来清澈、微咸而辽阔的水雾空气感。';
  } else if (primary === 'spicy') {
    impression = '小豆蔻与粉红胡椒提供温热微麻的空气张力，充满现代都市沙龙的破局感。';
  } else {
    impression = '温暖、深邃且富有包裹感的异域琥珀层次，持香绵长而富有性感余韵。';
  }

  const activeNotesAtHour = (hourVal) => {
    return keys.map(k => {
      const ing = RAW_INGREDIENTS.find(i => i.id === k);
      if (!ing) return null;
      let remainingWeight = 0;
      if (ing.tier === 'top') {
        remainingWeight = hourVal <= 0.5 ? 1 : (hourVal <= 1 ? 0.35 : 0.05);
      } else if (ing.tier === 'heart') {
        remainingWeight = hourVal <= 0.25 ? 0.4 : (hourVal <= 4 ? 1 : (hourVal <= 8 ? 0.4 : 0.1));
      } else {
        remainingWeight = hourVal <= 0.5 ? 0.3 : (hourVal <= 8 ? 0.85 : 1);
      }
      return {
        ...ing,
        activeIntensity: Math.round(pcts[k] * remainingWeight)
      };
    }).filter(item => item && item.activeIntensity > 0)
      .sort((a, b) => b.activeIntensity - a.activeIntensity);
  };

  return {
    summary: `当前主调：【${primaryFamName}】（占比 ${Math.round(topFamilies[0]?.[1] ?? 0)}%）。${impression}`,
    primaryFamily: primary,
    primaryFamName,
    pyramidStatus: { top: Math.round(top), heart: Math.round(heart), base: Math.round(base) },
    vector,
    totalDrops: total,
    activeNotesAtHour
  };
}

// 生成试香纸文学香评
export function generatePoeticReview(formula, profile, topMatch) {
  const fam = profile.primaryFamName || '木质调';
  const topNames = Object.keys(formula)
    .filter(k => RAW_INGREDIENTS.find(i => i.id === k)?.tier === 'top')
    .map(k => RAW_INGREDIENTS.find(i => i.id === k)?.name)
    .filter(Boolean);
  const heartNames = Object.keys(formula)
    .filter(k => RAW_INGREDIENTS.find(i => i.id === k)?.tier === 'heart')
    .map(k => RAW_INGREDIENTS.find(i => i.id === k)?.name)
    .filter(Boolean);
  const baseNames = Object.keys(formula)
    .filter(k => RAW_INGREDIENTS.find(i => i.id === k)?.tier === 'base')
    .map(k => RAW_INGREDIENTS.find(i => i.id === k)?.name)
    .filter(Boolean);

  let mood = '';
  if (fam.includes('木质')) {
    mood = '“如同一场走入无声针叶林的长旅，靴底下是干燥松针，空气里残留着被阳光晒透的雪松木香。”';
  } else if (fam.includes('水生') || fam.includes('绿意')) {
    mood = '“咸涩海风卷起白色浪沫，拍打在石灰岩悬崖上，折断的野无花果叶漫溢出清苦青翠的汁液。”';
  } else if (fam.includes('柑橘')) {
    mood = '“地中海清晨的第一道微曦，捏爆晶莹橘皮时溅射在空中的金色气泡，清醒而明澈。”';
  } else if (fam.includes('花香')) {
    mood = '“在黎明露水未散前摘下的玫瑰与夜茉莉，丝绒般的花瓣在体温浸润中缓缓舒展呼吸。”';
  } else {
    mood = '“午夜壁炉深处的安息香与波旁香草，像一条被体温捂暖的厚羊绒披肩，散发着安谧的隐秘暖意。”';
  }

  const matchText = topMatch && topMatch.score >= 60
    ? `与大师名作《${topMatch.perfume.name}》嗅觉骨架高度呼应（契合度 ${topMatch.score}%）`
    : `独具先锋沙龙气质的定制调香公式`;

  return {
    mood,
    matchText,
    pyramidDesc: {
      top: topNames.slice(0, 3).join(' · ') || '纯净微光',
      heart: heartNames.slice(0, 3).join(' · ') || '深沉主轴',
      base: baseNames.slice(0, 3).join(' · ') || '贴肤定香',
    }
  };
}
