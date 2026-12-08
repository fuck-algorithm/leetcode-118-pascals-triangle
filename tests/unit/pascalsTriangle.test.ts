import { describe, expect, it } from 'vitest';
import { generateAlgorithmSteps, generatePascalsTriangle } from '../../src/algorithm/pascalsTriangle';
import { codeDefinitions } from '../../src/algorithm/codeDefinitions';
import { generateRandomNumRows, validateNumRows } from '../../src/utils/validation';

const languages = ['java', 'python', 'golang', 'javascript'] as const;

describe('validateNumRows', () => {
  it('accepts legal boundary values and whitespace around an integer', () => {
    expect(validateNumRows(' 1 ')).toEqual({ valid: true, numRows: 1 });
    expect(validateNumRows('30')).toEqual({ valid: true, numRows: 30 });
  });

  it('rejects blank, non-numeric, fractional, and out-of-range values', () => {
    expect(validateNumRows(' ')).toMatchObject({ valid: false });
    expect(validateNumRows('abc')).toMatchObject({ valid: false });
    expect(validateNumRows('0')).toMatchObject({ valid: false });
    expect(validateNumRows('31')).toMatchObject({ valid: false });
    expect(validateNumRows('1.5')).toMatchObject({ valid: false });
    expect(validateNumRows('2abc')).toMatchObject({ valid: false });
  });

  it('generates random row counts accepted by the input validator', () => {
    const value = generateRandomNumRows();
    expect(validateNumRows(String(value))).toEqual({ valid: true, numRows: value });
  });
});

describe('generatePascalsTriangle', () => {
  it('returns the expected rows for a five-row triangle', () => {
    expect(generatePascalsTriangle(5)).toEqual([
      [1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1],
    ]);
  });
});

describe('generateAlgorithmSteps', () => {
  it('gives every step a unique id, semantic narration, and code anchor', () => {
    const steps = generateAlgorithmSteps(5);
    expect(steps.length).toBeGreaterThan(1);
    expect(new Set(steps.map(step => step.id)).size).toBe(steps.length);
    for (const step of steps) {
      expect(step.operation).toBeTruthy();
      expect(step.narration.trim().length).toBeGreaterThan(12);
      expect(step.anchorIds.length).toBeGreaterThan(0);
      expect(Object.keys(step.highlightLines)).toEqual(expect.arrayContaining(languages));
    }
  });

  it('keeps narration distinct between adjacent frames', () => {
    const steps = generateAlgorithmSteps(5);
    for (let index = 1; index < steps.length; index++) {
      expect(steps[index].narration).not.toBe(steps[index - 1].narration);
    }
  });

  it('explains how a completed row contributes to the next row and when generation ends', () => {
    const middleRow = generateAlgorithmSteps(3).find(step => step.operation === 'visit' && step.anchorIds[0] === 'row-1-complete')!;
    const lastRow = generateAlgorithmSteps(1).find(step => step.operation === 'visit' && step.anchorIds[0] === 'row-0-complete')!;

    expect(middleRow.narration).toBe('第 2 行完成：[1, 1]。下一行两端仍为 1，内部数由本行相邻两数相加得到。');
    expect(lastRow.narration).toBe('第 1 行完成：[1]。已达到要求行数，接下来返回完整结果。');
  });

  it('maps the human row number to the zero-based loop index when a row begins', () => {
    const rowStart = generateAlgorithmSteps(4).find(step => step.operation === 'visit' && step.activeNode?.[0] === 3)!;

    expect(rowStart.narration).toBe('开始构造第 4 行：代码中的行索引 i = 3，这一行共有 4 个位置。');
  });

  it('explains why the first and second rows have no interior sum', () => {
    const firstRow = generateAlgorithmSteps(1).find(step => step.operation === 'insert')!;
    const secondRow = generateAlgorithmSteps(2).find(step => step.operation === 'insert' && step.activeNode?.[0] === 1)!;

    expect(firstRow.narration).toContain('只有一个数');
    expect(firstRow.narration).toContain('最左和最右边界');
    expect(firstRow.annotation?.text).toBe('唯一元素 = 左右边界 = 1');
    expect(secondRow.narration).toContain('没有内部元素需要相加');
    expect(secondRow.annotation?.text).toBe('左右边界 = 1');
    expect(generateAlgorithmSteps(2).some(step => step.operation === 'compare')).toBe(false);
  });

  it('explains the parent values and target position using both human and code indexes', () => {
    const steps = generateAlgorithmSteps(5);
    const sumStep = steps.find(step => step.operation === 'compare' && step.activeNode?.[0] === 3)!;

    expect(sumStep.narration).toBe('读取上一行第 1 个数 1 与第 2 个数 2，相加得到第 4 行第 2 个数 3（数组索引 [3][1]）。');
  });

  it('shows both parent values flowing into a computed cell', () => {
    const steps = generateAlgorithmSteps(5);
    const sumStep = steps.find(step => step.operation === 'compare' && step.activeNode?.[0] === 3)!;

    expect(sumStep.dataFlows).toEqual([
      { from: [2, 0], to: [3, 1], label: '1 + 2 = 3' },
      { from: [2, 1], to: [3, 1], label: '1 + 2 = 3' },
    ]);
    expect(sumStep.activeNode).toEqual([3, 1]);
    expect(sumStep.computingNodes).toEqual([[2, 0], [2, 1]]);
  });

  it('highlights the matching calculation and return lines in every language', () => {
    const steps = generateAlgorithmSteps(5);
    const calculation = steps.find(step => step.operation === 'compare')!;
    const done = steps.find(step => step.operation === 'done')!;
    for (const language of languages) {
      const code = codeDefinitions.find(definition => definition.language === language)!.code.split('\n');
      const calculationLines = calculation.highlightLines[language].map(line => code[line - 1]).join(' ');
      const returnLines = done.highlightLines[language].map(line => code[line - 1]).join(' ');
      expect(calculationLines, `${language} calculation`).toMatch(/ret\.get|c\[i\]\[j\]|ret\[i\]\[j\]|row\[j\]/);
      expect(returnLines, `${language} return`).toMatch(/return/);
    }
  });

  it('rejects row counts outside the supported range', () => {
    expect(generateAlgorithmSteps(0)).toEqual([]);
    expect(generateAlgorithmSteps(31)).toEqual([]);
    expect(generateAlgorithmSteps(1.5)).toEqual([]);
  });
});
