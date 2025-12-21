import { useEffect, useState, useCallback } from 'react';
import { Language, AlgorithmStep } from '../types';
import { codeDefinitions } from '../algorithm/codeDefinitions';
import { saveLanguagePreference, getLanguagePreference } from '../utils/storage';
import '../styles/CodePanel.css';

interface CodePanelProps {
  currentStep: AlgorithmStep | null;
}

const LANGUAGES: { key: Language; label: string }[] = [
  { key: 'java', label: 'Java' },
  { key: 'python', label: 'Python' },
  { key: 'golang', label: 'Go' },
  { key: 'javascript', label: 'JS' },
];

export function CodePanel({ currentStep }: CodePanelProps) {
  const [language, setLanguage] = useState<Language>('java');

  useEffect(() => {
    getLanguagePreference().then(pref => {
      if (pref) setLanguage(pref);
    });
  }, []);

  const handleLanguageChange = useCallback((lang: Language) => {
    setLanguage(lang);
    saveLanguagePreference(lang);
  }, []);

  const codeDef = codeDefinitions.find(def => def.language === language);
  const codeLines = codeDef?.code.split('\n') || [];
  const highlightLines = currentStep?.highlightLines[language] || [];

  const getVariablesForLine = (lineNum: number): string | null => {
    if (!currentStep || !highlightLines.includes(lineNum)) return null;
    
    const vars = currentStep.variables;
    const relevantVars = Object.entries(vars)
      .filter(([, value]) => value !== '-' && value !== undefined)
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return `${key}=[${value.join(',')}]`;
        }
        return `${key}=${value}`;
      })
      .slice(0, 3);
    
    return relevantVars.length > 0 ? relevantVars.join(', ') : null;
  };

  const highlightSyntax = (line: string): JSX.Element[] => {
    const tokens: JSX.Element[] = [];
    let remaining = line;
    let key = 0;

    const patterns: [RegExp, string][] = [
      [/^(\/\/.*|#.*)/, 'token-comment'],
      [/^(class|def|func|var|let|const|for|if|else|return|new|public|private|int|void|List|Integer|ArrayList|range|make)\b/, 'token-keyword'],
      [/^(int|string|bool|float|double|List|Integer|ArrayList)\b/, 'token-type'],
      [/^(\d+)/, 'token-number'],
      [/^(".*?"|'.*?')/, 'token-string'],
      [/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(?=\()/, 'token-function'],
      [/^([a-zA-Z_][a-zA-Z0-9_]*)/, 'token-variable'],
      [/^([+\-*/%=<>!&|]+)/, 'token-operator'],
      [/^([[\]{}()])/, 'token-bracket'],
    ];

    while (remaining.length > 0) {
      let matched = false;

      // 处理空白字符
      const whitespaceMatch = remaining.match(/^(\s+)/);
      if (whitespaceMatch) {
        tokens.push(<span key={key++}>{whitespaceMatch[1]}</span>);
        remaining = remaining.slice(whitespaceMatch[1].length);
        continue;
      }

      for (const [pattern, className] of patterns) {
        const match = remaining.match(pattern);
        if (match) {
          tokens.push(
            <span key={key++} className={className}>
              {match[1]}
            </span>
          );
          remaining = remaining.slice(match[1].length);
          matched = true;
          break;
        }
      }

      if (!matched) {
        tokens.push(<span key={key++}>{remaining[0]}</span>);
        remaining = remaining.slice(1);
      }
    }

    return tokens;
  };

  return (
    <div className="code-panel">
      <div className="code-panel-header">
        <span className="code-panel-title">代码</span>
        <div className="language-tabs">
          {LANGUAGES.map(lang => (
            <button
              key={lang.key}
              className={`language-tab ${language === lang.key ? 'active' : ''}`}
              onClick={() => handleLanguageChange(lang.key)}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div className="code-container">
        {codeLines.map((line, index) => {
          const lineNum = index + 1;
          const isHighlighted = highlightLines.includes(lineNum);
          const variables = getVariablesForLine(lineNum);

          return (
            <div
              key={index}
              className={`code-line ${isHighlighted ? 'current' : ''}`}
            >
              <span className="line-number">{lineNum}</span>
              <span className="line-content">{highlightSyntax(line)}</span>
              {variables && <span className="line-variables">{variables}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
