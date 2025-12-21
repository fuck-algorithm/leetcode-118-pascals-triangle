// 支持的编程语言
export type Language = 'java' | 'python' | 'golang' | 'javascript';

// 算法步骤
export interface AlgorithmStep {
  id: number;
  description: string;
  // 当前行高亮（各语言对应的行号）
  highlightLines: Record<Language, number[]>;
  // 当前行的变量值
  variables: Record<string, string | number | number[]>;
  // 当前正在计算的节点位置 [row, col]
  activeNode?: [number, number];
  // 正在参与计算的节点位置
  computingNodes?: [number, number][];
  // 已完成的节点
  completedNodes?: [number, number][];
  // 当前三角形状态
  triangleState: number[][];
  // 数据流动箭头
  dataFlow?: {
    from: [number, number];
    to: [number, number];
    label: string;
  };
  // 注释文本
  annotation?: {
    position: [number, number];
    text: string;
  };
}

// 代码定义
export interface CodeDefinition {
  language: Language;
  code: string;
  // 行号到变量的映射
  lineVariables: Record<number, string[]>;
}

// 播放状态
export interface PlaybackState {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
}

// 画布变换状态
export interface CanvasTransform {
  x: number;
  y: number;
  scale: number;
}

// GitHub Star 缓存
export interface StarCache {
  count: number;
  timestamp: number;
}
