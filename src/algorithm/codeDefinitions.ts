import { CodeDefinition } from '../types';

export const codeDefinitions: CodeDefinition[] = [
  {
    language: 'java',
    code: `class Solution {
    public List<List<Integer>> generate(int numRows) {
        List<List<Integer>> ret = new ArrayList<>();
        for (int i = 0; i < numRows; ++i) {
            List<Integer> row = new ArrayList<>();
            for (int j = 0; j <= i; ++j) {
                if (j == 0 || j == i) {
                    row.add(1);
                } else {
                    row.add(ret.get(i-1).get(j-1) + ret.get(i-1).get(j));
                }
            }
            ret.add(row);
        }
        return ret;
    }
}`,
    lineVariables: {
      2: ['numRows'],
      3: ['ret'],
      4: ['i'],
      5: ['row'],
      6: ['j'],
      8: ['row.add(1)'],
      10: ['row.add(...)'],
      13: ['ret.add(row)'],
      15: ['return ret'],
    },
  },
  {
    language: 'python',
    code: `class Solution:
    def generate(self, numRows: int) -> List[List[int]]:
        c = [[1] * (i + 1) for i in range(numRows)]
        for i in range(2, numRows):
            for j in range(1, i):
                # 左上方的数 + 正上方的数
                c[i][j] = c[i - 1][j - 1] + c[i - 1][j]
        return c`,
    lineVariables: {
      2: ['numRows'],
      3: ['c'],
      4: ['i'],
      5: ['j'],
      7: ['c[i][j]'],
      8: ['return c'],
    },
  },
  {
    language: 'golang',
    code: `func generate(numRows int) [][]int {
    ret := make([][]int, numRows)
    for i := 0; i < numRows; i++ {
        ret[i] = make([]int, i+1)
        ret[i][0], ret[i][i] = 1, 1
        for j := 1; j < i; j++ {
            ret[i][j] = ret[i-1][j-1] + ret[i-1][j]
        }
    }
    return ret
}`,
    lineVariables: {
      1: ['numRows'],
      2: ['ret'],
      3: ['i'],
      4: ['ret[i]'],
      5: ['ret[i][0]', 'ret[i][i]'],
      6: ['j'],
      7: ['ret[i][j]'],
      8: ['ret'],
      10: ['return ret'],
    },
  },
  {
    language: 'javascript',
    code: `var generate = function(numRows) {
    const ret = [];
    for (let i = 0; i < numRows; i++) {
        const row = new Array(i + 1).fill(1);
        for (let j = 1; j < i; j++) {
            row[j] = ret[i - 1][j - 1] + ret[i - 1][j];
        }
        ret.push(row);
    }
    return ret;
};`,
    lineVariables: {
      1: ['numRows'],
      2: ['ret'],
      3: ['i'],
      4: ['row'],
      5: ['j'],
      6: ['row[j]'],
      8: ['ret.push(row)'],
      10: ['return ret'],
    },
  },
];

export function getCodeByLanguage(language: string): CodeDefinition | undefined {
  return codeDefinitions.find(def => def.language === language);
}
