import { motion } from 'framer-motion';
import { getLeaderboard, clearLeaderboard } from '../utils/storage';
import { mascots } from '../data/mascots';

interface LeaderboardScreenProps {
  onBack: () => void;
}

export const LeaderboardScreen = ({ onBack }: LeaderboardScreenProps) => {
  const scores = getLeaderboard();

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen p-8 flex flex-col items-center justify-center relative"
    >
      <div className="absolute top-8 left-8">
        <button 
          onClick={onBack}
          className="font-mono text-slate-400 hover:text-white transition-colors flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-md backdrop-blur-sm border border-slate-800"
        >
          <span>&lt;</span> SYSTEM.RETURN
        </button>
      </div>

      <h2 className="font-display text-4xl tracking-widest text-cyan-400 uppercase mb-8 glitch-text">HALL OF FAME</h2>

      <div className="w-full max-w-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden shadow-[0_0_30px_rgba(0,240,255,0.1)]">
        {scores.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-mono tracking-widest">
            NO RECORDS FOUND
          </div>
        ) : (
          <div className="w-full">
            <div className="grid grid-cols-4 gap-4 p-4 border-b border-slate-800 font-mono text-xs text-slate-500 tracking-widest uppercase">
              <div>RANK // NAME</div>
              <div className="text-right">SCORE</div>
              <div className="text-center">FIGHTER</div>
              <div className="text-right">DATE</div>
            </div>
            {scores.map((entry, idx) => {
              const mascot = mascots.find(m => m.id === entry.mascot);
              return (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={idx} 
                  className={`grid grid-cols-4 gap-4 p-4 border-b border-slate-800/50 items-center font-mono ${idx === 0 ? 'text-yellow-400 bg-yellow-400/5' : 'text-slate-300'} hover:bg-white/5 transition-colors`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <span className="opacity-50 w-6">#{idx + 1}</span>
                    <span className="font-bold truncate">{entry.name}</span>
                  </div>
                  <div className="text-right text-cyan-400 font-bold">{entry.score.toLocaleString()}</div>
                  <div className="text-center truncate" style={{ color: mascot?.color }}>{mascot?.name || 'UNKNOWN'}</div>
                  <div className="text-right text-slate-500 text-xs truncate">{new Date(entry.date).toLocaleDateString()}</div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {scores.length > 0 && (
        <button 
          onClick={() => {
            if(confirm('Wipe all records? This cannot be undone.')) {
              clearLeaderboard();
              window.location.reload();
            }
          }}
          className="mt-8 font-mono text-xs text-red-500/50 hover:text-red-500 transition-colors uppercase tracking-widest"
        >
          [ PURGE DATABASE ]
        </button>
      )}
    </motion.div>
  );
};
