# 质量门禁

## 当前发布口径

本项目是 LeetCode 118「杨辉三角」单解法演示。以下本地门禁均须通过：

```bash
npm run qa:guard
npm run lint
npm run type-check
npm run build
npm run test:coverage
npm run test:e2e
```

`npm run qa:full` 串行执行上述门禁（含 lint/type-check/build/coverage/E2E）。覆盖率要求 lines ≥60%、functions ≥60%、branches ≥50%；Playwright 必过集合固定为 15 条。

## B1-B7 发布判定

- B1：紫色主视觉、代码错位、进度/快捷键失效、非法输入崩溃、二维码缺失、整屏重建、教学层缺失、空间预算超标等一票否决项为 0。
- B2：lint、type-check、build、test:coverage、test:e2e 均退出码 0。
- B3：15/15 E2E 通过。
- B4：AC-001~AC-023 全 PASS；仅 AC-006 在单解法情况下可 N/A。
- B5：P0/P1 缺陷为 0。
- B6：Rubric 加权分 ≥80。
- B7：命令、截图/录屏、线上部署和缺陷闭环证据齐全。

任何门禁尚未验证或失败均不得写 PASS。线上发布另须 Pages Actions 成功并检查线上内容版本。详情见 `ACCEPTANCE_CHECKLIST.md` 与 `ACCEPTANCE_REPORT_TEMPLATE.md`。
