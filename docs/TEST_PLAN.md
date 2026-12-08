# 测试计划

## 单元测试

`tests/unit/` 使用 Vitest，覆盖：杨辉三角结果/步骤快照、四语言代码锚点、输入 1–30 边界与小数/混合字符拒绝、随机合法行数、动效时长 token、GitHub Stars TTL 缓存与 API 失败回退。

执行：`npm run test:unit`、`npm run test:coverage`。覆盖范围及阈值见 `vitest.config.ts`。

## Playwright E2E（Chromium）

规范矩阵 15 项：首屏空间预算；外链；非法与合法输入；样例/随机；语言记忆；代码/变量/解说同步；Left/Right/Space/R；进度拖拽；平移缩放；思路弹窗；单解法结构；二维码比例；速度记忆；GitHub Star 缓存失败回退；紫色主题扫描。

执行 `npm run test:e2e:install` 首次安装 Chromium，再运行 `npm run test:e2e`。配置单 worker 以适应受限测试机。

## 工程门禁

`npm run qa:full` 执行 qa:guard、lint、type-check、build、coverage、E2E。Pages workflow 在上传部署包前执行同一门禁。
