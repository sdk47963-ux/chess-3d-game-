import React, { useEffect, useRef, useState } from 'react';
import { ChessSceneManager } from '../three/ChessScene';
import { BoardThemeId, CameraPreset } from '../chess/types';

interface ChessCanvasProps {
  onSceneReady: (sceneManager: ChessSceneManager) => void;
  onSquareClick: (square: string) => void;
  theme: BoardThemeId;
  cameraPreset: CameraPreset;
}

export const ChessCanvas: React.FC<ChessCanvasProps> = ({
  onSceneReady,
  onSquareClick,
  theme,
  cameraPreset,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneManagerRef = useRef<ChessSceneManager | null>(null);
  const onSquareClickRef = useRef(onSquareClick);
  const onSceneReadyRef = useRef(onSceneReady);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    onSquareClickRef.current = onSquareClick;
  }, [onSquareClick]);

  useEffect(() => {
    onSceneReadyRef.current = onSceneReady;
  }, [onSceneReady]);

  useEffect(() => {
    if (!mountRef.current) return;

    let manager: ChessSceneManager | null = null;
    try {
      manager = new ChessSceneManager(mountRef.current, (sq) => {
        onSquareClickRef.current(sq);
      });

      sceneManagerRef.current = manager;
      onSceneReadyRef.current(manager);
    } catch (err) {
      console.error('Failed to initialize 3D Chess scene:', err);
      setWebglError(
        err instanceof Error ? err.message : 'WebGL 3D context could not be initialized.'
      );
    }

    return () => {
      if (manager) {
        manager.dispose();
      }
      sceneManagerRef.current = null;
    };
  }, []);

  // Update theme when changed
  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setTheme(theme);
    }
  }, [theme]);

  // Update camera preset when changed
  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setCameraPreset(cameraPreset);
    }
  }, [cameraPreset]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full overflow-hidden touch-none"
    >
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-950 text-neutral-200 p-6 z-0">
          <div className="max-w-sm bg-neutral-900 border border-neutral-800 rounded-2xl p-5 text-center">
            <p className="text-sm font-semibold text-amber-400 mb-1">3D WebGL Unavailable</p>
            <p className="text-xs text-neutral-400">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
};
