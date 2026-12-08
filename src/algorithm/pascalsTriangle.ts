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

export function generatePascalsTriangle(numRows: number): number[][] {
  const result: number[][] = [];
  for (let i = 0; i < numRows; i++) {
    const row: number[] = new Array(i + 1).fill(1);
    for (let j = 1; j < i; j++) row[j] = result[i - 1][j - 1] + result[i - 1][j];
    result.push(row);
  }
  return result;
}

function attachStack(step: Omit<AlgorithmStep, 'callStack' | 'locals'>, stack: AlgorithmStep['callStack']): AlgorithmStep {
  return { ...step, callStack: stack, locals: flattenLocals(stack) };
}

function anchorsFor(operation: AlgorithmStep['operation'], row: number, col = 0): string[] {
  switch (operation) {
    case 'init': return ['algorithm-init'];
    case 'visit': return [`row-${row}-start`];
    case 'insert': return [`row-${row}-edges`];
    case 'compare': return [`cell-${row}-${col}-sum`];
    case 'done': return ['algorithm-return'];
  }
}

function narrationFor(operation: AlgorithmStep['operation'], row: number, col = 0, left?: number, up?: number, result?: number): string {
  switch (operation) {
    case 'init': return '先建立空结果；逐行生成能让每个新元素只依赖上一行。';
    case 'visit': return `开始构造第 ${row + 1} 行：代码中的行索引 i = ${row}，这一行共有 ${row + 1} 个位置。`;
    case 'insert':
      if (row === 0) return '第 1 行只有一个数，它同时是最左和最右边界，所以值为 1。';
      if (row === 1) return '第 2 行的两个数都是边界值 1，没有内部元素需要相加。';
      return `确认第 ${row + 1} 行的左右边界为 1，因此只需计算两端之间的内部位置。`;
    case 'compare': return `读取上一行第 ${col} 个数 ${left} 与第 ${col + 1} 个数 ${up}，相加得到第 ${row + 1} 行第 ${col + 1} 个数 ${result}（数组索引 [${row}][${col}]）。`;
    case 'done': return `所有 ${row} 行都已按相邻两数求和，结果可以直接作为杨辉三角返回。`;
  }
}

export function generateAlgorithmSteps(numRows: number): AlgorithmStep[] {
  if (!Number.isInteger(numRows) || numRows < 1 || numRows > 30) return [];
  const steps: AlgorithmStep[] = [];
  const triangle: number[][] = [];
  let stepId = 0;
  const addStep = (step: Omit<AlgorithmStep, 'callStack' | 'locals'>, stack: AlgorithmStep['callStack']) => steps.push(attachStack(step, stack));

  addStep({
    id: stepId++, operation: 'init', anchorIds: anchorsFor('init', 0), narration: narrationFor('init', 0),
    description: `准备生成 ${numRows} 行杨辉三角，结果从空数组开始。`,
    highlightLines: { java: [3], python: [2], golang: [3], javascript: [2] },
    variables: { numRows, i: '-' }, triangleState: [], completedNodes: [],
  }, buildInitStack({ numRows, i: 0, triangle: [] }));

  for (let i = 0; i < numRows; i++) {
    const row: number[] = new Array(i + 1).fill(1);
    const previous = triangle.flatMap((values, rowIndex) => values.map((_, colIndex) => [rowIndex, colIndex] as [number, number]));
    addStep({
      id: stepId++, operation: 'visit', anchorIds: anchorsFor('visit', i), narration: narrationFor('visit', i),
      description: `创建第 ${i + 1} 行（索引 ${i}），共 ${i + 1} 个边界初始为 1 的位置。`,
      highlightLines: { java: [4, 5], python: [3, 4], golang: [3, 4], javascript: [3, 4] },
      variables: { numRows, i, '行长度': i + 1 }, triangleState: [...triangle.map(values => [...values]), row],
      activeNode: [i, 0], completedNodes: previous,
    }, buildRowStartStack({ numRows, i, triangle }));

    addStep({
      id: stepId++, operation: 'insert', anchorIds: anchorsFor('insert', i), narration: narrationFor('insert', i),
      description: `第 ${i + 1} 行的首尾元素分别设为 1，中间位置等待计算。`,
      highlightLines: { java: [12, 13], python: [3], golang: [5, 6], javascript: [4] },
      variables: { numRows, i, 'row[0]': 1, [`row[${i}]`]: 1 }, triangleState: [...triangle.map(values => [...values]), row],
      activeNode: [i, i === 0 ? 0 : i], completedNodes: [...previous, [i, 0], [i, i]],
      annotation: { position: [i, 0], text: i === 0 ? '唯一元素 = 左右边界 = 1' : '左右边界 = 1' },
    }, buildSetEdgesStack({ numRows, i, row, triangle }));

    for (let j = 1; j < i; j++) {
      const leftUp = triangle[i - 1][j - 1];
      const up = triangle[i - 1][j];
      row[j] = leftUp + up;
      addStep({
        id: stepId++, operation: 'compare', anchorIds: anchorsFor('compare', i, j), narration: narrationFor('compare', i, j, leftUp, up, row[j]),
        description: `计算 row[${j}] = ${leftUp} + ${up} = ${row[j]}。`,
        highlightLines: { java: [10], python: [7], golang: [7], javascript: [6] },
        variables: { numRows, i, j, [`row[${i - 1}][${j - 1}]`]: leftUp, [`row[${i - 1}][${j}]`]: up, [`row[${j}]`]: row[j] },
        triangleState: [...triangle.map(values => [...values]), [...row]], activeNode: [i, j],
        computingNodes: [[i - 1, j - 1], [i - 1, j]],
        completedNodes: [...previous, ...row.slice(0, j).map((_, colIndex) => [i, colIndex] as [number, number])],
        dataFlows: [
          { from: [i - 1, j - 1], to: [i, j], label: `${leftUp} + ${up} = ${row[j]}` },
          { from: [i - 1, j], to: [i, j], label: `${leftUp} + ${up} = ${row[j]}` },
        ],
        annotation: { position: [i, j], text: `${leftUp} + ${up} = ${row[j]}` },
      }, buildComputeStack({ numRows, i, j, row, triangle, leftUp, up, result: row[j] }));
    }

    triangle.push(row);
    addStep({
      id: stepId++, operation: 'visit', anchorIds: [`row-${i}-complete`], narration: i === numRows - 1
        ? `第 ${i + 1} 行完成：[${row.join(', ')}]。已达到要求行数，接下来返回完整结果。`
        : `第 ${i + 1} 行完成：[${row.join(', ')}]。下一行两端仍为 1，内部数由本行相邻两数相加得到。`,
      description: `第 ${i + 1} 行完成：${row.join(', ')}。`,
      highlightLines: { java: [13], python: [5], golang: [8], javascript: [8] },
      variables: { numRows, i, '当前行': `[${row.join(', ')}]` }, triangleState: triangle.map(values => [...values]),
      completedNodes: triangle.flatMap((values, rowIndex) => values.map((_, colIndex) => [rowIndex, colIndex] as [number, number])),
    }, buildRowDoneStack({ numRows, i, row, triangle }));
  }

  addStep({
    id: stepId++, operation: 'done', anchorIds: anchorsFor('done', numRows), narration: narrationFor('done', numRows),
    description: `杨辉三角生成完成，共 ${numRows} 行。`,
    highlightLines: { java: [15], python: [8], golang: [10], javascript: [10] },
    variables: { numRows, '总行数': numRows }, triangleState: triangle.map(values => [...values]),
    completedNodes: triangle.flatMap((values, rowIndex) => values.map((_, colIndex) => [rowIndex, colIndex] as [number, number])),
  }, buildFinalStack({ numRows, i: 0, triangle }));
  return steps;
}

export function getLineMapping(language: Language): Record<number, string[]> {
  const mappings: Record<Language, Record<number, string[]>> = {
    java: { 2: ['numRows'], 3: ['ret'], 4: ['i'], 5: ['row'], 6: ['j'], 7: ['j == 0 || j == i'], 8: ['row.add(1)'], 10: ['row.add(...)'], 13: ['ret.add(row)'], 15: ['return ret'] },
    python: { 2: ['numRows'], 3: ['c'], 4: ['i'], 5: ['j'], 7: ['c[i][j]'], 8: ['return c'] },
    golang: { 1: ['numRows'], 2: ['ret'], 3: ['i'], 4: ['ret[i]'], 5: ['ret[i][0]', 'ret[i][i]'], 6: ['j'], 7: ['ret[i][j]'], 10: ['return ret'] },
    javascript: { 1: ['numRows'], 2: ['ret'], 3: ['i'], 4: ['row'], 5: ['j'], 6: ['row[j]'], 8: ['ret.push(row)'], 10: ['return ret'] },
  };
  return mappings[language];
}
