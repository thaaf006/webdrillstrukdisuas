import { useCallback, useEffect, useState } from 'react';
import type { ModuleId, ProgressMap, Question } from '../types';

const STORAGE_KEY = 'strukdis_drill_v1';

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*->\s*/g, '->')
    .replace(/\s*-\s*/g, '-')
    .replace(/\s+/g, ' ');
}

export function checkInputAnswer(q: Question, userRaw: string): boolean {
  const normUser = normalizeAnswer(userRaw);
  if (!normUser) return false;
  const targets = [String(q.answer), ...(q.acceptableAnswers ?? [])];
  return targets.some((t) => normalizeAnswer(t) === normUser);
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function prepareQuestionForSession(q: Question): Question {
  if (q.type !== 'mcq' || !q.options || typeof q.answer !== 'number') {
    return q;
  }
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
  const shuffled = shuffleArray(indexed);
  const newAnswer = shuffled.findIndex((item) => item.isCorrect);
  return {
    ...q,
    options: shuffled.map((item) => item.text),
    answer: newAnswer,
  };
}

export function buildSmartDeck(
  pool: Question[],
  progress: ProgressMap,
  count: number | 'all'
): Question[] {
  const wrong: Question[] = [];
  const unseen: Question[] = [];
  const mastered: Question[] = [];

  for (const q of pool) {
    const p = progress[q.id];
    if (!p) {
      unseen.push(q);
    } else if (p.status === 'wrong') {
      wrong.push(q);
    } else {
      mastered.push(q);
    }
  }

  const ordered = [
    ...shuffleArray(wrong),
    ...shuffleArray(unseen),
    ...shuffleArray(mastered),
  ];

  const sliced = count === 'all' ? ordered : ordered.slice(0, count);
  return sliced.map(prepareQuestionForSession);
}

export function useDrillStore() {
  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ProgressMap) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const recordAnswer = useCallback((questionId: string, isCorrect: boolean, isDynamic?: boolean) => {
    if (isDynamic) return;
    setProgress((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          status: isCorrect ? 'correct' : 'wrong',
          attempts: (existing?.attempts ?? 0) + 1,
          lastAnsweredAt: Date.now(),
        },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const getModuleStats = useCallback(
    (moduleId: ModuleId, allQuestions: Question[]) => {
      const modQuestions = allQuestions.filter((q) => q.module === moduleId);
      let mastered = 0;
      for (const q of modQuestions) {
        if (progress[q.id]?.status === 'correct') mastered++;
      }
      return { mastered, total: modQuestions.length };
    },
    [progress]
  );

  const getWrongIds = useCallback(
    (allQuestions: Question[]) => {
      return allQuestions.filter((q) => progress[q.id]?.status === 'wrong');
    },
    [progress]
  );

  return {
    progress,
    recordAnswer,
    resetProgress,
    getModuleStats,
    getWrongIds,
  };
}
