import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const failures = [];
const requiredFiles = [
  'docs/QUALITY_GATE.md', 'docs/TEST_PLAN.md', 'docs/ACCEPTANCE_CHECKLIST.md',
  'docs/ACCEPTANCE_REPORT_TEMPLATE.md', 'docs/PROGRESSIVE_DELIVERY.md',
  'docs/PLAYWRIGHT_CASES.md', 'docs/ANIMATION_SPEC.md',
];
for (const file of requiredFiles) {
  try { readFileSync(file, 'utf8'); } catch { failures.push(`缺少 ${file}`); }
}

function findTests(dir) {
  if (!statSync(dir).isDirectory()) return [];
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? findTests(path) : /\.test\.[jt]sx?$/.test(name) ? [path] : [];
  });
}
const unitTests = findTests('tests/unit');
if (unitTests.length === 0) failures.push('tests/unit 缺少单元测试');
const packageJson = JSON.parse(readFileSync('package.json', 'utf8'));
if (!packageJson.scripts?.['test:unit']) failures.push('缺少 test:unit 脚本');
if (!packageJson.devDependencies?.vitest) failures.push('缺少 Vitest devDependency');
if (!readFileSync('tests/unit/pascalsTriangle.test.ts', 'utf8').includes('validateNumRows')) failures.push('算法输入校验缺少正负向单测');
const e2e = readFileSync('tests/e2e/acceptance.spec.ts', 'utf8');
const e2eCount = (e2e.match(/\btest\(/g) ?? []).length;
if (e2eCount !== 15) failures.push(`Playwright 必过集合应为 15 条，当前 ${e2eCount} 条`);
const animationSpec = readFileSync('docs/ANIMATION_SPEC.md', 'utf8');
for (const token of ['MOTION', 'prefers-reduced-motion', 'anchorIds', 'operation']) {
  if (!animationSpec.includes(token)) failures.push(`ANIMATION_SPEC 缺少 ${token}`);
}
const readme = readFileSync('README.md', 'utf8');
if (!readme.includes('https://fuck-algorithm.github.io/leetcode-118-pascals-triangle/')) failures.push('README 缺少 Pages 链接');

if (failures.length) {
  console.error(`qa:guard FAIL\n${failures.map(failure => `- ${failure}`).join('\n')}`);
  process.exit(1);
}
console.log(`qa:guard PASS (${requiredFiles.length} docs, ${unitTests.length} unit tests, ${e2eCount} E2E)`);
