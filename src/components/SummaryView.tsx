import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from './Icons';
import { MODULE_BY_ID } from '../data/modules';
import type { SessionResult } from '../types';
import { MathText } from './MathText';

interface SummaryViewProps {
  results: SessionResult[];
  onRetryWrong: (wrongQuestions: SessionResult['question'][]) => void;
  onHome: () => void;
}

export const SummaryView: React.FC<SummaryViewProps> = ({
  results,
  onRetryWrong,
  onHome,
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const total = results.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const wrongItems = results.filter((r) => !r.isCorrect);

  return (
    <div className="mx-auto flex min-h-screen max-w-[680px] flex-col justify-center px-5 py-10">
      <div className="rounded-2xl border border-[#DFD9C8] bg-[#FCFBF7] p-6 sm:p-8">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="font-mono text-4xl font-bold tracking-tight text-[#1D2B23]">
              {correctCount} <span className="text-2xl text-[#5E6D63]">/ {total}</span>
            </div>
          </div>
          <div className="font-mono text-2xl font-semibold text-[#2F5D46]">{pct}%</div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#ECE8DC]">
          <div
            className="h-full rounded-full bg-[#2F5D46] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Wrong List */}
        {wrongItems.length > 0 && (
          <div className="mt-6 space-y-2">
            {wrongItems.map((item, idx) => {
              const isOpen = openIdx === idx;
              const mod = MODULE_BY_ID[item.question.module];
              const correctDisplay =
                item.question.type === 'input'
                  ? String(item.question.answer)
                  : item.question.options?.[Number(item.question.answer)] ?? '';

              return (
                <div
                  key={`${item.question.id}-${idx}`}
                  className="overflow-hidden rounded-xl border border-[#E6E1D3] bg-[#F8F5EE]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-[#1D2B23]"
                  >
                    <span className="truncate">
                      <span className="mr-2 font-mono text-xs text-[#B24637]">{mod.code}</span>
                      <MathText text={item.question.prompt} />
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#5E6D63]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#5E6D63]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#E6E1D3] bg-[#FCFBF7] px-4 py-3 text-sm text-[#1D2B23]">
                      <div className="mb-1.5 text-xs font-semibold text-[#2B6E49]">
                        Kunci: <MathText text={correctDisplay} />
                      </div>
                      <div className="leading-relaxed text-[#5E6D63]">
                        <MathText text={item.question.explanation} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div className="mt-7 flex items-center justify-end gap-2.5">
          {wrongItems.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryWrong(wrongItems.map((w) => w.question))}
              className="rounded-xl border border-[#DFD9C8] bg-[#FCFBF7] px-4 py-2.5 text-sm font-semibold text-[#B24637] transition hover:bg-[#F9EAE7]"
            >
              Ulangi Salah ({wrongItems.length})
            </button>
          )}
          <button
            type="button"
            onClick={onHome}
            className="rounded-xl bg-[#2F5D46] px-6 py-2.5 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#244A37]"
          >
            Beranda
          </button>
        </div>
      </div>
    </div>
  );
};
