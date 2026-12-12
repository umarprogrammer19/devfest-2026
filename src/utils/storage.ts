import type { MascotId } from '../types';

export interface GameResult {
  status: 'victory' | 'gameover';
  score: number;
  maxCombo: number;
  time: number;
  mascot: MascotId;
  isMayhem: boolean;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  mascot: MascotId;
  date: string;
}

const LEADERBOARD_KEY = 'mascot_mayhem_leaderboard';
const SOUND_KEY = 'mascot_mayhem_sound';

export const getLeaderboard = (): LeaderboardEntry[] => {
  try {
    const data = localStorage.getItem(LEADERBOARD_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveToLeaderboard = (entry: LeaderboardEntry) => {
  const current = getLeaderboard();
  current.push(entry);
  current.sort((a, b) => b.score - a.score);
  const top10 = current.slice(0, 10);
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top10));
};

export const clearLeaderboard = () => {
  localStorage.removeItem(LEADERBOARD_KEY);
};

export const getSoundEnabled = (): boolean => {
  const val = localStorage.getItem(SOUND_KEY);
  return val !== 'false';
};

export const setSoundEnabled = (enabled: boolean) => {
  localStorage.setItem(SOUND_KEY, enabled ? 'true' : 'false');
};
