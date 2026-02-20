import { useRef, useState, useCallback, useEffect } from 'react';

export interface CameraState {
  isLoading: boolean;
  isActive: boolean;
  error: string | null;
  facingMode: 'user' | 'environment';
}

export interface UseCameraReturn {
  videoRef: React.MutableRefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  state: CameraState;
  stream: MediaStream | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  toggleCamera: () => Promise<void>;
  captureFrame: () => ImageData | null;
  attachStream: (video: HTMLVideoElement) => void;
}

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pendingStreamRef = useRef<boolean>(false);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>({
    isLoading: false,
    isActive: false,
    error: null,
    facingMode: 'user'
  });

  // Function to attach stream to a video element
  const attachStream = useCallback((video: HTMLVideoElement) => {
    if (streamRef.current && video) {
      console.log('Attaching stream to video element');
      video.srcObject = streamRef.current;
      video.play().catch(err => console.error('Video play error:', err));
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setStream(null);
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState(prev => ({ ...prev, isActive: false }));
  }, []);

  const startCamera = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 }
        },
        audio: false
      };

      console.log('Requesting camera access...');
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Camera stream obtained:', newStream.getVideoTracks()[0].getSettings());
      streamRef.current = newStream;
      setStream(newStream);
      pendingStreamRef.current = true;

      // Try to attach immediately if video element exists
      if (videoRef.current) {
        console.log('Video element available, attaching stream immediately');
        videoRef.current.srcObject = newStream;
        pendingStreamRef.current = false;

        // Wait for video to be ready
        await new Promise<void>((resolve, reject) => {
          const video = videoRef.current!;

          video.onloadedmetadata = () => {
            console.log('Video metadata loaded:', video.videoWidth, 'x', video.videoHeight);
            video.play()
              .then(() => {
                console.log('Video playing');
                resolve();
              })
              .catch(reject);
          };

          video.onerror = () => {
            reject(new Error('Video element error'));
          };

          // Timeout after 5 seconds
          setTimeout(() => reject(new Error('Video load timeout')), 5000);
        });
      } else {
        console.log('Video element not yet available, stream will be attached when ready');
      }

      setState(prev => ({ ...prev, isLoading: false, isActive: true }));
    } catch (error) {
      console.error('Camera error:', error);
      const message = error instanceof Error ? error.message : 'Failed to access camera';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: message
      }));
    }
  }, []);

  const toggleCamera = useCallback(async () => {
    const newMode = state.facingMode === 'user' ? 'environment' : 'user';
    setState(prev => ({ ...prev, facingMode: newMode }));

    if (state.isActive) {
      stopCamera();
      await new Promise(resolve => setTimeout(resolve, 100));
      await startCamera();
    }
  }, [state.isActive, state.facingMode, stopCamera, startCamera]);

  const captureFrame = useCallback((): ImageData | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx || !video.videoWidth || !video.videoHeight) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Mirror the image for front camera
    if (state.facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }, [state.facingMode]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Check periodically if video element is available and stream needs to be attached
  useEffect(() => {
    if (!pendingStreamRef.current || !streamRef.current) return;

    const checkAndAttach = () => {
      if (videoRef.current && pendingStreamRef.current && streamRef.current) {
        console.log('Attaching pending stream to video element');
        videoRef.current.srcObject = streamRef.current;
        videoRef.current.play().catch(err => console.error('Video play error:', err));
        pendingStreamRef.current = false;
      }
    };

    // Check immediately
    checkAndAttach();

    // Also set up an interval to keep checking
    const intervalId = setInterval(checkAndAttach, 100);

    return () => clearInterval(intervalId);
  }, [state.isActive]);

  return {
    videoRef,
    canvasRef,
    state,
    stream,
    startCamera,
    stopCamera,
    toggleCamera,
    captureFrame,
    attachStream
  };
}
