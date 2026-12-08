import { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { InputSection } from './components/InputSection';
import { CodePanel } from './components/CodePanel';
import { Canvas } from './components/Canvas';
import { ControlPanel } from './components/ControlPanel';
import { AlgorithmIdeaModal } from './components/AlgorithmIdeaModal';
import { WeChatFloat } from './components/WeChatFloat';
import { generateAlgorithmSteps } from './algorithm/pascalsTriangle';
import { AlgorithmStep, PlaybackState } from './types';
import './styles/App.css';

function App() {
  const [numRows, setNumRows] = useState(5);
  const [steps, setSteps] = useState<AlgorithmStep[]>([]);
  const [showIdeaModal, setShowIdeaModal] = useState(false);
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    currentStep: 0,
    totalSteps: 0,
    speed: 1,
  });
  
  const playIntervalRef = useRef<number | null>(null);

  // 生成算法步骤
  useEffect(() => {
    const newSteps = generateAlgorithmSteps(numRows);
    setSteps(newSteps);
    setPlaybackState(prev => ({
      ...prev,
      currentStep: 0,
      totalSteps: newSteps.length,
      isPlaying: false,
    }));
  }, [numRows]);

  // 自动播放
  useEffect(() => {
    if (playbackState.isPlaying) {
      playIntervalRef.current = window.setInterval(() => {
        setPlaybackState(prev => {
          if (prev.currentStep >= prev.totalSteps - 1) {
            return { ...prev, isPlaying: false };
          }
          return { ...prev, currentStep: prev.currentStep + 1 };
        });
      }, 1000 / playbackState.speed);
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [playbackState.isPlaying, playbackState.speed]);

  const handleNumRowsChange = useCallback((value: number) => {
    setNumRows(value);
  }, []);

  const handlePlay = useCallback(() => {
    setPlaybackState(prev => {
      // 如果已经到最后一步，从头开始
      if (prev.currentStep >= prev.totalSteps - 1) {
        return { ...prev, isPlaying: true, currentStep: 0 };
      }
      return { ...prev, isPlaying: true };
    });
  }, []);

  const handlePause = useCallback(() => {
    setPlaybackState(prev => ({ ...prev, isPlaying: false }));
  }, []);

  const handlePrevStep = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      currentStep: Math.max(0, prev.currentStep - 1),
      isPlaying: false,
    }));
  }, []);

  const handleNextStep = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      currentStep: Math.min(prev.totalSteps - 1, prev.currentStep + 1),
      isPlaying: false,
    }));
  }, []);

  const handleReset = useCallback(() => {
    setPlaybackState(prev => ({
      ...prev,
      currentStep: 0,
      isPlaying: false,
    }));
  }, []);

  const handleSpeedChange = useCallback((speed: number) => {
    setPlaybackState(prev => ({ ...prev, speed }));
  }, []);

  const handleSeek = useCallback((step: number) => {
    setPlaybackState(prev => ({
      ...prev,
      currentStep: step,
      isPlaying: false,
    }));
  }, []);

  const currentStep = steps[playbackState.currentStep] || null;

  return (
    <div className="app">
      <Header onShowIdea={() => setShowIdeaModal(true)} />

      <main className="app-main">
        <InputSection numRows={numRows} onNumRowsChange={handleNumRowsChange} />

        <div className="content-area">
          <div className="canvas-panel"><Canvas currentStep={currentStep} numRows={numRows} speed={playbackState.speed} /></div>
          <CodePanel currentStep={currentStep} />
        </div>

        <ControlPanel
          playbackState={playbackState}
          onPlay={handlePlay}
          onPause={handlePause}
          onPrevStep={handlePrevStep}
          onNextStep={handleNextStep}
          onReset={handleReset}
          onSpeedChange={handleSpeedChange}
          onSeek={handleSeek}
        />
      </main>

      <WeChatFloat />

      <AlgorithmIdeaModal
        isOpen={showIdeaModal}
        onClose={() => setShowIdeaModal(false)}
      />
    </div>
  );
}

export default App;
