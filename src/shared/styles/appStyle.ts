import type { Settings } from '@/shared/types';

export const APP_STYLES = [
  {
    value: 'tech',
    label: '科技矩阵',
    description: '深色界面、青绿色强调和细网格质感，适合高密度管理。'
  },
  {
    value: 'calm',
    label: '清爽办公',
    description: '白底、蓝色主色，适合日常管理。'
  },
  {
    value: 'night',
    label: '夜间高对比',
    description: '深色背景、绿色强调，适合弱光环境。'
  },
  {
    value: 'forest',
    label: '森林柔和',
    description: '低饱和绿色，视觉更温和。'
  },
  {
    value: 'graphite',
    label: '石墨极简',
    description: '中性色为主，减少色彩干扰。'
  }
] as const;

export type AppStyle = (typeof APP_STYLES)[number]['value'];

export function applyAppearance(theme: Settings['theme'], appStyle: Settings['appStyle']) {
  const root = document.documentElement;
  root.dataset.appStyle = appStyle;

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldUseDark = appStyle === 'tech' || theme === 'dark' || (theme === 'system' && prefersDark);

  root.classList.toggle('dark', shouldUseDark);
}
