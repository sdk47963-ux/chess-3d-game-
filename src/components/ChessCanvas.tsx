import React, { useEffect, useRef } from 'react';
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

  useEffect(() => {
    if (!mountRef.current) return;

    const manager = new ChessSceneManager(mountRef.current, (sq) => {
      onSquareClick(sq);
    });

    sceneManagerRef.current = manager;
    onSceneReady(manager);

    return () => {
      manager.dispose();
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
    />
  );
};
