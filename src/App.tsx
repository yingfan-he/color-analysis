import { useState, useCallback, useEffect } from 'react';
import { CameraView } from './components/Camera';
import { Results } from './components/Results';
import { Button, ProgressIndicator } from './components/UI';
import { useColorAnalysis, AnalysisPhase } from './hooks';
import { SeasonSubtype } from './color-brain';
import './App.css';

type AppScreen = 'home' | 'camera' | 'analyzing' | 'results' | 'preview';

function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [previewSeason, setPreviewSeason] = useState<SeasonSubtype | undefined>();
  const [cameraReady, setCameraReady] = useState(false);
  const analysis = useColorAnalysis();

  // Handle opening camera (just starts camera, no analysis)
  const handleOpenCamera = useCallback(async () => {
    setScreen('camera');
    setCameraReady(false);
    await analysis.initialize();
    // Don't start analysis yet - wait for user to click
  }, [analysis]);

  // Handle starting the actual analysis
  const handleBeginAnalysis = useCallback(() => {
    setScreen('analyzing');
    analysis.startAnalysis();
  }, [analysis]);

  const handleRetry = useCallback(() => {
    analysis.reset();
    setScreen('camera');
    setCameraReady(true);
  }, [analysis]);

  const handleViewResults = useCallback(() => {
    analysis.stopAnalysis();
    setScreen('results');
  }, [analysis]);

  const handlePreview = useCallback(() => {
    if (analysis.state.result) {
      setPreviewSeason(analysis.state.result.primary.subtype);
    }
    setScreen('preview');
  }, [analysis.state.result]);

  const handleBackToResults = useCallback(() => {
    setScreen('results');
  }, []);

  const handleBackToHome = useCallback(() => {
    analysis.reset();
    analysis.camera.stopCamera();
    setCameraReady(false);
    setScreen('home');
  }, [analysis]);

  const handleBackToCamera = useCallback(() => {
    analysis.reset();
    setScreen('camera');
  }, [analysis]);

  // Callback when camera video is ready to display
  const handleCameraReady = useCallback(() => {
    console.log('Camera ready callback fired');
    setCameraReady(true);
  }, []);

  // Auto-transition to results when analysis is complete
  useEffect(() => {
    if (analysis.state.phase === 'complete' && screen === 'analyzing') {
      const timer = setTimeout(() => {
        setScreen('results');
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [analysis.state.phase, screen]);

  const renderPhaseMessage = (phase: AnalysisPhase): string => {
    switch (phase) {
      case 'loading':
        return 'Loading...';
      case 'ready':
      case 'aligning':
        return analysis.state.faceDetection
          ? 'Hold still...'
          : 'Position your face in the guide';
      case 'sampling':
        return 'Analyzing skin tone...';
      case 'analyzing':
        return 'Computing results...';
      case 'complete':
        return 'Analysis complete!';
      case 'error':
        return analysis.state.error || 'An error occurred';
      default:
        return '';
    }
  };

  return (
    <div className="app">
      {/* Home Screen */}
      {screen === 'home' && (
        <div className="screen home-screen">
          <div className="home-content">
            <div className="logo">
              <span className="logo-icon">🎨</span>
            </div>
            <h1 className="title">Personal Color Analysis</h1>
            <p className="subtitle">
              Discover your perfect color palette<br />
              with AI-powered skin tone analysis
            </p>

            <div className="features">
              <div className="feature">
                <span className="feature-icon">📷</span>
                <span>Real-time face analysis</span>
              </div>
              <div className="feature">
                <span className="feature-icon">🔒</span>
                <span>Privacy-first (no server uploads)</span>
              </div>
              <div className="feature">
                <span className="feature-icon">🌸</span>
                <span>12 seasonal color types</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="large"
              fullWidth
              onClick={handleOpenCamera}
            >
              Start
            </Button>

            <p className="hint">
              For best results, use bright,<br />
              even lighting on your face
            </p>
          </div>
        </div>
      )}

      {/* Camera Preview Screen - shows camera, user positions themselves */}
      {screen === 'camera' && (
        <div className="screen analysis-screen">
          <div className="camera-container">
            <CameraView
              videoRef={analysis.camera.videoRef}
              canvasRef={analysis.camera.canvasRef}
              stream={analysis.camera.stream}
              faceDetection={null}
              showGuide={true}
              showColorOverlay={false}
              onReady={handleCameraReady}
            />

            {/* Top bar */}
            <div className="top-bar">
              <button className="back-btn" onClick={handleBackToHome}>
                ←
              </button>
              <span className="top-title">Position Your Face</span>
              <div style={{ width: 40 }} />
            </div>
          </div>

          {/* Bottom panel */}
          <div className="bottom-panel">
            <div className="status-section">
              <p className="status-text">
                {!cameraReady
                  ? 'Starting camera...'
                  : 'Center your face in the oval, then tap Begin'}
              </p>
            </div>

            <div className="action-section">
              <Button
                variant="primary"
                size="large"
                onClick={handleBeginAnalysis}
                disabled={!cameraReady}
              >
                Begin Analysis
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Analyzing Screen - actively analyzing */}
      {screen === 'analyzing' && (
        <div className="screen analysis-screen">
          <div className="camera-container">
            <CameraView
              videoRef={analysis.camera.videoRef}
              canvasRef={analysis.camera.canvasRef}
              stream={analysis.camera.stream}
              faceDetection={analysis.state.faceDetection}
              showGuide={analysis.state.phase !== 'complete'}
              showColorOverlay={false}
            />

            {/* Top bar */}
            <div className="top-bar">
              <button className="back-btn" onClick={handleBackToCamera}>
                ←
              </button>
              <span className="top-title">Analyzing</span>
              <div style={{ width: 40 }} />
            </div>
          </div>

          {/* Bottom panel */}
          <div className="bottom-panel">
            <div className="status-section">
              <p className="status-text">
                {analysis.state.message || renderPhaseMessage(analysis.state.phase)}
              </p>

              {(analysis.state.phase === 'sampling' || analysis.state.phase === 'analyzing') && (
                <ProgressIndicator
                  progress={analysis.state.progress}
                  variant="linear"
                  size="medium"
                />
              )}

              {analysis.state.phase === 'complete' && (
                <div className="complete-indicator">
                  <span className="check">✓</span>
                  <span>Complete</span>
                </div>
              )}
            </div>

            <div className="action-section">
              {analysis.state.phase === 'error' ? (
                <Button variant="primary" onClick={handleRetry}>
                  Try Again
                </Button>
              ) : analysis.state.phase === 'complete' ? (
                <Button variant="primary" onClick={handleViewResults}>
                  View Results
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={handleBackToCamera}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Results Screen */}
      {screen === 'results' && analysis.state.result && (
        <div className="screen results-screen">
          <div className="results-header-bar">
            <button className="back-btn dark" onClick={handleBackToHome}>
              ←
            </button>
            <span className="top-title dark">Your Results</span>
            <div style={{ width: 40 }} />
          </div>
          <Results
            result={analysis.state.result}
            onRetry={handleRetry}
            onPreview={handlePreview}
          />
        </div>
      )}

      {/* Preview Screen */}
      {screen === 'preview' && (
        <div className="screen preview-screen">
          <div className="camera-container full">
            <CameraView
              videoRef={analysis.camera.videoRef}
              canvasRef={analysis.camera.canvasRef}
              stream={analysis.camera.stream}
              faceDetection={analysis.state.faceDetection}
              showGuide={false}
              showColorOverlay={true}
              selectedSeason={previewSeason}
              autoRotateSeasons={false}
              onSeasonChange={setPreviewSeason}
            />

            <div className="top-bar">
              <button className="back-btn" onClick={handleBackToResults}>
                ←
              </button>
              <span className="top-title">Color Preview</span>
              <div style={{ width: 40 }} />
            </div>
          </div>

          <div className="preview-controls">
            <p className="preview-hint">
              Select different seasons below to compare
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
