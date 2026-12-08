import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
});

test('E2E-001 meets single-screen canvas budgets at desktop viewports', async ({ page }) => {
  for (const [width, height, canvasMin, svgMin, shareMin] of [
    [1920, 1080, 0.76, 0.66, 0.7], [1366, 768, 0.62, 0.5, 0.68],
  ]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const canvas = rect('.canvas-panel');
      const code = rect('.code-panel');
      return {
        header: rect('.app-header').height,
        canvas: canvas.height / innerHeight,
        svg: rect('.canvas-svg').height / innerHeight,
        share: canvas.width / (canvas.width + code.width),
        scroll: document.documentElement.scrollHeight,
      };
    });
    expect(layout.header).toBeLessThanOrEqual(52);
    expect(layout.canvas).toBeGreaterThanOrEqual(canvasMin);
    expect(layout.svg).toBeGreaterThanOrEqual(svgMin);
    expect(layout.share).toBeGreaterThanOrEqual(shareMin);
    expect(layout.scroll).toBeLessThanOrEqual(height + 4);
    for (const selector of ['.input-section', '.canvas-panel', '.code-panel', '.control-panel']) {
      await expect(page.locator(selector)).toBeVisible();
    }
  }
  await expect(page.locator('.operation-badge')).toBeVisible();
  await expect(page.locator('.step-info-desc')).toBeVisible();
  await expect(page.locator('.canvas-legend')).toBeVisible();
});

test('E2E-002 opens problem, Hot100, and GitHub links in new tabs', async ({ page }) => {
  await expect(page.getByRole('link', { name: /118. 杨辉三角/ })).toHaveAttribute('href', 'https://leetcode.cn/problems/pascals-triangle/');
  await expect(page.getByRole('link', { name: /118. 杨辉三角/ })).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', { name: /返回 LeetCode Hot 100/ })).toHaveAttribute('href', 'https://fuck-algorithm.github.io/leetcode-hot-100/');
  await expect(page.getByRole('link', { name: /返回 LeetCode Hot 100/ })).toHaveAttribute('target', '_blank');
  await expect(page.locator('.github-link')).toHaveAttribute('href', 'https://github.com/fuck-algorithm/leetcode-118-pascals-triangle');
  await expect(page.locator('.github-link')).toHaveAttribute('target', '_blank');
});

test('E2E-003 rejects malformed input without recalculating and applies valid input', async ({ page }) => {
  const initialSteps = (await page.locator('.progress-info').innerText()).replace(/\\s+/g, '');
  await page.locator('.input-field').fill('1.5');
  await page.getByRole('button', { name: '应用' }).click();
  await expect(page.locator('.error-message')).toContainText('整数');
  await expect.poll(async () => (await page.locator('.progress-info').innerText()).replace(/\\s+/g, '')).toBe(initialSteps);
  await page.locator('.input-field').fill('7');
  await page.getByRole('button', { name: '应用' }).click();
  await expect(page.locator('.canvas-metrics')).toContainText('7');
  await expect(page.locator('.step-info-title')).toContainText('步骤 1');
});

test('E2E-004 applies samples and generates a valid random row count', async ({ page }) => {
  await page.getByRole('button', { name: '3', exact: true }).click();
  await expect(page.locator('.input-field')).toHaveValue('3');
  await expect(page.locator('.canvas-metrics')).toContainText('3');
  await page.getByRole('button', { name: '随机生成' }).click();
  const value = Number(await page.locator('.input-field').inputValue());
  expect(value).toBeGreaterThanOrEqual(3);
  expect(value).toBeLessThanOrEqual(12);
  await expect(page.locator('.canvas-metrics')).toContainText(String(value));
});

test('E2E-005 switches code languages and persists the choice after reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Python' }).click();
  await expect(page.locator('.code-line').nth(1)).toContainText('def generate');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Python' })).toHaveClass(/active/);
});

test('E2E-006 synchronizes code variables, narration, and the unique canvas focus', async ({ page }) => {
  await page.getByRole('button', { name: /下一步/ }).click();
  await expect(page.locator('.triangle-node[data-status="current"]')).toHaveCount(1);
  const firstNarration = await page.locator('.step-info-desc').innerText();
  await page.getByRole('button', { name: /下一步/ }).click();
  await expect(page.locator('.step-info-desc')).not.toHaveText(firstNarration);
  await expect(page.locator('.code-line.current')).toHaveCount(2);
  await expect(page.locator('.line-variables').first()).toBeVisible();
  await expect(page.locator('.triangle-node[data-status="current"]')).toHaveCount(1);
});

test('E2E-007 supports Left, Right, Space, and R keyboard controls', async ({ page }) => {
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.step-info-title')).toContainText('步骤 2');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.step-info-title')).toContainText('步骤 1');
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /暂停/ })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /播放/ })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('r');
  await expect(page.locator('.step-info-title')).toContainText('步骤 1');
});

test('E2E-008 drags the progress handle to the end', async ({ page }) => {
  const handle = page.locator('.progress-handle');
  const box = await page.locator('.progress-bar').boundingBox();
  const start = await handle.boundingBox();
  expect(box).not.toBeNull();
  expect(start).not.toBeNull();
  await page.mouse.move(start!.x + start!.width / 2, start!.y + start!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width - 2, box!.y + box!.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('.step-info-title')).toContainText('步骤 23');
});

test('E2E-009 pans and wheel-zooms the canvas camera', async ({ page }) => {
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: /下一步/ }).click();
  await expect(page.locator('.triangle-node')).toHaveCount(1);
  const world = page.locator('.triangle-world').last();
  const before = await world.getAttribute('transform');
  const svg = await page.locator('.canvas-svg').boundingBox();
  expect(svg).not.toBeNull();
  await page.mouse.move(svg!.x + 520, svg!.y + 320);
  await page.mouse.down();
  await page.mouse.move(svg!.x + 550, svg!.y + 340, { steps: 3 });
  await page.mouse.up();
  await expect.poll(() => world.getAttribute('transform')).not.toBe(before);
  const afterPan = await world.getAttribute('transform');
  await page.mouse.move(svg!.x + 520, svg!.y + 320);
  await page.mouse.wheel(0, -300);
  await expect.poll(() => world.getAttribute('transform')).not.toBe(afterPan);
});

test('E2E-010 opens and closes the algorithm idea dialog', async ({ page }) => {
  await page.getByRole('button', { name: '算法思路' }).click();
  await expect(page.getByRole('heading', { name: '算法思路' })).toBeVisible();
  await page.getByRole('button', { name: '关闭' }).click();
  await expect(page.getByRole('heading', { name: '算法思路' })).toHaveCount(0);
});

test('E2E-011 confirms this single-solution problem has no solution switcher', async ({ page }) => {
  await expect(page.locator('[role="tablist"], .solution-tabs')).toHaveCount(0);
  await expect(page.locator('.operation-badge')).toHaveAttribute('data-operation', 'init');
});

test('E2E-012 displays the community QR in its natural aspect ratio on hover', async ({ page }) => {
  const button = page.locator('.wechat-float-btn');
  await button.hover();
  const image = page.locator('.wechat-popup img');
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  const ratio = await image.evaluate((element: HTMLImageElement) => element.getBoundingClientRect().width / element.getBoundingClientRect().height / (element.naturalWidth / element.naturalHeight));
  expect(Math.abs(ratio - 1)).toBeLessThan(0.02);
});

test('E2E-013 persists selected playback speed after reload', async ({ page }) => {
  await page.getByRole('button', { name: /2x/ }).click();
  await expect(page.getByRole('button', { name: /2x/ })).toHaveClass(/active/);
  await page.reload();
  await expect(page.getByRole('button', { name: /2x/ })).toHaveClass(/active/);
});

test('E2E-014 shows a numeric GitHub star count and uses cached fallback on API failure', async ({ page }) => {
  await page.route('https://api.github.com/repos/fuck-algorithm/leetcode-118-pascals-triangle', route => route.fulfill({ json: { stargazers_count: 123 } }));
  await page.reload();
  await expect(page.locator('.star-count')).toContainText('123');
  await page.route('https://api.github.com/repos/fuck-algorithm/leetcode-118-pascals-triangle', route => route.abort());
  await page.reload();
  await expect(page.locator('.star-count')).toContainText('123');
});

test('E2E-015 contains no purple theme tokens', async ({ page }) => {
  const css = await page.evaluate(async () => {
    const links = [...document.querySelectorAll('link[rel="stylesheet"]')].map(link => (link as HTMLLinkElement).href);
    const linkedStyles = await Promise.all(links.map(async href => (await fetch(href)).text()));
    const inlineStyles = [...document.querySelectorAll('style')].map(style => style.textContent ?? '');
    return [...linkedStyles, ...inlineStyles].join('\n');
  });
  expect(css).not.toMatch(/\b(?:purple|violet)\b|#(?:8b5cf6|a855f7|9333ea)\b/i);
});
