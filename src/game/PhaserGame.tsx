import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import PreloaderScene from './scenes/PreloaderScene';
import MainScene from './scenes/MainScene';
import UIScene from './scenes/UIScene';
import type { MascotId } from '../types';
import type { GameResult } from '../utils/storage';

interface PhaserGameProps {
  selectedMascot: MascotId;
  onExit: () => void;
  onGameEnd: (result: GameResult) => void;
}

export const PhaserGame = ({ selectedMascot, onExit, onGameEnd }: PhaserGameProps) => {
  const gameRef = useRef<HTMLDivElement>(null);
  const gameInstanceRef = useRef<Phaser.Game | null>(null);
  const onGameEndRef = useRef(onGameEnd);

  useEffect(() => {
    onGameEndRef.current = onGameEnd;
  }, [onGameEnd]);

  useEffect(() => {
    if (!gameRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: gameRef.current,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#04050c',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: 0, x: 0 },
          debug: false
        }
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      },
      input: {
        activePointers: 3 // allow multi-touch
      }
    };

    const game = new Phaser.Game(config);
    gameInstanceRef.current = game;

    game.scene.add('PreloaderScene', PreloaderScene);
    game.scene.add('MainScene', MainScene);
    game.scene.add('UIScene', UIScene);

    game.events.on('ready', () => {
      game.scene.start('PreloaderScene', { mascot: selectedMascot });
    });

    game.events.on('game-end', (data: GameResult) => {
      onGameEndRef.current(data);
    });

    return () => {
      game.destroy(true);
      gameInstanceRef.current = null;
    };
  }, [selectedMascot]);

  return (
    <div className="relative w-full h-screen overflow-hidden touch-none select-none">
      <div ref={gameRef} className="absolute inset-0" />
      <button 
        onClick={onExit}
        className="absolute top-8 left-8 z-10 font-mono text-slate-400 hover:text-white transition-colors flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-md backdrop-blur-sm border border-slate-800"
      >
        <span>&lt;</span> ABORT.MATCH
      </button>
    </div>
  );
};
