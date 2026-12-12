import { motion } from 'framer-motion';

export const AnimatedLogo = () => {
  return (
    <motion.div 
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative flex flex-col items-center justify-center mb-12"
    >
      <motion.h1 
        className="font-display text-6xl md:text-8xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 glitch-text"
        animate={{ textShadow: ["2px 0 #00f0ff, -2px 0 #ff2a85", "-2px 0 #00f0ff, 2px 0 #ff2a85"] }}
        transition={{ repeat: Infinity, duration: 2, repeatType: "reverse" }}
      >
        MASCOT
      </motion.h1>
      <motion.h1 
        className="font-display text-6xl md:text-8xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600 -mt-4 glitch-text"
        animate={{ textShadow: ["-2px 0 #00f0ff, 2px 0 #ff2a85", "2px 0 #00f0ff, -2px 0 #ff2a85"] }}
        transition={{ repeat: Infinity, duration: 2.1, repeatType: "reverse" }}
      >
        MAYHEM
      </motion.h1>
      <div className="absolute inset-0 blur-3xl bg-cyan-500/10 -z-10 rounded-full scale-150"></div>
    </motion.div>
  );
};
