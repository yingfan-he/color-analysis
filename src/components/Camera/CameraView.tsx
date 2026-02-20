import { useRef, useEffect } from 'react';
import { AlignmentGuide } from '../AlignmentGuide';
import { ColorOverlay } from '../ColorOverlay';
import { FaceDetectionResult } from '../../hooks/useFaceMesh';
import { SeasonSubtype } from '../../color-brain';
import './CameraView.css';

interface CameraViewProps {
  videoRef: React.MutableRefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  stream: MediaStream | null;
  faceDetection: FaceDetectionResult | null;
  showGuide?: boolean;
  showColorOverlay?: boolean;
  selectedSeason?: SeasonSubtype;
  autoRotateSeasons?: boolean;
  isMirrored?: boolean;
  onSeasonChange?: (season: SeasonSubtype) => void;
  onReady?: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
  videoRef,
  canvasRef,
  stream,
  faceDetection,
  showGuide = true,
  showColorOverlay = false,
  selectedSeason,
  autoRotateSeasons = false,
  isMirrored = true,
  onSeasonChange,
  onReady
}) => {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  // Sync the local ref with the parent's ref
  const setVideoRef = (element: HTMLVideoElement | null) => {
    localVideoRef.current = element;
    videoRef.current = element;
  };

  // Attach stream when it becomes available
  useEffect(() => {
    const video = localVideoRef.current;
    if (!video || !stream) {
      console.log('CameraView: waiting for video element or stream', {
        hasVideo: !!video,
        hasStream: !!stream
      });
      return;
    }

    console.log('CameraView: Attaching stream to video element');
    video.srcObject = stream;

    const handleCanPlay = () => {
      console.log('CameraView: Video can play');
      video.play()
        .then(() => {
          console.log('CameraView: Video playing successfully');
          onReady?.();
        })
        .catch(err => {
          console.error('CameraView: Video play error:', err);
          // Try playing muted (autoplay policy)
          video.muted = true;
          video.play()
            .then(() => {
              console.log('CameraView: Video playing (muted)');
              onReady?.();
            })
            .catch(err2 => console.error('CameraView: Still cannot play:', err2));
        });
    };

    video.addEventListener('canplay', handleCanPlay);

    // If video is already ready, play immediately
    if (video.readyState >= 3) {
      handleCanPlay();
    }

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [stream, onReady]);

  return (
    <div className="camera-view">
      <video
        ref={setVideoRef}
        className={`camera-video ${isMirrored ? 'mirrored' : ''}`}
        playsInline
        autoPlay
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      <canvas
        ref={canvasRef as React.RefObject<HTMLCanvasElement>}
        className="camera-canvas"
        style={{ display: 'none' }}
      />

      {showGuide && (
        <AlignmentGuide
          isAligned={faceDetection?.isAligned ?? false}
          faceDetection={faceDetection}
        />
      )}

      {showColorOverlay && (
        <ColorOverlay
          faceDetection={faceDetection}
          currentSeason={selectedSeason}
          autoRotate={autoRotateSeasons}
          onSeasonChange={onSeasonChange}
        />
      )}
    </div>
  );
};
