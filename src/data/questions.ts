import { M09_QUESTIONS } from './m09';
import { M10_QUESTIONS } from './m10';
import { M11_QUESTIONS } from './m11';
import { M12_QUESTIONS } from './m12';
import { M13_QUESTIONS } from './m13';
import { M14_QUESTIONS } from './m14';
import type { Question } from '../types';

export const ALL_QUESTIONS: Question[] = [
  ...M09_QUESTIONS,
  ...M10_QUESTIONS,
  ...M11_QUESTIONS,
  ...M12_QUESTIONS,
  ...M13_QUESTIONS,
  ...M14_QUESTIONS,
];
