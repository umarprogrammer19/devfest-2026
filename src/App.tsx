import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MainMenu } from './components/MainMenu';
import { CharacterSelection } from './components/CharacterSelection';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { PhaserGame } from './game/PhaserGame';
import type { MascotId } from './types';
import type { GameResult } from './utils/storage';
import './styles/globals.css';
import '@fontsource/orbitron/400.css';
import '@fontsource/orbitron/700.css';
import '@fontsource/orbitron/900.css';
import '@fontsource/chakra-petch/400.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/jetbrains-mono/400.css';

type GameState = 'menu' | 'selection' | 'playing' | 'leaderboard' | 'results';

function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [selectedMascot, setSelectedMascot] = useState<MascotId | null>(null);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  const handleStart = () => setGameState('selection');
  const handleViewLeaderboard = () => setGameState('leaderboard');
  const handleBackToMenu = () => {
    setGameState('menu');
    setSelectedMascot(null);
  };
  
  const handleSelect = (id: MascotId) => {
    setSelectedMascot(id);
    setGameState('playing');
  };

  const handleGameEnd = (result: GameResult) => {
    setGameResult(result);
    setGameState('results');
  };

  const handlePlayAgain = () => {
    if (gameResult?.mascot) {
      setSelectedMascot(gameResult.mascot);
      setGameState('playing');
    } else {
      setGameState('selection');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#04050c] text-white">
      <AnimatePresence mode="wait">
        {gameState === 'menu' && (
          <MainMenu key="menu" onStart={handleStart} onLeaderboard={handleViewLeaderboard} />
        )}
        
        {gameState === 'leaderboard' && (
          <LeaderboardScreen key="leaderboard" onBack={handleBackToMenu} />
        )}

        {gameState === 'selection' && (
          <CharacterSelection 
            key="selection" 
            onSelect={handleSelect} 
            onBack={handleBackToMenu} 
          />
        )}
        
        {gameState === 'playing' && selectedMascot && (
          <PhaserGame 
            key="game" 
            selectedMascot={selectedMascot} 
            onExit={() => setGameState('selection')}
            onGameEnd={handleGameEnd}
          />
        )}

        {gameState === 'results' && gameResult && (
          <ResultsScreen 
            key="results"
            result={gameResult}
            onPlayAgain={handlePlayAgain}
            onMainMenu={handleBackToMenu}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
