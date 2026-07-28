'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import type { GestureState } from '@/types';

type Landmark = { x: number; y: number; z?: number };

const HANDS_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240';
const SMOOTHING = 0.55;
const MIN_MOVE_PX = 1.25;
const FAKE_EVENT = { isPrimary: true } as unknown as Event;

function dist(a: Landmark, b: Landmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Detect a clear pointing gesture (index extended, other fingers curled).
 * Uses relative joint distances so it stays stable on phones held at an angle.
 */
function isPointingGesture(landmarks: Landmark[]): boolean {
  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const indexPip = landmarks[6];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const middlePip = landmarks[10];
  const ringTip = landmarks[16];
  const ringPip = landmarks[14];
  const pinkyTip = landmarks[20];
  const pinkyPip = landmarks[18];

  const indexExtended =
    dist(indexTip, wrist) > dist(indexPip, wrist) * 1.12 &&
    dist(indexTip, indexMcp) > dist(indexPip, indexMcp) * 1.05;

  // Other fingertips closer to wrist/palm than their PIPs => curled
  const middleCurled = dist(middleTip, wrist) < dist(middlePip, wrist) * 1.08;
  const ringCurled = dist(ringTip, wrist) < dist(ringPip, wrist) * 1.08;
  const pinkyCurled = dist(pinkyTip, wrist) < dist(pinkyPip, wrist) * 1.08;

  // Fallback: if curl detection is noisy (side angle), still draw when index is clearly out
  if (indexExtended && middleCurled && ringCurled && pinkyCurled) {
    return true;
  }

  return indexExtended && dist(indexTip, indexMcp) > dist(middleTip, landmarks[9]) * 0.9;
}

function mapError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  const message = error instanceof Error ? error.message : String(error);

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera permission denied. Allow camera access in your browser settings and try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera found on this device.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Camera is in use by another app. Close it and try again.';
  }
  if (name === 'SecurityError') {
    return 'Camera requires HTTPS (or localhost). Open the site over a secure connection.';
  }
  if (/getUserMedia|mediaDevices/i.test(message)) {
    return 'Camera is not available in this browser.';
  }
  return message || 'Failed to start hand tracking.';
}

export function useGesture(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  canvasRef: React.RefObject<any>,
  enabled: boolean = false,
  videoRef?: React.RefObject<HTMLVideoElement | null>
) {
  const [state, setState] = useState<GestureState>({
    isEnabled: false,
    isTracking: false,
    isDrawing: false,
    fingerPosition: null,
    error: null,
  });

  const handsRef = useRef<{ close: () => void; send: (input: { image: HTMLVideoElement }) => Promise<void> } | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const processingRef = useRef(false);
  const runningRef = useRef(false);
  const isDrawingRef = useRef(false);
  const smoothedRef = useRef<{ x: number; y: number } | null>(null);
  const lastDrawPosRef = useRef<{ x: number; y: number } | null>(null);
  const fabricPointRef = useRef<new (x: number, y: number) => { x: number; y: number } | null>(null);
  const ownedVideoRef = useRef<HTMLVideoElement | null>(null);
  const frameCountRef = useRef(0);

  const stopTracking = useCallback(() => {
    runningRef.current = false;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // End any in-progress brush stroke cleanly
    const canvas = canvasRef.current;
    const brush = canvas?.freeDrawingBrush;
    if (isDrawingRef.current && brush?.onMouseUp) {
      try {
        brush.onMouseUp({ e: FAKE_EVENT });
      } catch {
        // ignore cleanup errors
      }
    }
    isDrawingRef.current = false;
    smoothedRef.current = null;
    lastDrawPosRef.current = null;
    processingRef.current = false;

    if (handsRef.current) {
      try {
        handsRef.current.close();
      } catch {
        // ignore
      }
      handsRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    const video = videoRef?.current ?? ownedVideoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }

    if (ownedVideoRef.current) {
      ownedVideoRef.current.remove();
      ownedVideoRef.current = null;
    }

    setState({
      isEnabled: false,
      isTracking: false,
      isDrawing: false,
      fingerPosition: null,
      error: null,
    });
  }, [canvasRef, videoRef]);

  const startTracking = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;

    setState((prev) => ({
      ...prev,
      error: null,
      isEnabled: false,
      isTracking: false,
      isDrawing: false,
      fingerPosition: null,
    }));

    try {
      if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera is not available in this browser.');
      }

      const fabric = await import('fabric');
      fabricPointRef.current = fabric.Point;

      const { Hands } = await import('@mediapipe/hands');

      // Prefer a React-managed <video> (required for reliable iOS Safari playback).
      // Wait briefly for the preview element to mount after the toggle.
      let video = videoRef?.current ?? null;
      if (!video && videoRef) {
        for (let i = 0; i < 30 && runningRef.current; i++) {
          await new Promise((resolve) => setTimeout(resolve, 50));
          video = videoRef.current;
          if (video) break;
        }
      }

      if (!video) {
        video = document.createElement('video');
        // Keep off-screen but present — display:none breaks camera frames on iOS.
        video.style.position = 'fixed';
        video.style.width = '1px';
        video.style.height = '1px';
        video.style.opacity = '0';
        video.style.pointerEvents = 'none';
        video.style.bottom = '0';
        video.style.left = '0';
        document.body.appendChild(video);
        ownedVideoRef.current = video;
      }

      if (!runningRef.current) return;

      video.setAttribute('playsinline', 'true');
      video.setAttribute('webkit-playsinline', 'true');
      video.setAttribute('muted', 'true');
      video.muted = true;
      video.autoplay = true;
      video.playsInline = true;
      // Helps some WebKit builds treat the element as a media sink
      video.setAttribute('autoplay', 'true');

      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'user' },
            width: { ideal: isMobile ? 480 : 640 },
            height: { ideal: isMobile ? 360 : 480 },
            frameRate: { ideal: 24, max: 30 },
          },
        });
      } catch {
        // Broader fallback for restrictive mobile browsers
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user' },
        });
      }

      if (!runningRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      video.srcObject = stream;

      await new Promise<void>((resolve, reject) => {
        const onReady = () => {
          video!.removeEventListener('loadedmetadata', onReady);
          resolve();
        };
        video!.addEventListener('loadedmetadata', onReady);
        // iOS sometimes already has metadata
        if (video!.readyState >= 1) onReady();
        setTimeout(() => reject(new Error('Camera stream timed out.')), 8000);
      });

      await video.play();

      const hands = new Hands({
        locateFile: (file: string) => `${HANDS_CDN}/${file}`,
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: isMobile ? 0 : 1,
        minDetectionConfidence: 0.65,
        minTrackingConfidence: 0.55,
      });

      hands.onResults((results) => {
        if (!runningRef.current) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const landmarks = results.multiHandLandmarks?.[0] as Landmark[] | undefined;
        if (!landmarks?.length) {
          if (isDrawingRef.current && canvas.freeDrawingBrush?.onMouseUp) {
            canvas.freeDrawingBrush.onMouseUp({ e: FAKE_EVENT });
            isDrawingRef.current = false;
          }
          smoothedRef.current = null;
          lastDrawPosRef.current = null;
          setState((prev) => ({
            ...prev,
            isTracking: false,
            isDrawing: false,
            fingerPosition: null,
          }));
          return;
        }

        const indexTip = landmarks[8];
        // Mirror X so moving your hand right moves the cursor right (selfie camera).
        const zoom = typeof canvas.getZoom === 'function' ? canvas.getZoom() || 1 : 1;
        const vpt = canvas.viewportTransform || [1, 0, 0, 1, 0, 0];
        const rawScreenX = (1 - indexTip.x) * canvas.getWidth();
        const rawScreenY = indexTip.y * canvas.getHeight();
        // Convert screen → canvas space accounting for zoom/pan
        const rawX = (rawScreenX - vpt[4]) / zoom;
        const rawY = (rawScreenY - vpt[5]) / zoom;

        if (!smoothedRef.current) {
          smoothedRef.current = { x: rawX, y: rawY };
        } else {
          smoothedRef.current = {
            x: smoothedRef.current.x * SMOOTHING + rawX * (1 - SMOOTHING),
            y: smoothedRef.current.y * SMOOTHING + rawY * (1 - SMOOTHING),
          };
        }

        const x = smoothedRef.current.x;
        const y = smoothedRef.current.y;
        const pointing = isPointingGesture(landmarks);
        const Point = fabricPointRef.current;
        const brush = canvas.freeDrawingBrush;

        if (pointing && Point && brush?.onMouseDown && brush?.onMouseMove && brush?.onMouseUp) {
          // Keep drawing mode active while gesturing
          if (!canvas.isDrawingMode) {
            canvas.isDrawingMode = true;
          }

          const pointer = new Point(x, y);

          if (!isDrawingRef.current) {
            brush.onMouseDown(pointer, { e: FAKE_EVENT });
            isDrawingRef.current = true;
            lastDrawPosRef.current = { x, y };
          } else {
            const last = lastDrawPosRef.current;
            if (!last || Math.hypot(x - last.x, y - last.y) >= MIN_MOVE_PX) {
              brush.onMouseMove(pointer, { e: FAKE_EVENT });
              lastDrawPosRef.current = { x, y };
            }
          }
        } else if (isDrawingRef.current && brush?.onMouseUp) {
          brush.onMouseUp({ e: FAKE_EVENT });
          isDrawingRef.current = false;
          lastDrawPosRef.current = null;
        }

        // Throttle React updates so tracking stays smooth on phones
        frameCountRef.current += 1;
        if (frameCountRef.current % 2 === 0) {
          setState((prev) => ({
            ...prev,
            isTracking: true,
            isDrawing: isDrawingRef.current,
            fingerPosition: {
              x: x * zoom + vpt[4],
              y: y * zoom + vpt[5],
            },
            error: null,
          }));
        }
      });

      handsRef.current = hands;

      const tick = async () => {
        if (!runningRef.current) return;

        if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && !processingRef.current) {
          processingRef.current = true;
          try {
            await hands.send({ image: video });
          } catch (err) {
            console.error('Hand frame failed:', err);
          } finally {
            processingRef.current = false;
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);

      setState((prev) => ({
        ...prev,
        isEnabled: true,
        isTracking: false,
        error: null,
      }));
    } catch (error) {
      console.error('Failed to start gesture tracking:', error);
      runningRef.current = false;

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      setState({
        isEnabled: false,
        isTracking: false,
        isDrawing: false,
        fingerPosition: null,
        error: mapError(error),
      });
    }
  }, [canvasRef, videoRef]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle based on enabled prop
  useEffect(() => {
    if (enabled) {
      if (!runningRef.current) {
        startTracking();
      }
    } else if (runningRef.current || streamRef.current || state.isEnabled) {
      stopTracking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  const retry = useCallback(() => {
    stopTracking();
    window.setTimeout(() => {
      startTracking();
    }, 80);
  }, [startTracking, stopTracking]);

  return {
    ...state,
    startTracking,
    stopTracking,
    retry,
  };
}
