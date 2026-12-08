# 杨辉三角动画规格

## 算法可观察状态与稳定身份

- 主结构：每个系数节点 ID 固定为 `cell-{row}-{col}`；相邻行依赖边 ID 固定为 `edge-{fromRow}-{fromCol}-{toRow}-{toCol}`。
- 标量：`numRows`、`i/j`、左右依赖值和结果进入调用栈局部变量。
- 语义 anchors：`algorithm-init`、`row-{i}-start`、`row-{i}-edges`、`cell-{i}-{j}-sum`、`row-{i}-complete`、`algorithm-return`。
- 画布使用 4 个常驻层：edges/arrows/nodes/labels。每帧基于稳定 id keyed join，不整屏重建；坐标由 row/col 公式确定，跳步不重置 camera。

## 每步一个语义动作

| 操作 | 焦点/状态 | 解说重点 | Anchor |
| --- | --- | --- | --- |
| init | 空结果，无节点 | 初始化二维结果并说明行依赖 | algorithm-init |
| visit | 新行首项 current | 新行两端系数固定为 1 | row-{i}-start |
| insert | 新行两端节点 | 确认边界，内部项等待求和 | row-{i}-edges |
| compare | 1 个 current + 最多 2 个 compare | 上一行相邻数之和成为当前系数 | cell-{i}-{j}-sum |
| visit | 行完成节点 visited | 已生成行供下一行复用 | row-{i}-complete |
| done | 所有节点 done | 递推已完成并返回结果 | algorithm-return |

每步结构均提供 `operation`、`narration` 与 `anchorIds`；每帧 current 不超过 1 个，compare 不超过 2 个。旧焦点留为 visited，最终状态为 done。每条步骤都有不同 narration、非空 anchor 与多语言行绑定。

## 坐标与状态

- `x = -row * horizontalSpacing / 2 + col * horizontalSpacing`；`y = row * verticalSpacing`。
- `horizontalSpacing = radius * 2.45`；`verticalSpacing = radius * 2.25`。
- 语义色：idle 中性绿灰、current 绿、compare 琥珀、visited 浅绿、done 深绿。状态同时用描边、文字标签表达，无紫色。
- 依赖箭头附带算式文本，节点标签显示行/列索引；教学层常驻显示 operation、narration、图例和指标。

## 运动和无障碍

- `src/animation/motion.ts` 的 `MOTION.position=260ms` 为 1x 位移动效；时间除以播放速度，低动态偏好下 JS transition duration=0。
- 算法状态只改变语义焦点颜色；不相关 UI 操作不触发节点淡入淡出、变色或缩放。
- `prefers-reduced-motion: reduce` 下状态、步骤解说、图例和代码高亮继续更新。

## 验证

- 单测覆盖步骤契约、四语言求和/返回行、输入边界、动效时长、Stars TTL 缓存及失败回退。
- 15 条 Playwright 用例覆盖布局、外链、输入、语言记忆、代码同步、播放/拖拽、平移缩放、思路弹窗、二维码、速度记忆、Star 回退与配色。
- 浏览器人工证据仍需在最终发布轮次留存：1x 录屏、相邻帧截图、reduced-motion 截图、快速跳帧无残留检查。

## 范围说明

本题是单解法 DP/三角形数组演示，没有栈/队列/哈希表联动容器及 null 节点，相关通用模板 AC 不适用；多解法 AC-006 依据单解法现状标 N/A。全站最终是否 PASS 仍依据 AC-001~023 与 B1-B7 完整验收报告。
