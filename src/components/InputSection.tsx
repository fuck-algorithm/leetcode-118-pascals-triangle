import { useState, useCallback } from 'react';
import { validateNumRows, generateRandomNumRows } from '../utils/validation';
import '../styles/InputSection.css';

interface InputSectionProps {
  numRows: number;
  onNumRowsChange: (numRows: number) => void;
}

const SAMPLE_VALUES = [1, 3, 5, 7, 10];

export function InputSection({ numRows, onNumRowsChange }: InputSectionProps) {
  const [inputValue, setInputValue] = useState(numRows.toString());
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setError(null);
  }, []);

  const handleApply = useCallback(() => {
    const result = validateNumRows(inputValue);
    if (result.valid && result.numRows !== undefined) {
      onNumRowsChange(result.numRows);
      setError(null);
    } else {
      setError(result.error || '输入无效');
    }
  }, [inputValue, onNumRowsChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleApply();
    }
  }, [handleApply]);

  const handleSampleClick = useCallback((value: number) => {
    setInputValue(value.toString());
    setError(null);
    onNumRowsChange(value);
  }, [onNumRowsChange]);

  const handleRandom = useCallback(() => {
    const randomValue = generateRandomNumRows();
    setInputValue(randomValue.toString());
    setError(null);
    onNumRowsChange(randomValue);
  }, [onNumRowsChange]);

  return (
    <div className="input-section">
      <div className="input-group">
        <span className="input-label">numRows =</span>
        <input
          type="text"
          className={`input-field ${error ? 'error' : ''}`}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="1-30"
        />
        <button className="apply-btn" onClick={handleApply}>
          应用
        </button>
        {error && <span className="error-message">{error}</span>}
      </div>

      <div className="sample-buttons">
        <span className="input-label">示例：</span>
        {SAMPLE_VALUES.map(value => (
          <button
            key={value}
            className={`sample-btn ${numRows === value ? 'active' : ''}`}
            onClick={() => handleSampleClick(value)}
          >
            {value}
          </button>
        ))}
      </div>

      <button className="random-btn" onClick={handleRandom}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
          <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        随机生成
      </button>
    </div>
  );
}
