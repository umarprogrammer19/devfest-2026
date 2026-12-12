import { useState } from 'react';
import { motion } from 'framer-motion';
import type { GameResult } from "../utils/storage";
import { saveToLeaderboard } from '../utils/storage';
import { mascots } from '../data/mascots';
import { MascotIllustration } from './MascotIllustration';

interface ResultsScreenProps {
  result: GameResult;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const ResultsScreen = ({ result, onPlayAgain, onMainMenu }: ResultsScreenProps) => {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const mascot = mascots.find(m => m.id === result.mascot)!;
  const isVictory = result.status === 'victory';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saved) return;
    saveToLeaderboard({
      name: name.trim().toUpperCase().substring(0, 10),
      score: result.score,
      mascot: result.mascot,
      date: new Date().toISOString()
    });
    setSaved(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`min-h-screen p-8 flex flex-col items-center justify-center relative overflow-hidden ${
        isVictory ? 'bg-emerald-900/10' : 'bg-red-900/10'
      }`}
    >
      <div className={`absolute inset-0 bg-gradient-to-b ${isVictory ? 'from-emerald-500/10' : 'from-red-500/10'} to-transparent -z-10`} />

      <motion.h1 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className={`font-display text-5xl md:text-7xl font-black italic tracking-tighter text-transparent bg-clip-text mb-2 ${
          isVictory ? 'bg-gradient-to-r from-emerald-400 to-cyan-500' : 'bg-gradient-to-r from-red-500 to-orange-500'
        }`}
      >
        {isVictory ? 'MAYHEM CONQUERED' : (result.isMayhem ? 'MAYHEM CLAIMED YOU' : 'SYSTEM FAILURE')}
      </motion.h1>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col md:flex-row gap-8 items-center bg-slate-900/80 backdrop-blur-md border border-slate-800 p-8 rounded-xl mt-8 max-w-3xl w-full shadow-2xl"
      >
        <div className="flex-1 flex flex-col items-center border-b md:border-b-0 md:border-r border-slate-800 pb-8 md:pb-0 md:pr-8">
          <MascotIllustration id={mascot.id} className="w-32 h-32 mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
          <h2 className="font-display text-2xl" style={{ color: mascot.color }}>{mascot.name}</h2>
          <p className="font-mono text-sm text-slate-400">SURVIVED: {result.time.toFixed(1)}s</p>
        </div>

        <div className="flex-1 flex flex-col w-full">
          <div className="flex justify-between items-end mb-4">
            <span className="font-mono text-slate-400 tracking-widest text-sm">FINAL SCORE</span>
            <span className="font-display text-4xl text-cyan-400 font-bold">{result.score.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-end mb-8 pb-8 border-b border-slate-800">
            <span className="font-mono text-slate-400 tracking-widest text-sm">MAX COMBO</span>
            <span className="font-display text-2xl text-pink-500 font-bold">x{result.maxCombo}</span>
          </div>

          <AnimatePresence>
            {!saved ? (
              <motion.form 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onSubmit={handleSave} 
                className="flex gap-2"
              >
                <input 
                  type="text" 
                  maxLength={10}
                  placeholder="ENTER NAME"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-md px-4 py-3 font-mono text-white outline-none focus:border-cyan-400 transition-colors uppercase placeholder:text-slate-600"
                />
                <button 
                  type="submit"
                  disabled={!name.trim()}
                  className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-mono px-6 py-3 rounded-md transition-colors disabled:opacity-50"
                >
                  SAVE
                </button>
              </motion.form>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center font-mono text-emerald-400 tracking-widest py-3 border border-emerald-500/30 bg-emerald-500/10 rounded-md">
                RECORD SAVED TO DATABASE
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex gap-6 mt-12"
      >
        <button 
          onClick={onPlayAgain}
          className="px-8 py-4 bg-transparent border-2 border-cyan-400 text-cyan-400 font-display font-bold text-xl uppercase tracking-widest hover:bg-cyan-400 hover:text-slate-950 transition-colors"
        >
          PLAY AGAIN
        </button>
        <button 
          onClick={onMainMenu}
          className="px-8 py-4 bg-transparent border border-slate-700 text-slate-300 font-display font-bold text-xl uppercase tracking-widest hover:border-slate-400 hover:text-white transition-colors"
        >
          MAIN MENU
        </button>
      </motion.div>
    </motion.div>
  );
};

// Also inject AnimatePresence import which I forgot
import { AnimatePresence } from 'framer-motion';
