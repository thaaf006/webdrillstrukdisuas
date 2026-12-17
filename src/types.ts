export type ModuleId = 'm09' | 'm10' | 'm11' | 'm12' | 'm13' | 'm14';
export type QuestionType = 'mcq' | 'tf' | 'input';
export type Difficulty = 1 | 2 | 3;

export interface ModuleMeta {
  id: ModuleId;
  code: string;
  shortTitle: string;
}

export interface DiagramNode {
  id: string;
  label?: string;
  x: number; // 0..100 coordinate space
  y: number; // 0..100 coordinate space
  highlight?: boolean;
}

export interface DiagramEdge {
  from: string;
  to: string;
  weight?: string | number;
  directed?: boolean;
  highlight?: boolean;
  curve?: number; // curvature offset for parallel edges
}

export type DiagramSpec =
  | {
      kind: 'graph' | 'tree' | 'hasse';
      width?: number;
      height?: number;
      nodes: DiagramNode[];
      edges: DiagramEdge[];
    }
  | {
      kind: 'array';
      values: (string | number)[];
      startIndex?: 0 | 1;
      highlightIndices?: number[];
    };

export interface Question {
  id: string;
  module: ModuleId;
  subtopic: string;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  diagram?: DiagramSpec;
  options?: string[];
  answer: string | number;
  acceptableAnswers?: string[];
  explanation: string;
  isDynamic?: boolean;
}

export interface QuestionProgress {
  status: 'correct' | 'wrong';
  attempts: number;
  lastAnsweredAt: number;
}

export type ProgressMap = Record<string, QuestionProgress>;

export type DrillMode = 'standard' | 'mistakes' | 'infinite';

export interface SessionResult {
  question: Question;
  userAnswer: string | number;
  isCorrect: boolean;
}
