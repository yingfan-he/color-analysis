/// <reference types="react-scripts" />

declare module '@mediapipe/face_mesh' {
  export class FaceMesh {
    constructor(config?: { locateFile?: (file: string) => string });
    setOptions(options: {
      maxNumFaces?: number;
      refineLandmarks?: boolean;
      minDetectionConfidence?: number;
      minTrackingConfidence?: number;
    }): void;
    initialize(): Promise<void>;
    onResults(callback: (results: FaceMeshResults) => void): void;
    send(inputs: { image: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement }): Promise<void>;
    close(): void;
  }

  export interface FaceMeshResults {
    multiFaceLandmarks: Array<Array<{
      x: number;
      y: number;
      z: number;
    }>>;
    image: HTMLCanvasElement;
  }
}

declare module '@mediapipe/camera_utils' {
  export class Camera {
    constructor(
      videoElement: HTMLVideoElement,
      options: {
        onFrame: () => Promise<void>;
        width?: number;
        height?: number;
        facingMode?: string;
      }
    );
    start(): Promise<void>;
    stop(): void;
  }
}
