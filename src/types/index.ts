export type MascotId = 'dino' | 'bot' | 'flame' | 'star';

export interface MascotStats {
  power: number;
  speed: number;
  defense: number;
}

export interface MascotData {
  id: MascotId;
  name: string;
  subtitle: string;
  description: string;
  color: string;
  colorClass: string;
  shadowClass: string;
  stats: MascotStats;
  ability: string;
}
