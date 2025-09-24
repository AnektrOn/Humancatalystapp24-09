export interface LessonNode {
  id: number;
  type: 'lesson' | 'boss' | 'bonus' | 'checkpoint';
  title: string;
  completed: boolean;
  current: boolean;
  locked: boolean;
  stars: number;
  xp: number;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: number; // in minutes
  description: string;
  prerequisites?: string[];
}

export interface Section {
  id: number;
  title: string;
  color: string;
  bgColor: string;
  lessons: LessonNode[];
}

export interface Friend {
  name: string;
  level: number;
  section: string;
  avatar: string;
  streak: number;
}

export interface Challenge {
  id: number;
  title: string;
  participants: string[];
  reward: number;
  active: boolean;
}

export interface Breadcrumb {
  name: string;
  href: string;
}