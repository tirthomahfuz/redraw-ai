'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import type { GestureState } from '@/types';

export function useGesture(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvasRef: React.RefObject<any>,
  enabled: boolean = false
) {
  const [state, setState] = useState<GestureState>({
    isEnabled: false,
    isTracking: false,
    fingerPosition: null,
  });
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const startTracking = useCallback(async () => {
    try {
      // Dynamically import MediaPipe
      const { Hands } = await import('@mediapipe/hands');
      const { Camera } = await import('@mediapipe/camera_utils');

      // Create video element
      const video = document.createElement('video');
      video.style.display = 'none';
      document.body.appendChild(video);
      videoRef.current = video;

      const hands = new Hands({
        locateFile: (file: string) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results: any) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks = results.multiHandLandmarks[0];
          const indexTip = landmarks[8]; // Index finger tip

          // Map to canvas coordinates
          const canvas = canvasRef.current;
          if (!canvas) return;

          const x = (1 - indexTip.x) * canvas.getWidth();
          const y = indexTip.y * canvas.getHeight();

          setState((prev) => ({
            ...prev,
            fingerPosition: { x, y },
            isTracking: true,
          }));

          // Check if index finger is extended (drawing gesture)
          const indexMcp = landmarks[5];
          const isFingerExtended = indexTip.y < indexMcp.y;

          if (isFingerExtended && canvas) {
            if (!isDrawingRef.current) {
              isDrawingRef.current = true;
              lastPosRef.current = { x, y };
            } else if (lastPosRef.current) {
              // Draw a line segment
              import('fabric').then((fabric) => {
                const line = new fabric.Line(
                  [lastPosRef.current!.x, lastPosRef.current!.y, x, y],
                  {
                    stroke: canvas.freeDrawingBrush?.color || '#ffffff',
                    strokeWidth: canvas.freeDrawingBrush?.width || 3,
                    strokeLineCap: 'round',
                    selectable: false,
                    evented: false,
                  }
                );
                canvas.add(line);
                canvas.renderAll();
              });
              lastPosRef.current = { x, y };
            }
          } else {
            isDrawingRef.current = false;
            lastPosRef.current = null;
          }
        } else {
          setState((prev) => ({
            ...prev,
            fingerPosition: null,
            isTracking: false,
          }));
          isDrawingRef.current = false;
          lastPosRef.current = null;
        }
      });

      handsRef.current = hands;

      const camera = new Camera(video, {
        onFrame: async () => {
          await hands.send({ image: video });
        },
        width: 640,
        height: 480,
      });

      cameraRef.current = camera;
      await camera.start();

      setState((prev) => ({ ...prev, isEnabled: true, isTracking: true }));
    } catch (error) {
      console.error('Failed to start gesture tracking:', error);
      setState((prev) => ({
        ...prev,
        isEnabled: false,
        isTracking: false,
      }));
    }
  }, [canvasRef]);

  const stopTracking = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop();
      cameraRef.current = null;
    }
    if (handsRef.current) {
      handsRef.current.close();
      handsRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.remove();
      videoRef.current = null;
    }
    setState({
      isEnabled: false,
      isTracking: false,
      fingerPosition: null,
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle based on enabled prop
  useEffect(() => {
    if (enabled && !state.isEnabled) {
      startTracking();
    } else if (!enabled && state.isEnabled) {
      stopTracking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  return {
    ...state,
    startTracking,
    stopTracking,
  };
}
