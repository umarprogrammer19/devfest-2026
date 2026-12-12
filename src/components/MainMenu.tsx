import { motion } from 'framer-motion';
import { AnimatedLogo } from './AnimatedLogo';

interface MainMenuProps {
  onLeaderboard: () => void;
  onStart: () => void;
}

export const MainMenu = ({ onStart, onLeaderboard }: MainMenuProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
      transition={{ duration: 0.5 }}
      className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden"
    >
      <AnimatedLogo />

      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="flex flex-col items-center gap-6"
      >
        <button 
          onClick={onStart}
          className="group relative px-12 py-4 bg-transparent border-2 border-cyan-400 text-cyan-400 font-display font-bold text-2xl uppercase tracking-widest overflow-hidden transition-all hover:text-[#04050c] hover:shadow-[0_0_20px_rgba(0,240,255,0.6)]"
        >
          <span className="relative z-10 group-hover:text-[#04050c] transition-colors duration-300">Insert Coin</span>
          <div className="absolute inset-0 bg-cyan-400 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300 ease-in-out z-0"></div>
        </button>

          <button onClick={onLeaderboard} className="mt-4 px-8 py-3 bg-transparent border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-colors font-mono tracking-widest text-sm rounded">LEADERBOARD</button>
        <p className="font-mono text-slate-500 text-sm tracking-widest mt-8 animate-pulse">
          PRESS START TO BEGIN
        </p>
      </motion.div>

      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent opacity-50"></div>
    </motion.div>
  );
};
