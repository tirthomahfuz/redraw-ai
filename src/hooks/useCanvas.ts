'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { ToolType, BrushSettings, CanvasState } from '@/types';

interface UseCanvasOptions {
  width?: number;
  height?: number;
}

export function useCanvas(canvasElRef: React.RefObject<HTMLCanvasElement | null>, options: UseCanvasOptions = {}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fabricRef = useRef<any>(null);
  const [tool, setTool] = useState<ToolType>('brush');
  const [brushSettings, setBrushSettings] = useState<BrushSettings>({
    color: '#ffffff',
    size: 4,
    opacity: 1,
  });
  const [zoom, setZoom] = useState(1);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Undo/redo stacks
  const undoStack = useRef<string[]>([]);
  const redoStack = useRef<string[]>([]);
  const isUndoing = useRef(false);

  const saveState = useCallback(() => {
    if (!fabricRef.current || isUndoing.current) return;
    const json = JSON.stringify(fabricRef.current.toJSON());
    undoStack.current.push(json);
    if (undoStack.current.length > 50) undoStack.current.shift();
    redoStack.current = [];
    setCanUndo(undoStack.current.length > 1);
    setCanRedo(false);
  }, []);

  // Initialize Fabric.js
  useEffect(() => {
    if (!canvasElRef.current || fabricRef.current) return;

    let mounted = true;

    (async () => {
      const fabric = await import('fabric');
      if (!mounted || !canvasElRef.current) return;

      const canvas = new fabric.Canvas(canvasElRef.current, {
        isDrawingMode: true,
        backgroundColor: '#1a1a25',
        width: options.width || 900,
        height: options.height || 600,
        selection: false,
      });

      // Configure brush
      const brush = new fabric.PencilBrush(canvas);
      brush.color = '#ffffff';
      brush.width = 4;
      canvas.freeDrawingBrush = brush;

      fabricRef.current = canvas;

      // Save initial state
      const initialJson = JSON.stringify(canvas.toJSON());
      undoStack.current = [initialJson];

      // Save state after each drawing
      canvas.on('path:created', () => {
        saveState();
      });

      canvas.on('object:modified', () => {
        saveState();
      });
    })();

    return () => {
      mounted = false;
      if (fabricRef.current) {
        fabricRef.current.dispose();
        fabricRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update brush settings
  useEffect(() => {
    if (!fabricRef.current) return;
    const canvas = fabricRef.current;
    const brush = canvas.freeDrawingBrush;
    if (!brush) return;

    if (tool === 'eraser') {
      brush.color = '#1a1a25'; // match canvas bg
      brush.width = brushSettings.size * 3;
    } else {
      brush.color = brushSettings.color;
      brush.width = brushSettings.size;
    }

    canvas.isDrawingMode = tool === 'brush' || tool === 'eraser';
  }, [tool, brushSettings]);

  const undo = useCallback(() => {
    if (!fabricRef.current || undoStack.current.length <= 1) return;
    isUndoing.current = true;

    const currentState = undoStack.current.pop()!;
    redoStack.current.push(currentState);

    const previousState = undoStack.current[undoStack.current.length - 1];
    fabricRef.current.loadFromJSON(previousState).then(() => {
      fabricRef.current?.renderAll();
      isUndoing.current = false;
      setCanUndo(undoStack.current.length > 1);
      setCanRedo(true);
    });
  }, []);

  const redo = useCallback(() => {
    if (!fabricRef.current || redoStack.current.length === 0) return;
    isUndoing.current = true;

    const nextState = redoStack.current.pop()!;
    undoStack.current.push(nextState);

    fabricRef.current.loadFromJSON(nextState).then(() => {
      fabricRef.current?.renderAll();
      isUndoing.current = false;
      setCanUndo(true);
      setCanRedo(redoStack.current.length > 0);
    });
  }, []);

  const clearCanvas = useCallback(() => {
    if (!fabricRef.current) return;
    fabricRef.current.clear();
    fabricRef.current.backgroundColor = '#1a1a25';
    fabricRef.current.renderAll();
    saveState();
  }, [saveState]);

  const exportPNG = useCallback((): string | null => {
    if (!fabricRef.current) return null;
    return fabricRef.current.toDataURL({ format: 'png', multiplier: 2 });
  }, []);

  const getThumbnail = useCallback((): string | null => {
    if (!fabricRef.current) return null;
    return fabricRef.current.toDataURL({ format: 'png', multiplier: 0.3 });
  }, []);

  const getCanvasJSON = useCallback((): string | null => {
    if (!fabricRef.current) return null;
    return JSON.stringify(fabricRef.current.toJSON());
  }, []);

  const loadCanvasJSON = useCallback((json: string) => {
    if (!fabricRef.current) return;
    fabricRef.current.loadFromJSON(json).then(() => {
      fabricRef.current?.renderAll();
      saveState();
    });
  }, [saveState]);

  const zoomIn = useCallback(() => {
    if (!fabricRef.current) return;
    const newZoom = Math.min(zoom * 1.2, 5);
    fabricRef.current.setZoom(newZoom);
    setZoom(newZoom);
  }, [zoom]);

  const zoomOut = useCallback(() => {
    if (!fabricRef.current) return;
    const newZoom = Math.max(zoom / 1.2, 0.2);
    fabricRef.current.setZoom(newZoom);
    setZoom(newZoom);
  }, [zoom]);

  const resetZoom = useCallback(() => {
    if (!fabricRef.current) return;
    fabricRef.current.setZoom(1);
    setZoom(1);
  }, []);

  return {
    canvas: fabricRef,
    tool,
    setTool,
    brushSettings,
    setBrushSettings,
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    undo,
    redo,
    canUndo,
    canRedo,
    clearCanvas,
    exportPNG,
    getThumbnail,
    getCanvasJSON,
    loadCanvasJSON,
    saveState,
  };
}
