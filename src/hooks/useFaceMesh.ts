import { useRef, useState, useCallback, useEffect } from 'react';

// MediaPipe Face Mesh landmark indices for skin regions
export const FACE_LANDMARKS = {
  forehead: [10, 67, 109, 108, 151, 337, 299, 338],
  leftCheek: [50, 101, 100, 47, 114, 121, 119, 118, 117],
  rightCheek: [280, 352, 330, 329, 277, 343, 350, 349, 348],
  nose: [1, 2, 98, 327],
  faceOutline: [
    10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
    397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
    172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
  ],
  leftEye: [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246],
  rightEye: [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398],
  lips: [
    61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317,
    14, 87, 178, 88, 95, 185, 40, 39, 37, 0, 267, 269, 270, 409, 415, 310, 311, 312, 13, 82, 81, 80, 191, 78
  ],
  leftEyebrow: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
  rightEyebrow: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]
};

export interface FaceLandmarks {
  x: number;
  y: number;
  z: number;
}

export interface FaceDetectionResult {
  landmarks: FaceLandmarks[];
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  isAligned: boolean;
}

export interface UseFaceMeshReturn {
  isLoading: boolean;
  isReady: boolean;
  error: string | null;
  detectFace: (video: HTMLVideoElement) => Promise<FaceDetectionResult | null>;
  getSkinRegionPoints: (landmarks: FaceLandmarks[], width: number, height: number) => { x: number; y: number }[];
}

declare global {
  interface Window {
    FaceMesh: any;
  }
}

export function useFaceMesh(): UseFaceMeshReturn {
  const faceMeshRef = useRef<any>(null);
  const resolverRef = useRef<((result: FaceDetectionResult | null) => void) | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadFaceMesh = async () => {
      try {
        console.log('Loading MediaPipe Face Mesh...');

        // Load the script
        await new Promise<void>((resolve, reject) => {
          // Check if already loaded
          if (window.FaceMesh) {
            console.log('FaceMesh already available');
            resolve();
            return;
          }

          const existingScript = document.querySelector('script[src*="face_mesh"]');
          if (existingScript) {
            // Wait for it to load
            const checkLoaded = setInterval(() => {
              if (window.FaceMesh) {
                clearInterval(checkLoaded);
                resolve();
              }
            }, 100);
            setTimeout(() => {
              clearInterval(checkLoaded);
              reject(new Error('Timeout waiting for existing script'));
            }, 10000);
            return;
          }

          const script = document.createElement('script');
          script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh.js';
          script.crossOrigin = 'anonymous';

          script.onload = () => {
            console.log('Script loaded, checking for FaceMesh...');
            // Wait for FaceMesh to be defined
            const checkFaceMesh = setInterval(() => {
              if (window.FaceMesh) {
                clearInterval(checkFaceMesh);
                console.log('FaceMesh is now available');
                resolve();
              }
            }, 50);

            setTimeout(() => {
              clearInterval(checkFaceMesh);
              if (!window.FaceMesh) {
                reject(new Error('FaceMesh not defined after script load'));
              }
            }, 5000);
          };

          script.onerror = () => {
            reject(new Error('Failed to load MediaPipe script'));
          };

          document.head.appendChild(script);
        });

        if (!isMounted) return;

        console.log('Creating FaceMesh instance...');
        const faceMesh = new window.FaceMesh({
          locateFile: (file: string) => {
            const url = `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${file}`;
            console.log('Loading file:', url);
            return url;
          }
        });

        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        // Set up results handler
        faceMesh.onResults((results: any) => {
          if (resolverRef.current) {
            const resolver = resolverRef.current;
            resolverRef.current = null;

            if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
              resolver(null);
              return;
            }

            const landmarks: FaceLandmarks[] = results.multiFaceLandmarks[0].map((lm: any) => ({
              x: lm.x,
              y: lm.y,
              z: lm.z
            }));

            let minX = 1, maxX = 0, minY = 1, maxY = 0;
            landmarks.forEach(lm => {
              minX = Math.min(minX, lm.x);
              maxX = Math.max(maxX, lm.x);
              minY = Math.min(minY, lm.y);
              maxY = Math.max(maxY, lm.y);
            });

            const boundingBox = {
              x: minX,
              y: minY,
              width: maxX - minX,
              height: maxY - minY
            };

            const centerX = minX + (maxX - minX) / 2;
            const centerY = minY + (maxY - minY) / 2;
            const faceSize = Math.max(maxX - minX, maxY - minY);

            const isAligned =
              centerX > 0.25 && centerX < 0.75 &&
              centerY > 0.15 && centerY < 0.75 &&
              faceSize > 0.15 && faceSize < 0.85;

            resolver({ landmarks, boundingBox, isAligned });
          }
        });

        console.log('Initializing FaceMesh...');
        await faceMesh.initialize();

        if (!isMounted) return;

        console.log('FaceMesh initialized successfully!');
        faceMeshRef.current = faceMesh;
        setIsLoading(false);
        setIsReady(true);

      } catch (err) {
        console.error('FaceMesh load error:', err);
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to load face detection');
          setIsLoading(false);
        }
      }
    };

    loadFaceMesh();

    return () => {
      isMounted = false;
    };
  }, []);

  const detectFace = useCallback(async (video: HTMLVideoElement): Promise<FaceDetectionResult | null> => {
    if (!faceMeshRef.current || !video.videoWidth || !video.videoHeight) {
      return null;
    }

    if (resolverRef.current) {
      return null; // Already processing
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        if (resolverRef.current === resolve) {
          resolverRef.current = null;
          resolve(null);
        }
      }, 2000);

      resolverRef.current = (result) => {
        clearTimeout(timeout);
        resolve(result);
      };

      faceMeshRef.current.send({ image: video }).catch((err: any) => {
        console.error('FaceMesh send error:', err);
        clearTimeout(timeout);
        resolverRef.current = null;
        resolve(null);
      });
    });
  }, []);

  const getSkinRegionPoints = useCallback((
    landmarks: FaceLandmarks[],
    width: number,
    height: number
  ): { x: number; y: number }[] => {
    const skinPoints: { x: number; y: number }[] = [];

    const skinIndices = [
      ...FACE_LANDMARKS.leftCheek,
      ...FACE_LANDMARKS.rightCheek,
      ...FACE_LANDMARKS.forehead
    ];

    const exclusionIndices = new Set([
      ...FACE_LANDMARKS.leftEye,
      ...FACE_LANDMARKS.rightEye,
      ...FACE_LANDMARKS.lips,
      ...FACE_LANDMARKS.leftEyebrow,
      ...FACE_LANDMARKS.rightEyebrow,
      ...FACE_LANDMARKS.nose
    ]);

    skinIndices.forEach(idx => {
      if (!exclusionIndices.has(idx) && landmarks[idx]) {
        skinPoints.push({
          x: Math.round(landmarks[idx].x * width),
          y: Math.round(landmarks[idx].y * height)
        });
      }
    });

    const addInterpolatedPoints = (indices: number[]) => {
      for (let i = 0; i < indices.length - 1; i++) {
        const p1 = landmarks[indices[i]];
        const p2 = landmarks[indices[i + 1]];
        if (p1 && p2) {
          skinPoints.push({
            x: Math.round((p1.x + p2.x) / 2 * width),
            y: Math.round((p1.y + p2.y) / 2 * height)
          });
        }
      }
    };

    addInterpolatedPoints(FACE_LANDMARKS.leftCheek);
    addInterpolatedPoints(FACE_LANDMARKS.rightCheek);

    return skinPoints;
  }, []);

  return {
    isLoading,
    isReady,
    error,
    detectFace,
    getSkinRegionPoints
  };
}
