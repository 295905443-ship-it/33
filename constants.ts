import { Theme } from './types';

export const GRID_SIZE = 20;
export const INITIAL_SPEED = 150;
export const MIN_SPEED = 50;
export const SPEED_INCREMENT = 2;

export const DEFAULT_THEME: Theme = {
  name: 'Classic Dark',
  backgroundColor: '#1f2937', // gray-800
  gridColor: '#374151',       // gray-700
  snakeColor: '#10b981',      // emerald-500
  snakeHeadColor: '#059669',  // emerald-600
  foodColor: '#ef4444',       // red-500
  textColor: '#f3f4f6',       // gray-100
  borderColor: '#4b5563',     // gray-600
};

export const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];

export const INITIAL_DIRECTION = 'UP'; // Will be cast to Direction enum