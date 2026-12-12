import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { mascots } from '../data/mascots';
import { MascotIllustration } from './MascotIllustration';
import type { MascotId } from '../types';

interface CharacterSelectionProps {
  onSelect: (id: MascotId) => void;
  onBack: () => void;
}

export const CharacterSelection: React.FC<CharacterSelectionProps> = ({ onSelect, onBack }) => {
  const [hovered, setHovered] = useState<MascotId | null>(null);
  const [selected, setSelected] = useState<MascotId | null>(null);

  const activeMascot = mascots.find(m => m.id === (hovered || selected || mascots[0].id))!;

  const handleSelect = (id: MascotId) => {
    setSelected(id);
    // Slight delay before transitioning to game to show selection animation
    setTimeout(() => {
      onSelect(id);
    }, 1000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen p-8 flex flex-col"
    >
      <header className="flex justify-between items-center mb-12">
        <button 
          onClick={onBack}
          className="font-mono text-slate-400 hover:text-white transition-colors flex items-center gap-2"
        >
          <span>&lt;</span> SYSTEM.RETURN
        </button>
        <h2 className="font-display text-2xl tracking-widest text-cyan-400 uppercase">Select Fighter</h2>
        <div className="w-24"></div> {/* Spacer for centering */}
      </header>

      <div className="flex-1 flex flex-col lg:flex-row gap-12 items-center justify-center max-w-7xl mx-auto w-full">
        
        {/* Roster Grid */}
        <div className="grid grid-cols-2 gap-4 lg:w-1/2">
          {mascots.map((mascot, i) => (
            <motion.button
              key={mascot.id}
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              onMouseEnter={() => setHovered(mascot.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => handleSelect(mascot.id)}
              className={`relative p-6 border-2 transition-all duration-300 overflow-hidden group 
                ${selected === mascot.id ? mascot.colorClass + ' scale-105 z-10' : 'border-slate-800 hover:border-slate-500 bg-slate-900/50'}
              `}
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300" style={{ backgroundColor: mascot.color }}></div>
              <div className="h-32 flex items-center justify-center mb-4">
                 <MascotIllustration id={mascot.id} className="w-24 h-24" />
              </div>
              <h3 className="font-display font-bold text-xl tracking-wider text-center group-hover:text-white transition-colors">{mascot.name}</h3>
            </motion.button>
          ))}
        </div>

        {/* Character Details Panel */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={activeMascot.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className={`lg:w-1/2 p-8 border border-slate-800 bg-slate-900/30 backdrop-blur-sm relative overflow-hidden rounded-xl ${activeMascot.shadowClass}`}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <MascotIllustration id={activeMascot.id} className="w-64 h-64 translate-x-1/4 -translate-y-1/4" />
            </div>

            <h2 className="font-display text-4xl font-black mb-1" style={{ color: activeMascot.color }}>{activeMascot.name}</h2>
            <p className="font-mono text-sm text-slate-400 mb-6 tracking-widest uppercase">{activeMascot.subtitle}</p>
            
            <p className="font-sans text-slate-300 mb-8 leading-relaxed max-w-md">
              {activeMascot.description}
            </p>

            <div className="space-y-4 mb-8">
              <StatBar label="Power" value={activeMascot.stats.power} color={activeMascot.color} />
              <StatBar label="Speed" value={activeMascot.stats.speed} color={activeMascot.color} />
              <StatBar label="Defense" value={activeMascot.stats.defense} color={activeMascot.color} />
            </div>

            <div className="border-t border-slate-800 pt-6">
              <h4 className="font-mono text-xs text-slate-500 mb-2 tracking-widest">SPECIAL ABILITY</h4>
              <p className="font-sans text-white border-l-2 pl-4" style={{ borderColor: activeMascot.color }}>
                {activeMascot.ability}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

      </div>
    </motion.div>
  );
};

const StatBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="flex items-center gap-4">
    <span className="font-mono text-xs w-16 text-slate-400 uppercase">{label}</span>
    <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden flex">
      {[...Array(10)].map((_, i) => (
        <div 
          key={i} 
          className="h-full flex-1 border-r border-slate-900 last:border-0 transition-all duration-500"
          style={{ backgroundColor: i < value ? color : 'transparent' }}
        />
      ))}
    </div>
  </div>
);
