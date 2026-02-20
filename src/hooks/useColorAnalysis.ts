import { useState, useCallback, useRef, useEffect } from 'react';
import { useCamera } from './useCamera';
import { useFaceMesh, FaceDetectionResult } from './useFaceMesh';
import { useSkinSampling } from './useSkinSampling';
import { analyzePersonalColor, AnalysisResult, SkinFeatures } from '../color-brain';

export type AnalysisPhase =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'aligning'
  | 'sampling'
  | 'analyzing'
  | 'complete'
  | 'error';

export interface AnalysisState {
  phase: AnalysisPhase;
  progress: number;
  message: string;
  faceDetection: FaceDetectionResult | null;
  skinFeatures: SkinFeatures | null;
  result: AnalysisResult | null;
  error: string | null;
}

export interface UseColorAnalysisReturn {
  state: AnalysisState;
  camera: ReturnType<typeof useCamera>;
  faceMesh: ReturnType<typeof useFaceMesh>;
  sampling: ReturnType<typeof useSkinSampling>;
  initialize: () => Promise<void>;
  startAnalysis: () => void;
  stopAnalysis: () => void;
  reset: () => void;
}

export function useColorAnalysis(): UseColorAnalysisReturn {
  const camera = useCamera();
  const faceMesh = useFaceMesh();
  const sampling = useSkinSampling();

  const [state, setState] = useState<AnalysisState>({
    phase: 'idle',
    progress: 0,
    message: 'Tap Start to begin',
    faceDetection: null,
    skinFeatures: null,
    result: null,
    error: null
  });

  const isAnalyzingRef = useRef(false);
  const loopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initialize = useCallback(async () => {
    setState(prev => ({
      ...prev,
      phase: 'loading',
      message: 'Starting camera...'
    }));

    try {
      await camera.startCamera();
      console.log('Camera started, faceMesh ready:', faceMesh.isReady);

      setState(prev => ({
        ...prev,
        phase: faceMesh.isReady ? 'ready' : 'loading',
        message: faceMesh.isReady ? 'Align your face in the guide' : 'Loading face detection...'
      }));
    } catch (err) {
      console.error('Initialize error:', err);
      setState(prev => ({
        ...prev,
        phase: 'error',
        error: err instanceof Error ? err.message : 'Failed to initialize',
        message: 'Camera access failed'
      }));
    }
  }, [camera, faceMesh.isReady]);

  useEffect(() => {
    if (faceMesh.isReady && state.phase === 'loading' && camera.state.isActive) {
      console.log('Face mesh now ready');
      setState(prev => ({
        ...prev,
        phase: 'ready',
        message: 'Align your face in the guide'
      }));
    }
  }, [faceMesh.isReady, state.phase, camera.state.isActive]);

  const runAnalysisLoop = useCallback(async () => {
    if (!isAnalyzingRef.current) {
      return;
    }

    const video = camera.videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      loopTimeoutRef.current = setTimeout(runAnalysisLoop, 100);
      return;
    }

    if (!faceMesh.isReady) {
      setState(prev => ({
        ...prev,
        phase: 'loading',
        message: 'Loading face detection...'
      }));
      loopTimeoutRef.current = setTimeout(runAnalysisLoop, 200);
      return;
    }

    const faceResult = await faceMesh.detectFace(video);

    if (!isAnalyzingRef.current) return;

    if (!faceResult) {
      setState(prev => ({
        ...prev,
        phase: 'aligning',
        faceDetection: null,
        message: 'No face detected'
      }));
      loopTimeoutRef.current = setTimeout(runAnalysisLoop, 100);
      return;
    }

    setState(prev => ({
      ...prev,
      faceDetection: faceResult
    }));

    if (!faceResult.isAligned) {
      setState(prev => ({
        ...prev,
        phase: 'aligning',
        message: 'Position your face inside the guide'
      }));
      loopTimeoutRef.current = setTimeout(runAnalysisLoop, 100);
      return;
    }

    // Face is aligned - sample skin
    const imageData = camera.captureFrame();

    if (imageData) {
      const skinPoints = faceMesh.getSkinRegionPoints(
        faceResult.landmarks,
        imageData.width,
        imageData.height
      );

      const frameLAB = sampling.samplePixels(imageData, skinPoints);
      if (frameLAB) {
        sampling.accumulateFrame(frameLAB);
      }
    }

    // Use ref-based methods to check status
    const frameCount = sampling.getFrameCount();
    const stable = sampling.isStable();
    const progress = Math.min(100, (frameCount / 15) * 100);

    console.log('Analysis loop - frameCount:', frameCount, 'stable:', stable, 'progress:', progress);

    if (stable && frameCount >= 15) {
      console.log('Samples stable, computing features...');
      setState(prev => ({
        ...prev,
        phase: 'analyzing',
        progress: 100,
        message: 'Analyzing...'
      }));

      const features = sampling.computeFeatures();
      if (features) {
        console.log('Features computed:', features);
        const result = analyzePersonalColor({ skinFeatures: features });
        console.log('Analysis result:', result.primary.subtype);

        isAnalyzingRef.current = false;
        setState(prev => ({
          ...prev,
          phase: 'complete',
          progress: 100,
          skinFeatures: features,
          result,
          message: 'Analysis complete!'
        }));
        return;
      }
    }

    setState(prev => ({
      ...prev,
      phase: 'sampling',
      progress,
      message: `Analyzing skin tone... ${Math.round(progress)}%`
    }));

    loopTimeoutRef.current = setTimeout(runAnalysisLoop, 50);
  }, [camera, faceMesh, sampling]);

  const startAnalysis = useCallback(() => {
    console.log('Starting analysis...');
    sampling.reset();
    isAnalyzingRef.current = true;

    setState(prev => ({
      ...prev,
      phase: 'aligning',
      progress: 0,
      result: null,
      skinFeatures: null,
      message: 'Align your face in the guide'
    }));

    runAnalysisLoop();
  }, [sampling, runAnalysisLoop]);

  const stopAnalysis = useCallback(() => {
    console.log('Stopping analysis');
    isAnalyzingRef.current = false;
    if (loopTimeoutRef.current) {
      clearTimeout(loopTimeoutRef.current);
      loopTimeoutRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stopAnalysis();
    sampling.reset();
    setState({
      phase: camera.state.isActive ? 'ready' : 'idle',
      progress: 0,
      message: camera.state.isActive ? 'Align your face in the guide' : 'Tap Start to begin',
      faceDetection: null,
      skinFeatures: null,
      result: null,
      error: null
    });
  }, [camera.state.isActive, sampling, stopAnalysis]);

  useEffect(() => {
    return () => {
      isAnalyzingRef.current = false;
      if (loopTimeoutRef.current) {
        clearTimeout(loopTimeoutRef.current);
      }
    };
  }, []);

  return {
    state,
    camera,
    faceMesh,
    sampling,
    initialize,
    startAnalysis,
    stopAnalysis,
    reset
  };
}
