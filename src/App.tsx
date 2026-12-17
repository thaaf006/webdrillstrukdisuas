import React, { useMemo, useState } from 'react';
import { DrillView } from './components/DrillView';
import { HomeView, type SessionCount } from './components/HomeView';
import { SummaryView } from './components/SummaryView';
import { ALL_QUESTIONS } from './data/questions';
import { generateDynamicQuestion } from './data/generators';
import { MODULES } from './data/modules';
import { buildSmartDeck, prepareQuestionForSession, useDrillStore } from './hooks/useDrillStore';
import type { ModuleId, Question, SessionResult } from './types';

type Screen = 'home' | 'drill' | 'summary';

export const App: React.FC = () => {
  const { progress, recordAnswer, resetProgress, getWrongIds } = useDrillStore();
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedModules, setSelectedModules] = useState<ModuleId[]>(MODULES.map((m) => m.id));
  const [count, setCount] = useState<SessionCount>(20);
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [isInfinite, setIsInfinite] = useState(false);
  const [lastResults, setLastResults] = useState<SessionResult[]>([]);

  const wrongPool = useMemo(() => getWrongIds(ALL_QUESTIONS), [getWrongIds]);

  const toggleModule = (id: ModuleId) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setSelectedModules((prev) =>
      prev.length === MODULES.length ? [] : MODULES.map((m) => m.id)
    );
  };

  const startStandard = () => {
    if (selectedModules.length === 0) return;
    const pool = ALL_QUESTIONS.filter((q) => selectedModules.includes(q.module));
    if (count === 'infinite') {
      const initial = buildSmartDeck(pool, progress, 10);
      const dyn = generateDynamicQuestion(selectedModules);
      setSessionQuestions([...initial, prepareQuestionForSession(dyn)]);
      setIsInfinite(true);
    } else {
      setSessionQuestions(buildSmartDeck(pool, progress, count));
      setIsInfinite(false);
    }
    setLastResults([]);
    setScreen('drill');
  };

  const startMistakes = () => {
    if (wrongPool.length === 0) return;
    setSessionQuestions(buildSmartDeck(wrongPool, progress, 'all'));
    setIsInfinite(false);
    setLastResults([]);
    setScreen('drill');
  };

  const retryWrong = (qs: Question[]) => {
    setSessionQuestions(qs.map(prepareQuestionForSession));
    setIsInfinite(false);
    setLastResults([]);
    setScreen('drill');
  };

  const requestMoreInfinite = () => {
    const useDynamic = Math.random() < 0.45;
    if (useDynamic) {
      return prepareQuestionForSession(generateDynamicQuestion(selectedModules));
    }
    const pool = ALL_QUESTIONS.filter((q) => selectedModules.includes(q.module));
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return prepareQuestionForSession(pick);
  };

  if (screen === 'drill') {
    return (
      <DrillView
        questions={sessionQuestions}
        isInfinite={isInfinite}
        onRequestMore={requestMoreInfinite}
        onRecord={recordAnswer}
        onFinish={(res) => {
          setLastResults(res);
          setScreen('summary');
        }}
        onExit={() => setScreen('home')}
      />
    );
  }

  if (screen === 'summary') {
    return (
      <SummaryView
        results={lastResults}
        onRetryWrong={retryWrong}
        onHome={() => setScreen('home')}
      />
    );
  }

  return (
    <HomeView
      allQuestions={ALL_QUESTIONS}
      progress={progress}
      selectedModules={selectedModules}
      onToggleModule={toggleModule}
      onSelectAll={toggleAll}
      count={count}
      onChangeCount={setCount}
      wrongCount={wrongPool.length}
      onStart={startStandard}
      onStartMistakes={startMistakes}
      onReset={resetProgress}
    />
  );
};
