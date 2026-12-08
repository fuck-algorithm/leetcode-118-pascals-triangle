// 支持的编程语言
export type Language = 'java' | 'python' | 'golang' | 'javascript';

// 算法步骤
/** 单个调用栈帧 */
export interface StackFrame {
  /** 函数名，如 generate / innerLoop */
  name: string;
  /** 该帧当前所在代码行（语言无关的语义行） */
  line: number;
  /** 该帧可见的局部变量（key=变量名，value=值） */
  locals: Record<string, LocalVariable>;
}

/** 局部变量 */
export interface LocalVariable {
  /** 变量名，如 i、j、row */
  name: string;
  /** 值的字符串表示（number/string/array 都转成展示串） */
  value: string;
  /** 变量类型标记，用于配色区分 */
  kind: 'index' | 'value' | 'array' | 'counter' | 'result';
  /** 是否在本步骤刚被赋值/变更（高亮用） */
  changed?: boolean;
}

export type StepOperation = 'init' | 'visit' | 'insert' | 'compare' | 'done';

export interface AlgorithmStep {
  id: number;
  operation: StepOperation;
  narration: string;
  anchorIds: string[];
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
  // 数据流动箭头（多个来源共同参与一次计算）
  dataFlows?: {
    from: [number, number];
    to: [number, number];
    label: string;
  }[];
  // 兼容单来源数据流步骤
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
  // 新增：调用栈（随进度变化），最末一帧是当前执行点
  callStack: StackFrame[];
  // 新增：当前局部变量（扁平化展示，等同 callStack 最末帧的 locals 的超集）
  locals: LocalVariable[];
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
