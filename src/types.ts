export type LifeCategory = 'mind' | 'relationships' | 'growth' | 'finance';

export interface Habit {
  id: string;
  name: string;
  description: string;
  frequency: string;
  currentStreak: number;
  completedDays: boolean[]; // 7 elements representing Mon-Sun
  category: LifeCategory;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  progress: number; // 0 to 100
  icon: string;
  category: LifeCategory;
}

export interface Task {
  id: string;
  text: string;
  time: string;
  completed: boolean;
  category: LifeCategory;
}

export interface LifeBalance {
  mind: number;
  relationships: number;
  growth: number;
  finance: number;
}

export interface Rune {
  id: string;
  name: string;
  symbol: string; // The text symbol
  direction: '正' | '逆' | '半逆' | '空';
  color: string; // Hex or tailwind color class
  description: string;
  meaning: string;
}

export interface Quote {
  id: string;
  text: string;
  author: string;
  bookmarked: boolean;
}
