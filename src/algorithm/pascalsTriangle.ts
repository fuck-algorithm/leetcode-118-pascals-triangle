// src/algorithm/pascalsTriangle.ts
import { AlgorithmStep, Language } from '../types';
import {
  buildInitStack,
  buildRowStartStack,
  buildSetEdgesStack,
  buildComputeStack,
  buildRowDoneStack,
  buildFinalStack,
  flattenLocals,
} from './callStackGenerator';

// 生成杨辉三角
export function generatePascalsTriangle(numRows: number): number[][] {
  const result: number[][] = [];
  for (let i = 0; i < numRows; i++) {
    const row: number[] = new Array(i + 1).fill(1);
    for (let j = 1; j < i; j++) {
      row[j] = result[i - 1][j - 1] + result[i - 1][j];
    }
    result.push(row);
  }
  return result;
}

function attachStack(
  step: Omit<AlgorithmStep, 'callStack' | 'locals'>,
  stack: AlgorithmStep['callStack'],
): AlgorithmStep {
  return { ...step, callStack: stack, locals: flattenLocals(stack) } as AlgorithmStep;
}

// 生成算法步骤
export function generateAlgorithmSteps(numRows: number): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const triangle: number[][] = [];
  let stepId = 0;

  // 初始化步骤
  steps.push(attachStack({
    id: stepId++,
    description: `开始生成杨辉三角，共 ${numRows} 行`,
    highlightLines: { java: [3], python: [2], golang: [3], javascript: [2] },
    variables: { numRows, i: '-' },
    triangleState: [],
    completedNodes: [],
  }, buildInitStack({ numRows, i: 0, triangle: [] })));

  for (let i = 0; i < numRows; i++) {
    const row: number[] = new Array(i + 1).fill(1);

    // 开始新的一行
    steps.push(attachStack({
      id: stepId++,
      description: `开始处理第 ${i + 1} 行（索引 ${i}），该行有 ${i + 1} 个元素`,
      highlightLines: { java: [4, 5], python: [3], golang: [4, 5], javascript: [3, 4] },
      variables: { numRows, i, '行长度': i + 1 },
      triangleState: [...triangle.map(r => [...r]), row],
      activeNode: [i, 0],
      completedNodes: triangle.flatMap((r, ri) => r.map((_, ci) => [ri, ci] as [number, number])),
    }, buildRowStartStack({ numRows, i, triangle })));

    // 设置首尾为1
    steps.push(attachStack({
      id: stepId++,
      description: `设置第 ${i + 1} 行的首尾元素为 1：row[0] = row[${i}] = 1`,
      highlightLines: { java: [6], python: [3], golang: [6], javascript: [4] },
      variables: { numRows, i, 'row[0]': 1, [`row[${i}]`]: 1 },
      triangleState: [...triangle.map(r => [...r]), row],
      activeNode: [i, 0],
      completedNodes: [
        ...triangle.flatMap((r, ri) => r.map((_, ci) => [ri, ci] as [number, number])),
        [i, 0],
        [i, i],
      ],
      annotation: { position: [i, 0], text: '首尾元素 = 1' },
    }, buildSetEdgesStack({ numRows, i, row, triangle })));

    // 计算中间元素
    for (let j = 1; j < i; j++) {
      const leftUp = triangle[i - 1][j - 1];
      const up = triangle[i - 1][j];
      row[j] = leftUp + up;

      steps.push(attachStack({
        id: stepId++,
        description: `计算 row[${j}] = row[${i - 1}][${j - 1}] + row[${i - 1}][${j}] = ${leftUp} + ${up} = ${row[j]}`,
        highlightLines: { java: [7, 8], python: [5, 6], golang: [7, 8], javascript: [5, 6] },
        variables: {
          numRows, i, j,
          [`row[${i-1}][${j-1}]`]: leftUp,
          [`row[${i-1}][${j}]`]: up,
          [`row[${j}]`]: row[j],
        },
        triangleState: [...triangle.map(r => [...r]), [...row]],
        activeNode: [i, j],
        computingNodes: [[i - 1, j - 1], [i - 1, j]],
        completedNodes: [
          ...triangle.flatMap((r, ri) => r.map((_, ci) => [ri, ci] as [number, number])),
          ...row.slice(0, j).map((_, ci) => [i, ci] as [number, number]),
        ],
        dataFlow: { from: [i - 1, j - 1], to: [i, j], label: `${leftUp} + ${up}` },
        annotation: { position: [i, j], text: `${leftUp} + ${up} = ${row[j]}` },
      }, buildComputeStack({ numRows, i, j, row, triangle, leftUp, up, result: row[j] })));
    }

    triangle.push(row);

    // 完成当前行
    steps.push(attachStack({
      id: stepId++,
      description: `第 ${i + 1} 行完成：[${row.join(', ')}]`,
      highlightLines: { java: [9], python: [7], golang: [9], javascript: [7] },
      variables: { numRows, i, '当前行': `[${row.join(', ')}]` },
      triangleState: triangle.map(r => [...r]),
      completedNodes: triangle.flatMap((r, ri) => r.map((_, ci) => [ri, ci] as [number, number])),
    }, buildRowDoneStack({ numRows, i, row, triangle })));
  }

  // 完成步骤
  steps.push(attachStack({
    id: stepId++,
    description: `杨辉三角生成完成！共 ${numRows} 行`,
    highlightLines: { java: [11], python: [8], golang: [11], javascript: [8] },
    variables: { numRows, '总行数': numRows },
    triangleState: triangle.map(r => [...r]),
    completedNodes: triangle.flatMap((r, ri) => r.map((_, ci) => [ri, ci] as [number, number])),
  }, buildFinalStack({ numRows, i: 0, triangle })));

  return steps;
}

// 获取各语言的行号映射（保持不变）
export function getLineMapping(language: Language): Record<number, string[]> {
  const mappings: Record<Language, Record<number, string[]>> = {
    java: { 3: ['numRows'], 4: ['i'], 5: ['ret[i]'], 6: ['ret[i][0]', 'ret[i][i]'], 7: ['j'], 8: ['ret[i][j]'] },
    python: { 2: ['numRows'], 3: ['i', 'c[i]'], 5: ['j'], 6: ['c[i][j]'] },
    golang: { 3: ['numRows'], 4: ['i'], 5: ['ret[i]'], 6: ['ret[i][0]', 'ret[i][i]'], 7: ['j'], 8: ['ret[i][j]'] },
    javascript: { 2: ['numRows'], 3: ['i'], 4: ['row'], 5: ['j'], 6: ['row[j]'] },
  };
  return mappings[language];
}
