// 练习引擎和 React 之间的桥：引擎发布界面状态，组件按 key 订阅；按钮调用 actions。
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';

const state = {};
const listeners = new Map();
const subscribers = new Map();
export const actions = {};

const isPlain = value => value && Object.getPrototypeOf(value) === Object.prototype;
function same(a, b) {
  if (Object.is(a, b)) return true;
  if (!isPlain(a) || !isPlain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.is(a[key], b[key]));
}

function subscribeTo(key) {
  if (!subscribers.has(key)) {
    subscribers.set(key, callback => {
      if (!listeners.has(key)) listeners.set(key, new Set());
      listeners.get(key).add(callback);
      return () => listeners.get(key).delete(callback);
    });
  }
  return subscribers.get(key);
}

export const ui = {
  get: key => state[key],
  set(key, value) {
    if (same(state[key], value)) return;
    state[key] = value;
    listeners.get(key)?.forEach(callback => callback());
  },
  /** 立刻提交待渲染的更新。乐谱挂载前要用：它需要量到最新的布局。 */
  flush() { flushSync(() => {}); },
};

export const useUi = key => useSyncExternalStore(subscribeTo(key), () => state[key]);
