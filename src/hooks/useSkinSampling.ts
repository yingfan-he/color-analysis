import { useCallback, useRef, useState } from 'react';
import {
  SkinFeatures,
  LABColor,
  rgbToLab,
  averageLAB,
  labVariance,
  calculateWarmCoolScore,
  calculateSaturation,
  calculateBrightness
} from '../color-brain';

export interface SamplingState {
  frameCount: number;
  isStable: boolean;
  currentLAB: LABColor | null;
  variance: number;
}

export interface UseSkinSamplingReturn {
  state: SamplingState;
  samplePixels: (
    imageData: ImageData,
    points: { x: number; y: number }[]
  ) => LABColor | null;
  accumulateFrame: (lab: LABColor) => void;
  computeFeatures: (contrast?: number) => SkinFeatures | null;
  reset: () => void;
  getFrameCount: () => number;
  isStable: () => boolean;
}

const REQUIRED_FRAMES = 15;
const STABILITY_THRESHOLD = 8;

export function useSkinSampling(): UseSkinSamplingReturn {
  const frameBufferRef = useRef<LABColor[]>([]);
  const [state, setState] = useState<SamplingState>({
    frameCount: 0,
    isStable: false,
    currentLAB: null,
    variance: 0
  });

  const samplePixels = useCallback((
    imageData: ImageData,
    points: { x: number; y: number }[]
  ): LABColor | null => {
    if (points.length === 0) {
      console.log('No points to sample');
      return null;
    }

    const { data, width, height } = imageData;
    const sampledColors: LABColor[] = [];

    points.forEach(({ x, y }) => {
      const radius = 3;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const px = x + dx;
          const py = y + dy;

          if (px >= 0 && px < width && py >= 0 && py < height) {
            const idx = (py * width + px) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            const brightness = (r + g + b) / 3;
            if (brightness > 20 && brightness < 250) {
              const max = Math.max(r, g, b);
              const min = Math.min(r, g, b);
              const saturation = max > 0 ? (max - min) / max : 0;

              if (saturation < 0.8) {
                const lab = rgbToLab({ r, g, b });
                sampledColors.push(lab);
              }
            }
          }
        }
      }
    });

    console.log('Sampled colors count:', sampledColors.length);

    if (sampledColors.length < 10) {
      console.log('Not enough sampled colors');
      return null;
    }

    // Remove outliers
    const lValues = sampledColors.map(c => c.L).sort((a, b) => a - b);
    const q1Idx = Math.floor(lValues.length * 0.25);
    const q3Idx = Math.floor(lValues.length * 0.75);
    const q1 = lValues[q1Idx];
    const q3 = lValues[q3Idx];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const filteredColors = sampledColors.filter(
      c => c.L >= lowerBound && c.L <= upperBound
    );

    if (filteredColors.length < 5) {
      console.log('Not enough filtered colors');
      return null;
    }

    const result = averageLAB(filteredColors);
    console.log('Average LAB:', result);
    return result;
  }, []);

  const accumulateFrame = useCallback((lab: LABColor) => {
    frameBufferRef.current.push(lab);

    if (frameBufferRef.current.length > REQUIRED_FRAMES * 2) {
      frameBufferRef.current = frameBufferRef.current.slice(-REQUIRED_FRAMES);
    }

    const currentVariance = labVariance(frameBufferRef.current);
    const currentIsStable = frameBufferRef.current.length >= REQUIRED_FRAMES &&
      currentVariance < STABILITY_THRESHOLD;

    const newState = {
      frameCount: frameBufferRef.current.length,
      isStable: currentIsStable,
      currentLAB: averageLAB(frameBufferRef.current),
      variance: currentVariance
    };

    console.log('Frame buffer length:', frameBufferRef.current.length, 'variance:', currentVariance, 'stable:', currentIsStable);

    setState(newState);
  }, []);

  const getFrameCount = useCallback(() => {
    return frameBufferRef.current.length;
  }, []);

  const isStable = useCallback(() => {
    const count = frameBufferRef.current.length;
    if (count < REQUIRED_FRAMES) return false;
    const variance = labVariance(frameBufferRef.current);
    return variance < STABILITY_THRESHOLD;
  }, []);

  const computeFeatures = useCallback((contrast: number = 0.5): SkinFeatures | null => {
    if (frameBufferRef.current.length < REQUIRED_FRAMES) {
      console.log('Not enough frames:', frameBufferRef.current.length);
      return null;
    }

    const recentFrames = frameBufferRef.current.slice(-REQUIRED_FRAMES);
    const meanLAB = averageLAB(recentFrames);
    const variance = labVariance(recentFrames);

    return {
      meanLAB,
      brightness: calculateBrightness(meanLAB),
      saturation: calculateSaturation(meanLAB),
      warmCoolScore: calculateWarmCoolScore(meanLAB),
      contrast,
      variance: Math.min(1, variance / 20)
    };
  }, []);

  const reset = useCallback(() => {
    frameBufferRef.current = [];
    setState({
      frameCount: 0,
      isStable: false,
      currentLAB: null,
      variance: 0
    });
  }, []);

  return {
    state,
    samplePixels,
    accumulateFrame,
    computeFeatures,
    reset,
    getFrameCount,
    isStable
  };
}
