# 验收清单 AC-001～AC-023

| ID | 验收项 | 本地证据/状态 |
| --- | --- | --- |
| AC-001 | 单屏与画布空间预算 | Playwright E2E-001（1920×1080、1366×768） |
| AC-002 | 标题与 LeetCode 链接 | Playwright E2E-002 |
| AC-003 | Hot100 外链 | Playwright E2E-002 |
| AC-004 | GitHub 外链 | Playwright E2E-002、014 |
| AC-005 | Stars TTL 与失败回退 | `tests/unit/github.test.ts`、E2E-014 |
| AC-006 | 多解法隔离 | N/A：本题当前只注册一个算法实现；E2E-011 断言没有虚假切换器 |
| AC-007 | 输入校验/样例/随机 | E2E-003/004、步骤单测（含小数与尾随字符拒绝） |
| AC-008 | 四语言、记忆、行号与高亮 | E2E-005/006、四语言代码行单测 |
| AC-009 | 画布平移/缩放/信息密度 | E2E-001/009 |
| AC-010 | 数据结构随算法联动 | E2E-006 检查节点/依赖/代码焦点随步骤变化 |
| AC-011 | 快捷键和进度拖拽 | E2E-007/008 |
| AC-012 | 速度持久化 | E2E-013 |
| AC-013 | 交流群二维码自然比例 | E2E-012，图片置于 `public/assets/qrcode-community.png` |
| AC-014 | 无紫色主视觉 | qa:guard 与 E2E-015 |
| AC-015 | Pages 部署流程 | `.github/workflows/deploy.yml`；线上 Actions/部署结果待发布后附证 |
| AC-016 | lint/type-check/build | `npm run qa:full` |
| AC-017 | 15 条 E2E | `npm run test:e2e`，15/15 |
| AC-018 | 精简 README | 题号标题、一句话说明、Pages URL |
| AC-019 | 覆盖率门槛 | `npm run test:coverage` |
| AC-020 | 单测目录 | `tests/unit/`，3 个测试文件 |
| AC-021 | Vitest 配置与脚本 | `vitest.config.ts`、package scripts/devDependency |
| AC-022 | 输入校验正负测试 | `tests/unit/pascalsTriangle.test.ts` |
| AC-023 | 动效语法/教学层 | animation spec、motion tests、E2E-001/006/009/010；快速跳步 DOM 无残留检查并入 E2E-008；人工录屏/相邻帧叠图与线上证据待补 |

最终 PASS 仍需所有 AC 通过、Rubric ≥80、Pages 部署成功和证据闭环；参见 `ACCEPTANCE_REPORT.md`。
