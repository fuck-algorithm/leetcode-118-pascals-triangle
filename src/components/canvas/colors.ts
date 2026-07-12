// src/components/canvas/colors.ts

/**
 * Canvas 渲染专用颜色映射。
 * 与 theme.css 中的 CSS 变量保持对齐，因 D3 操作 SVG 属性无法直接用 CSS 变量，
 * 故在此显式声明颜色字面量。修改配色时需与 theme.css 同步。
 */
export const themeColors = {
  nodeDefaultFill: '#334155',
  nodeDefaultStroke: '#64748b',
  nodeActiveFill: '#22c55e',
  nodeActiveStroke: '#16a34a',
  nodeComputingFill: '#f59e0b',
  nodeComputingStroke: '#d97706',
  nodeCompletedFill: '#3b82f6',
  nodeCompletedStroke: '#2563eb',

  lineColor: '#475569',
  arrowColor: '#f59e0b',
  arrowLabelColor: '#fbbf24',
  dataflowLeftColor: '#06b6d4',
  dataflowRightColor: '#ec4899',

  annotationText: '#f1f5f9',
  annotationBg: 'rgba(15, 23, 42, 0.92)',
  formulaColor: '#fbbf24',
  rowLabelColor: '#94a3b8',

  nodeValueText: '#f1f5f9',
  nodeIndexText: '#64748b',
} as const;

export type ThemeColors = typeof themeColors;
