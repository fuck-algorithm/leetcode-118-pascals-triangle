import { useEffect, useState, useCallback, useRef } from 'react';
import { PlaybackState } from '../types';
import { savePlaybackSpeed, getPlaybackSpeed } from '../utils/storage';
import '../styles/ControlPanel.css';

interface ControlPanelProps {
  playbackState: PlaybackState;
  onPlay: () => void;
  onPause: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onSeek: (step: number) => void;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2, 3];

export function ControlPanel({
  playbackState,
  onPlay,
  onPause,
  onPrevStep,
  onNextStep,
  onReset,
  onSpeedChange,
  onSeek,
}: ControlPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getPlaybackSpeed().then(speed => {
      if (speed) onSpeedChange(speed);
    });
  }, [onSpeedChange]);

  const handleSpeedChange = useCallback((speed: number) => {
    onSpeedChange(speed);
    savePlaybackSpeed(speed);
  }, [onSpeedChange]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      
      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (playbackState.isPlaying) {
            onPause();
          } else {
            onPlay();
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          onPrevStep();
          break;
        case 'ArrowRight':
          e.preventDefault();
          onNextStep();
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          onReset();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playbackState.isPlaying, onPlay, onPause, onPrevStep, onNextStep, onReset]);

  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const step = Math.round(percent * (playbackState.totalSteps - 1));
    onSeek(Math.max(0, Math.min(step, playbackState.totalSteps - 1)));
  }, [playbackState.totalSteps, onSeek]);

  const handleProgressDrag = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const step = Math.round(percent * (playbackState.totalSteps - 1));
    onSeek(Math.max(0, Math.min(step, playbackState.totalSteps - 1)));
  }, [isDragging, playbackState.totalSteps, onSeek]);

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !progressRef.current) return;
      const rect = progressRef.current.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      const step = Math.round(percent * (playbackState.totalSteps - 1));
      onSeek(Math.max(0, Math.min(step, playbackState.totalSteps - 1)));
    };

    if (isDragging) {
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isDragging, playbackState.totalSteps, onSeek]);

  const progress = playbackState.totalSteps > 1
    ? (playbackState.currentStep / (playbackState.totalSteps - 1)) * 100
    : 0;

  return (
    <div className="control-panel">
      <div className="control-buttons">
        <button
          className="control-btn"
          onClick={onPrevStep}
          disabled={playbackState.currentStep === 0}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="19 20 9 12 19 4 19 20" />
            <line x1="5" y1="19" x2="5" y2="5" />
          </svg>
          上一步
          <span className="shortcut-hint">←</span>
        </button>

        <button
          className="control-btn primary"
          onClick={playbackState.isPlaying ? onPause : onPlay}
        >
          {playbackState.isPlaying ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
              暂停
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              播放
            </>
          )}
          <span className="shortcut-hint">空格</span>
        </button>

        <button
          className="control-btn"
          onClick={onNextStep}
          disabled={playbackState.currentStep >= playbackState.totalSteps - 1}
        >
          下一步
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
          <span className="shortcut-hint">→</span>
        </button>

        <button className="control-btn" onClick={onReset}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          重置
          <span className="shortcut-hint">R</span>
        </button>

        <div className="speed-control">
          <span className="speed-label">速度：</span>
          <div className="speed-buttons">
            {SPEED_OPTIONS.map(speed => (
              <button
                key={speed}
                className={`speed-btn ${playbackState.speed === speed ? 'active' : ''}`}
                onClick={() => handleSpeedChange(speed)}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="progress-container">
        <div
          ref={progressRef}
          className="progress-bar"
          onClick={handleProgressClick}
          onMouseMove={handleProgressDrag}
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
          <div
            className="progress-handle"
            style={{ left: `${progress}%` }}
            onMouseDown={() => setIsDragging(true)}
          />
        </div>
        <div className="progress-info">
          <span>步骤 {playbackState.currentStep + 1} / {playbackState.totalSteps}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>
    </div>
  );
}
