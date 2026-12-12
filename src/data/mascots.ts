import type { MascotData } from '../types';

export const mascots: MascotData[] = [
  {
    id: 'dino',
    name: 'NEON RAPTOR',
    subtitle: 'Cybernetic Predator',
    description: 'A heavily armored mechanical beast engineered for lightning-fast takedowns.',
    color: '#0ea5e9',
    colorClass: 'text-sky-500 border-sky-500',
    shadowClass: 'shadow-[0_0_15px_rgba(14,165,233,0.5)]',
    stats: { power: 8, speed: 9, defense: 4 },
    ability: 'Speed Rush - Increases speed by 80% leaving a neon phantom trail.',
  },
  {
    id: 'bot',
    name: 'TITAN-07',
    subtitle: 'Assault Automaton',
    description: 'Compact futuristic combat robot featuring dynamic magnetic plating.',
    color: '#84cc16',
    colorClass: 'text-lime-500 border-lime-500',
    shadowClass: 'shadow-[0_0_15px_rgba(132,204,22,0.5)]',
    stats: { power: 6, speed: 7, defense: 8 },
    ability: 'Energy Shield - Deploys a geometric barrier absorbing all damage.',
  },
  {
    id: 'flame',
    name: 'INFERNO',
    subtitle: 'Living Plasma',
    description: 'A volatile entity composed entirely of superheated digital embers.',
    color: '#f97316',
    colorClass: 'text-orange-500 border-orange-500',
    shadowClass: 'shadow-[0_0_15px_rgba(249,115,22,0.5)]',
    stats: { power: 9, speed: 6, defense: 5 },
    ability: 'Fire Burst - Triggers a massive thermal radial explosion.',
  },
  {
    id: 'star',
    name: 'COSMIX',
    subtitle: 'Celestial Being',
    description: 'A deeply mysterious entity orbiting a core of pure compressed starlight.',
    color: '#a855f7',
    colorClass: 'text-purple-500 border-purple-500',
    shadowClass: 'shadow-[0_0_15px_rgba(168,85,247,0.5)]',
    stats: { power: 7, speed: 8, defense: 7 },
    ability: 'Time Warp - Emits a dark energy pulse slowing all enemies to a crawl.',
  }
];

