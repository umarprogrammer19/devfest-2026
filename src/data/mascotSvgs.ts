export const mascotSvgs: Record<string, string> = {
  dino: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="armor" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="50%" stop-color="#0284c7"/>
          <stop offset="100%" stop-color="#0c4a6e"/>
        </linearGradient>
        <linearGradient id="dark-metal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <filter id="neon-glow"><feGaussianBlur stdDeviation="1.5" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <!-- Tail -->
      <path d="M 30 70 L 5 85 L 15 65 L 25 55 Z" fill="url(#armor)" stroke="#7dd3fc" stroke-width="1"/>
      <path d="M 20 75 L 10 90 L 15 80 Z" fill="url(#dark-metal)"/>
      <!-- Legs -->
      <path d="M 35 60 L 25 90 L 40 95 L 45 75 Z" fill="url(#dark-metal)" stroke="#0ea5e9"/>
      <path d="M 55 60 L 45 90 L 60 95 L 65 75 Z" fill="url(#dark-metal)" stroke="#0ea5e9"/>
      <path d="M 25 90 L 15 95 L 25 95 Z" fill="#7dd3fc" filter="url(#neon-glow)"/>
      <path d="M 45 90 L 35 95 L 45 95 Z" fill="#7dd3fc" filter="url(#neon-glow)"/>
      <!-- Body -->
      <path d="M 25 50 C 25 30, 65 30, 75 55 C 65 75, 45 75, 25 50 Z" fill="url(#armor)" stroke="#7dd3fc" stroke-width="1.5"/>
      <!-- Jaw/Head -->
      <path d="M 65 40 L 95 35 L 85 55 L 70 55 Z" fill="url(#armor)" stroke="#7dd3fc" stroke-width="1.5"/>
      <path d="M 70 55 L 90 65 L 75 65 Z" fill="url(#dark-metal)"/>
      <!-- Teeth -->
      <polygon points="75,55 80,60 85,55" fill="#ffffff"/>
      <polygon points="85,55 90,60 95,55" fill="#ffffff"/>
      <!-- Eye -->
      <circle cx="75" cy="42" r="3" fill="#a5f3fc" filter="url(#neon-glow)"/>
      <!-- Cyber Lines -->
      <path d="M 35 45 L 55 45 L 65 50" fill="none" stroke="#22d3ee" stroke-width="1.5" filter="url(#neon-glow)"/>
    </svg>
  `,
  bot: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="titan-armor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#84cc16"/>
          <stop offset="50%" stop-color="#4d7c0f"/>
          <stop offset="100%" stop-color="#14532d"/>
        </linearGradient>
        <linearGradient id="titan-dark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3f6212"/>
          <stop offset="100%" stop-color="#064e3b"/>
        </linearGradient>
        <filter id="titan-glow"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <!-- Floating Shoulders -->
      <rect x="5" y="40" width="18" height="35" rx="4" fill="url(#titan-dark)" stroke="#bef264" stroke-width="1"/>
      <rect x="77" y="40" width="18" height="35" rx="4" fill="url(#titan-dark)" stroke="#bef264" stroke-width="1"/>
      <!-- Arms -->
      <path d="M 14 75 L 14 90" stroke="#bef264" stroke-width="4" filter="url(#titan-glow)"/>
      <path d="M 86 75 L 86 90" stroke="#bef264" stroke-width="4" filter="url(#titan-glow)"/>
      <!-- Body -->
      <path d="M 25 45 C 25 10, 75 10, 75 45 L 70 85 C 70 95, 30 95, 30 85 Z" fill="url(#titan-armor)" stroke="#d9f99d" stroke-width="1.5"/>
      <!-- Core Reactor -->
      <circle cx="50" cy="65" r="12" fill="#14532d" stroke="#84cc16" stroke-width="2"/>
      <circle cx="50" cy="65" r="7" fill="#bef264" filter="url(#titan-glow)"/>
      <circle cx="50" cy="65" r="3" fill="#ffffff"/>
      <!-- Visor -->
      <rect x="30" y="25" width="40" height="14" rx="5" fill="#064e3b" stroke="#84cc16" stroke-width="1"/>
      <!-- LED Eyes -->
      <rect x="35" y="28" width="12" height="8" rx="2" fill="#d9f99d" filter="url(#titan-glow)"/>
      <rect x="53" y="28" width="12" height="8" rx="2" fill="#d9f99d" filter="url(#titan-glow)"/>
      <!-- Antennae -->
      <path d="M 35 20 L 25 5" stroke="#a3e635" stroke-width="3" stroke-linecap="round"/>
      <circle cx="25" cy="5" r="3" fill="#bef264" filter="url(#titan-glow)"/>
      <path d="M 65 20 L 75 5" stroke="#a3e635" stroke-width="3" stroke-linecap="round"/>
      <circle cx="75" cy="5" r="3" fill="#bef264" filter="url(#titan-glow)"/>
    </svg>
  `,
  flame: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="inf-outer" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#991b1b"/>
          <stop offset="50%" stop-color="#ea580c"/>
          <stop offset="100%" stop-color="#fcd34d"/>
        </linearGradient>
        <linearGradient id="inf-inner" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stop-color="#ea580c"/>
          <stop offset="70%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#ffffff"/>
        </linearGradient>
        <filter id="inf-glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <!-- Base Flame Body -->
      <path d="M 50 5 C 80 30, 95 60, 80 85 C 65 105, 35 105, 20 85 C 5 60, 20 30, 50 5 Z" fill="url(#inf-outer)" filter="url(#inf-glow)"/>
      <!-- Secondary Flame -->
      <path d="M 50 25 C 70 45, 80 65, 70 80 C 60 95, 40 95, 30 80 C 20 65, 30 45, 50 25 Z" fill="url(#inf-inner)"/>
      <!-- Core Energy -->
      <path d="M 50 50 C 60 60, 65 75, 55 85 C 45 95, 35 85, 45 75 C 40 70, 45 60, 50 50 Z" fill="#ffffff" filter="url(#inf-glow)"/>
      <!-- Eyes -->
      <path d="M 35 55 Q 40 50, 45 55 Q 40 60, 35 55 Z" fill="#ffffff" filter="url(#inf-glow)"/>
      <path d="M 65 55 Q 60 50, 55 55 Q 60 60, 65 55 Z" fill="#ffffff" filter="url(#inf-glow)"/>
      <!-- Floating Embers / Hands -->
      <circle cx="15" cy="55" r="8" fill="url(#inf-inner)" filter="url(#inf-glow)"/>
      <circle cx="15" cy="55" r="4" fill="#ffffff"/>
      <circle cx="85" cy="55" r="8" fill="url(#inf-inner)" filter="url(#inf-glow)"/>
      <circle cx="85" cy="55" r="4" fill="#ffffff"/>
      <!-- Extra particles -->
      <circle cx="25" cy="25" r="3" fill="#fcd34d" filter="url(#inf-glow)"/>
      <circle cx="75" cy="15" r="2" fill="#ea580c" filter="url(#inf-glow)"/>
    </svg>
  `,
  star: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs>
        <radialGradient id="cos-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#e879f9"/>
          <stop offset="40%" stop-color="#a855f7"/>
          <stop offset="100%" stop-color="#4c1d95"/>
        </radialGradient>
        <filter id="cos-glow"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <!-- Orbit Rings -->
      <ellipse cx="50" cy="50" rx="45" ry="12" fill="none" stroke="#38bdf8" stroke-width="1.5" transform="rotate(25 50 50)" filter="url(#cos-glow)"/>
      <ellipse cx="50" cy="50" rx="45" ry="12" fill="none" stroke="#c084fc" stroke-width="1.5" transform="rotate(-25 50 50)" filter="url(#cos-glow)"/>
      <!-- Starburst Back -->
      <path d="M 50 5 L 62 38 L 95 50 L 62 62 L 50 95 L 38 62 L 5 50 L 38 38 Z" fill="url(#cos-core)"/>
      <!-- Starburst Front -->
      <path d="M 50 20 L 58 42 L 80 50 L 58 58 L 50 80 L 42 58 L 20 50 L 42 42 Z" fill="#e879f9" filter="url(#cos-glow)"/>
      <!-- Inner Core -->
      <circle cx="50" cy="50" r="12" fill="#ffffff" filter="url(#cos-glow)"/>
      <!-- Celestial Eyes -->
      <circle cx="45" cy="48" r="3" fill="#0f172a"/>
      <circle cx="55" cy="48" r="3" fill="#0f172a"/>
      <!-- Floating Energy Nodes -->
      <circle cx="20" cy="20" r="2" fill="#38bdf8" filter="url(#cos-glow)"/>
      <circle cx="80" cy="80" r="3" fill="#c084fc" filter="url(#cos-glow)"/>
      <circle cx="85" cy="25" r="1.5" fill="#38bdf8" filter="url(#cos-glow)"/>
      <circle cx="15" cy="75" r="2.5" fill="#c084fc" filter="url(#cos-glow)"/>
    </svg>
  `
};
