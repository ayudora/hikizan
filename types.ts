export type GameStatus = 'title' | 'playing' | 'clear';

export type ProblemType = 'D' | 'M' | 'S'; // Difference, Minuend, Subtrahend

export interface Problem {
  minuend: number;
  subtrahend: number;
  difference: number;
  type: ProblemType;
  questionText: string;
  correctAnswer: number;
}

export interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
}
