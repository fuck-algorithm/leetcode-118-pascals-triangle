# 验收报告模板

- 日期：
- 分支/提交：
- 轮次：
- 最终状态：PASS / FAIL

## 门禁证据

| 项 | 命令/证据 | 结果 |
| --- | --- | --- |
| qa:guard | `npm run qa:guard` | |
| lint | `npm run lint` | |
| type-check/build | `npm run type-check && npm run build` | |
| coverage | `npm run test:coverage`，lines/functions/branches | |
| Playwright | `npm run test:e2e`，通过数/15 | |
| GitHub Pages | Actions URL、部署时间、线上版本检查 | |

## AC-001～AC-023

逐项参照 `ACCEPTANCE_CHECKLIST.md`，每项填 PASS/FAIL/N/A 及证据链接。只有 AC-006（单解法）允许 N/A。

## Rubric

| 维度 | 0-5 分 | 权重 | 加权分 |
| --- | ---: | ---: | ---: |
| 首屏信息架构 | | 10% | |
| 分镜清晰度 | | 15% | |
| 代码同步准确性 | | 15% | |
| 画布信息密度 | | 15% | |
| 交互可控性 | | 10% | |
| 多解法可比性 | | 10% | |
| 稳定性 | | 10% | |
| 工程发布质量 | | 10% | |
| 文档完整性 | | 5% | |
| **总分** | | **100%** | |

## 缺陷与闭环

记录缺陷级别、复现、根因、修复和回归输出。最终按 B1-B7 判定；任何门禁未满足均为 FAIL。
