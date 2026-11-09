// 速度不再按累计时长上锁：能不能提速由「速度阶梯」（连续 3 遍弹干净）决定。
export const tempoPresets = [50, 60, 70, 80, 100, 120];
export const TEMPO_MIN = 30;
export const TEMPO_MAX = 200;

export const clampTempo = value => Math.min(TEMPO_MAX, Math.max(TEMPO_MIN, Math.round(Number(value) || 50)));
