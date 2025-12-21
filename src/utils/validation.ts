// 验证输入的 numRows 是否合法
export function validateNumRows(value: string): { valid: boolean; error?: string; numRows?: number } {
  const trimmed = value.trim();
  
  if (!trimmed) {
    return { valid: false, error: '请输入行数' };
  }
  
  const num = parseInt(trimmed, 10);
  
  if (isNaN(num)) {
    return { valid: false, error: '请输入有效的数字' };
  }
  
  if (!Number.isInteger(num)) {
    return { valid: false, error: '请输入整数' };
  }
  
  if (num < 1) {
    return { valid: false, error: '行数必须大于等于 1' };
  }
  
  if (num > 30) {
    return { valid: false, error: '行数必须小于等于 30' };
  }
  
  return { valid: true, numRows: num };
}

// 生成随机的合法 numRows
export function generateRandomNumRows(): number {
  return Math.floor(Math.random() * 10) + 3; // 3-12 之间的随机数
}
