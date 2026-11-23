import { sumDay } from './records.js';

export const minute = 60_000;
export const hour = 60 * minute;
const dayLength = 24 * hour;

const detailedStages = [
  {
    hours: 1, label: '第一份练习记录', icon: 'sprout',
    takeaways: [
      ['吉他', '认得六根空弦，能调音，跟着节拍器打四拍。'],
      ['摄影', '对同一主体拍远、中、近三张，说出各自把注意力引向哪里。'],
    ],
  },
  {
    hours: 2, label: '一场世界纪录马拉松', icon: 'sprout',
    reference: {
      text: '2026 年伦敦马拉松，Sabastian Sawe 用 1 小时 59 分 30 秒跑完全程。',
      source: '吉尼斯世界纪录',
      url: 'https://www.guinnessworldrecords.com/world-records/64779-fastest-marathon-male',
    },
    takeaways: [
      ['香味实验室', '用试香纸盲闻三种气味，记下差异，复闻一次。'],
      ['健身', '记录一个动作的重量、次数和主观用力程度，留下下次能比较的基线。'],
    ],
  },
  {
    hours: 8, label: '慢速换和弦、重排构图', icon: 'sprout',
    takeaways: [
      ['吉他', '跟节拍器慢速换两个和弦，听出换弦时有没有丢拍。'],
      ['审美', '拆一张图的视觉重心、对比和留白，用草图重排一次。'],
      ['穿搭', '用同一件单品搭出两套，拍照比较比例和色彩。'],
    ],
  },
  {
    hours: 24, label: '录一首歌，选一组照片', icon: 'branch',
    takeaways: [
      ['吉他', '用能稳住的速度录完一首简单的曲子，回听并标出最容易掉拍的一段。'],
      ['摄影', '围绕一个主题选出五张照片，排好顺序，并说清楚为什么删掉其他照片。'],
      ['香味实验室', '隔一段时间复闻同一支香，写下开场、变化和收尾。'],
    ],
  },
  {
    hours: 50, label: '对比两次训练、两版设计', icon: 'branch',
    takeaways: [
      ['健身', '对照初始记录，比较同一动作的重量、次数和完成质量。'],
      ['审美', '对同一个题材做两版设计，用同一套标准对照信息层级和可读性。'],
    ],
  },
  {
    hours: 100, label: '读新谱，去陌生场地拍照', icon: 'branch',
    takeaways: [
      ['吉他', '拿到一首陌生的简单曲谱，先找节奏和重复段，再独立拆小节练。'],
      ['摄影', '到一个陌生场地，按光线和空间选择机位，拍出一组连贯的照片。'],
      ['穿搭', '按真实场合、天气和行动需求搭配，试穿后调整。'],
    ],
  },
  {
    hours: 200, label: '试两版配方，录两版伴奏', icon: 'branch',
    reference: {
      text: '阿波罗 11 号从发射到溅落，用了 195 小时 18 分 35 秒。',
      source: 'NASA 任务档案',
      url: 'https://www.nasa.gov/history/apollo-11-mission-overview/',
    },
    takeaways: [
      ['香味实验室', '围绕同一个主题做两版试香，每次只改一个变量，用盲闻决定保留哪一版。'],
      ['吉他', '给熟悉的旋律试两种伴奏，录下来比较节奏和听感。'],
      ['健身', '复盘一段训练记录，找出停滞在哪个动作，定下下一阶段要验证的调整。'],
    ],
  },
  {
    hours: 500, label: '编一本摄影集，录一组曲目', icon: 'crown',
    takeaways: [
      ['摄影', '从多个项目里选出一组作品，按主题编排，并根据外部反馈做第二版。'],
      ['吉他', '录一组风格有区别的曲目，让人听出你在节奏、音色和力度上的选择。'],
      ['审美', '说明三个关键设计取舍，用修改前后的版本检验它们。'],
    ],
  },
  {
    hours: 1000, label: '你做到了', icon: 'crown',
  },
];

const checkpoints = [4, 6, 12, 16, 32, 40, 60, 75, 90,
  ...Array.from({ length: 15 }, (_, index) => 125 + index * 25).filter(hours => hours !== 200),
  ...Array.from({ length: 9 }, (_, index) => 550 + index * 50)];
const stages = [...detailedStages, ...checkpoints.map(hours => ({ hours }))]
  .sort((a, b) => a.hours - b.hours);

export function reachedMilestoneHours(totalMs) {
  return stages.findLast(stage => totalMs >= stage.hours * hour)?.hours ?? 0;
}

export function learningMilestones(activity, totalMs) {
  let datedMs = 0;
  const dates = Object.keys(activity).sort().map(day => {
    datedMs += sumDay(activity[day]);
    return { day, cumulativeMs: datedMs };
  });
  const undatedMs = Math.max(0, totalMs - datedMs);
  return stages.map(stage => {
    const goal = stage.hours * hour;
    const reached = totalMs >= goal;
    const latest = reached && dates.find(entry => entry.cumulativeMs >= goal);
    // 旧存档只有时长时，仅在这些时长不会改变达成日期的情况下显示日期。
    const dated = latest && goal > undatedMs &&
      dates.find(entry => entry.cumulativeMs + undatedMs >= goal) === latest;
    return {
      ...stage, goal, reached,
      date: dated ? latest.day : null,
      elapsedDays: dated ? (Date.parse(latest.day) - Date.parse(dates[0].day)) / dayLength : null,
    };
  });
}
