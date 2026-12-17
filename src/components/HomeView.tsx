import React, { useState } from 'react';
import { RotateCcw } from './Icons';
import { MODULES } from '../data/modules';
import type { ModuleId, ProgressMap, Question } from '../types';

export type SessionCount = 10 | 20 | 50 | 'all' | 'infinite';

interface HomeViewProps {
  allQuestions: Question[];
  progress: ProgressMap;
  selectedModules: ModuleId[];
  onToggleModule: (id: ModuleId) => void;
  onSelectAll: () => void;
  count: SessionCount;
  onChangeCount: (c: SessionCount) => void;
  wrongCount: number;
  onStart: () => void;
  onStartMistakes: () => void;
  onReset: () => void;
}

const COUNTS: { value: SessionCount; label: string }[] = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 50, label: '50' },
  { value: 'all', label: 'Semua' },
  { value: 'infinite', label: '∞' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  allQuestions,
  progress,
  selectedModules,
  onToggleModule,
  onSelectAll,
  count,
  onChangeCount,
  wrongCount,
  onStart,
  onStartMistakes,
  onReset,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalAnswered = Object.keys(progress).length;
  const allSelected = selectedModules.length === MODULES.length;

  return (
    <div className="mx-auto flex min-h-screen max-w-[720px] flex-col justify-center px-5 py-10">
      {/* Header */}
      <header className="mb-7 flex items-center justify-between">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-[#1D2B23]">StrukDis</h1>
          <span className="font-mono text-xs text-[#5E6D63]">
            {allQuestions.length}+
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5E6D63] transition hover:bg-[#ECE8DC] hover:text-[#1D2B23]"
          >
            {allSelected ? 'Hapus Pilihan' : 'Pilih Semua'}
          </button>

          {totalAnswered > 0 && (
            <button
              type="button"
              onClick={() => {
                if (confirmReset) {
                  onReset();
                  setConfirmReset(false);
                } else {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 3000);
                }
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                confirmReset
                  ? 'bg-[#F9EAE7] text-[#B24637]'
                  : 'text-[#5E6D63] hover:bg-[#ECE8DC] hover:text-[#1D2B23]'
              }`}
              title="Reset progres"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset ? 'Yakin?' : 'Reset'}
            </button>
          )}
        </div>
      </header>

      {/* 6 Module Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {MODULES.map((mod) => {
          const modQs = allQuestions.filter((q) => q.module === mod.id);
          const mastered = modQs.filter((q) => progress[q.id]?.status === 'correct').length;
          const total = modQs.length;
          const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
          const active = selectedModules.includes(mod.id);

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onToggleModule(mod.id)}
              className={`group relative overflow-hidden rounded-xl border p-4 text-left transition ${
                active
                  ? 'border-[#2F5D46] bg-[#FCFBF7] shadow-[0_1px_2px_rgba(47,93,70,0.08)]'
                  : 'border-[#DFD9C8] bg-[#FCFBF7]/75 hover:border-[#B9C8BE] hover:bg-[#FCFBF7]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-xs font-semibold ${
                    active ? 'text-[#2F5D46]' : 'text-[#5E6D63]'
                  }`}
                >
                  {mod.code}
                </span>
                <span className="font-mono text-xs text-[#5E6D63]">
                  {mastered}/{total}
                </span>
              </div>

              <div className="mt-1.5 text-[15px] font-semibold text-[#1D2B23]">
                {mod.shortTitle}
              </div>

              {/* Progress bar */}
              <div className="mt-3.5 h-[3px] w-full overflow-hidden rounded-full bg-[#ECE8DC]">
                <div
                  className="h-full rounded-full bg-[#2F5D46] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-xl border border-[#DFD9C8] bg-[#FCFBF7] p-1">
          {COUNTS.map((item) => {
            const active = count === item.value;
            return (
              <button
                key={String(item.value)}
                type="button"
                onClick={() => onChangeCount(item.value)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  active
                    ? 'bg-[#2F5D46] text-[#FCFBF7]'
                    : 'text-[#5E6D63] hover:bg-[#ECE8DC] hover:text-[#1D2B23]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          {wrongCount > 0 && (
            <button
              type="button"
              onClick={onStartMistakes}
              className="rounded-xl border border-[#DFD9C8] bg-[#FCFBF7] px-4 py-2.5 text-sm font-semibold text-[#B24637] transition hover:border-[#B24637]/40 hover:bg-[#F9EAE7]"
            >
              Salah ({wrongCount})
            </button>
          )}

          <button
            type="button"
            onClick={onStart}
            disabled={selectedModules.length === 0}
            className="flex-1 rounded-xl bg-[#2F5D46] px-6 py-2.5 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#244A37] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            Mulai
          </button>
        </div>
      </div>
    </div>
  );
};
