import '../styles/Modal.css';

interface AlgorithmIdeaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AlgorithmIdeaModal({ isOpen, onClose }: AlgorithmIdeaModalProps) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">算法思路</h2>
          <button className="modal-close" onClick={onClose} aria-label="关闭">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <div className="algorithm-idea">
            <h3>杨辉三角简介</h3>
            <p>
              杨辉三角，是二项式系数在三角形中的一种几何排列。它是中国古代数学的杰出研究成果之一，
              把二项式系数图形化，把组合数内在的一些代数性质直观地从图形中体现出来。
            </p>

            <h3>核心性质</h3>
            <ul>
              <li>每行数字左右对称，由 1 开始逐渐变大再变小，并最终回到 1</li>
              <li>第 n 行（从 0 开始编号）的数字有 n+1 项</li>
              <li>每个数字等于上一行的左右两个数字之和</li>
              <li>第 n 行的第 m 个数可表示为组合数 C(n,m)</li>
            </ul>

            <h3>递推公式</h3>
            <div className="formula">
              c[i][j] = c[i-1][j-1] + c[i-1][j]
            </div>
            <p>
              即：当前位置的值 = 左上方的值 + 正上方的值
            </p>

            <h3>算法步骤</h3>
            <ul>
              <li>1. 创建一个二维数组存储结果</li>
              <li>2. 遍历每一行（从第 0 行到第 numRows-1 行）</li>
              <li>3. 每行的第一个和最后一个元素设为 1</li>
              <li>4. 中间元素通过递推公式计算</li>
              <li>5. 返回完整的杨辉三角</li>
            </ul>

            <h3>复杂度分析</h3>
            <ul>
              <li>时间复杂度：O(numRows²)，需要遍历所有元素</li>
              <li>空间复杂度：O(1)，不考虑返回值的空间占用</li>
            </ul>

            <h3>组合数理解</h3>
            <p>
              递推式 <code>c[i][j] = c[i-1][j-1] + c[i-1][j]</code> 本质上是一个组合数恒等式，
              其中 c[i][j] 表示从 i 个不同物品中选出 j 个物品的方案数。
            </p>
            <p>
              考虑其中某个物品选或不选：
            </p>
            <ul>
              <li>选：问题变成从剩下 i-1 个物品中选出 j-1 个物品，即 c[i-1][j-1]</li>
              <li>不选：问题变成从剩下 i-1 个物品中选出 j 个物品，即 c[i-1][j]</li>
            </ul>
            <p>
              二者相加（加法原理），得到递推公式。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
