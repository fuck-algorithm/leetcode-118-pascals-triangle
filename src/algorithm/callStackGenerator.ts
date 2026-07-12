// src/algorithm/callStackGenerator.ts
import { StackFrame, LocalVariable } from '../types';

/** 索引类变量（i、j）的辅助构造 */
function indexVar(name: string, value: number | string): LocalVariable {
  return { name, value: String(value), kind: 'index', changed: true };
}

/** 计数/标量类变量 */
function counterVar(name: string, value: number | string, changed = false): LocalVariable {
  return { name, value: String(value), kind: 'counter', changed };
}

/** 数组类变量 */
function arrayVar(name: string, arr: number[]): LocalVariable {
  return { name, value: `[${arr.join(', ')}]`, kind: 'array', changed: true };
}

/** 结果值变量 */
function valueVar(name: string, value: number | string, changed = true): LocalVariable {
  return { name, value: String(value), kind: 'value', changed };
}

/** 重置 changed 标记（变量未变时用） */
function withChanged(v: LocalVariable, changed: boolean): LocalVariable {
  return { ...v, changed };
}

export interface StepContext {
  numRows: number;
  i: number;
  j?: number;
  row?: number[];
  triangle: number[][];
  leftUp?: number;
  up?: number;
  result?: number;
}

/** 初始化步骤的调用栈 */
export function buildInitStack(ctx: StepContext): StackFrame[] {
  return [
    {
      name: 'generate',
      line: 0,
      locals: {
        numRows: withChanged(counterVar('numRows', ctx.numRows), false),
        result: { name: 'result', value: '[]', kind: 'array', changed: false },
      },
    },
  ];
}

/** "开始处理第 i 行" 的调用栈 */
export function buildRowStartStack(ctx: StepContext): StackFrame[] {
  return [
    {
      name: 'generate',
      line: 1,
      locals: {
        numRows: withChanged(counterVar('numRows', ctx.numRows), false),
        i: indexVar('i', ctx.i),
        result: arrayVar('result', ctx.triangle.flat()),
      },
    },
  ];
}

/** "设置首尾为 1" 的调用栈 */
export function buildSetEdgesStack(ctx: StepContext): StackFrame[] {
  const row = ctx.row ?? [];
  return [
    {
      name: 'generate',
      line: 2,
      locals: {
        numRows: withChanged(counterVar('numRows', ctx.numRows), false),
        i: withChanged(indexVar('i', ctx.i), false),
        row: arrayVar('row', row),
        'row[0]': valueVar('row[0]', 1),
        [`row[${ctx.i}]`]: valueVar(`row[${ctx.i}]`, 1),
      },
    },
  ];
}

/** "计算中间元素 row[j]" 的调用栈，含内层循环帧 */
export function buildComputeStack(ctx: StepContext): StackFrame[] {
  const { i, j, leftUp, up, result, row } = ctx;
  return [
    {
      name: 'generate',
      line: 1,
      locals: {
        numRows: withChanged(counterVar('numRows', ctx.numRows), false),
        i: withChanged(indexVar('i', i), false),
        result: arrayVar('result', ctx.triangle.flat()),
      },
    },
    {
      name: 'innerLoop (j)',
      line: 4,
      locals: {
        j: indexVar('j', j ?? 0),
        leftUp: valueVar('leftUp', leftUp ?? 0, false),
        up: valueVar('up', up ?? 0, false),
        [`row[${j}]`]: valueVar(`row[${j}]`, result ?? 0),
        row: arrayVar('row', row ?? []),
      },
    },
  ];
}

/** "当前行完成" 的调用栈 */
export function buildRowDoneStack(ctx: StepContext): StackFrame[] {
  return [
    {
      name: 'generate',
      line: 5,
      locals: {
        numRows: withChanged(counterVar('numRows', ctx.numRows), false),
        i: withChanged(indexVar('i', ctx.i), false),
        result: arrayVar('result', ctx.triangle.flat()),
        '当前行': arrayVar('当前行', ctx.row ?? []),
      },
    },
  ];
}

/** "全部完成" 的调用栈 */
export function buildFinalStack(ctx: StepContext): StackFrame[] {
  return [
    {
      name: 'generate',
      line: 6,
      locals: {
        numRows: withChanged(counterVar('numRows', ctx.numRows), false),
        result: arrayVar('result', ctx.triangle.flat()),
      },
    },
  ];
}

/** 将调用栈最末帧的 locals 汇总成扁平 locals 列表（供 LocalVariablesPanel 展示） */
export function flattenLocals(stack: StackFrame[]): LocalVariable[] {
  if (stack.length === 0) return [];
  const frame = stack[stack.length - 1];
  return Object.values(frame.locals);
}
