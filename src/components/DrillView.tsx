import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from './Icons';
import { MODULE_BY_ID } from '../data/modules';
import { checkInputAnswer } from '../hooks/useDrillStore';
import type { Question, SessionResult } from '../types';
import { Diagram } from './Diagram';
import { MathText } from './MathText';

interface DrillViewProps {
  questions: Question[];
  isInfinite: boolean;
  onRequestMore?: () => Question;
  onRecord: (questionId: string, isCorrect: boolean, isDynamic?: boolean) => void;
  onFinish: (results: SessionResult[]) => void;
  onExit: () => void;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export const DrillView: React.FC<DrillViewProps> = ({
  questions,
  isInfinite,
  onRequestMore,
  onRecord,
  onFinish,
  onExit,
}) => {
  const [deck, setDeck] = useState<Question[]>(questions);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [results, setResults] = useState<SessionResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const current = deck[index];

  useEffect(() => {
    if (current?.type === 'input' && !submitted) {
      inputRef.current?.focus();
    }
  }, [current, submitted]);

  const submitOption = useCallback(
    (optIdx: number) => {
      if (!current || submitted) return;
      const correct = optIdx === current.answer;
      setSelectedOption(optIdx);
      setIsCorrect(correct);
      setSubmitted(true);
      onRecord(current.id, correct, current.isDynamic);
      setResults((prev) => [...prev, { question: current, userAnswer: optIdx, isCorrect: correct }]);
    },
    [current, submitted, onRecord]
  );

  const submitInput = useCallback(() => {
    if (!current || submitted || !inputValue.trim()) return;
    const correct = checkInputAnswer(current, inputValue);
    setIsCorrect(correct);
    setSubmitted(true);
    onRecord(current.id, correct, current.isDynamic);
    setResults((prev) => [
      ...prev,
      { question: current, userAnswer: inputValue.trim(), isCorrect: correct },
    ]);
  }, [current, submitted, inputValue, onRecord]);

  const handleNext = useCallback(() => {
    if (!submitted) return;
    if (isInfinite) {
      if (index + 1 >= deck.length && onRequestMore) {
        setDeck((prev) => [...prev, onRequestMore()]);
      }
      setIndex((i) => i + 1);
      setSelectedOption(null);
      setInputValue('');
      setSubmitted(false);
      setIsCorrect(false);
      return;
    }

    if (index + 1 >= deck.length) {
      onFinish(results);
      return;
    }

    setIndex((i) => i + 1);
    setSelectedOption(null);
    setInputValue('');
    setSubmitted(false);
    setIsCorrect(false);
  }, [submitted, isInfinite, index, deck.length, onRequestMore, onFinish, results]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!current) return;
      const activeTag = document.activeElement?.tagName.toLowerCase();

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isInfinite && results.length > 0) {
          onFinish(results);
        } else {
          onExit();
        }
        return;
      }

      if (e.key === 'Enter') {
        if (submitted) {
          e.preventDefault();
          handleNext();
        } else if (current.type === 'input') {
          e.preventDefault();
          submitInput();
        }
        return;
      }

      if (submitted || activeTag === 'input') return;

      if (current.type === 'mcq' || current.type === 'tf') {
        const optsCount = current.options?.length ?? 0;
        const num = Number(e.key);
        if (num >= 1 && num <= optsCount) {
          e.preventDefault();
          submitOption(num - 1);
          return;
        }
        const letterIdx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
        if (letterIdx >= 0 && letterIdx < optsCount) {
          e.preventDefault();
          submitOption(letterIdx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, submitted, handleNext, submitInput, submitOption, onExit, isInfinite, results, onFinish]);

  if (!current) return null;

  const modMeta = MODULE_BY_ID[current.module];
  const progressPct = isInfinite ? 100 : Math.round(((index + (submitted ? 1 : 0)) / deck.length) * 100);

  return (
    <div className="mx-auto flex min-h-screen max-w-[680px] flex-col px-5 py-6">
      {/* Top Bar */}
      <header className="mb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (isInfinite && results.length > 0) {
              onFinish(results);
            } else {
              onExit();
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-[#5E6D63] transition hover:bg-[#ECE8DC] hover:text-[#1D2B23]"
        >
          <ArrowLeft className="h-4 w-4" />
          {isInfinite && results.length > 0 ? 'Selesai' : ''}
        </button>

        <span className="truncate font-mono text-xs text-[#5E6D63]">
          {modMeta.code} · {current.subtopic}
        </span>

        <span className="font-mono text-xs font-semibold text-[#1D2B23]">
          {index + 1} / {isInfinite ? '∞' : deck.length}
        </span>
      </header>

      {/* Thin Progress Line */}
      <div className="mb-7 h-[3px] w-full overflow-hidden rounded-full bg-[#ECE8DC]">
        <div
          className="h-full rounded-full bg-[#2F5D46] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <main className="my-auto pb-10">
        <div className="rounded-2xl border border-[#DFD9C8] bg-[#FCFBF7] p-5 sm:p-7">
          <div className="text-[16.5px] leading-[1.65] font-medium text-[#1D2B23] sm:text-[17.5px]">
            <MathText text={current.prompt} />
          </div>

          {current.diagram && <Diagram spec={current.diagram} />}

          {/* MCQ / TF Options */}
          {(current.type === 'mcq' || current.type === 'tf') && current.options && (
            <div className={`mt-6 grid gap-2.5 ${current.type === 'tf' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {current.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isAnswer = idx === current.answer;

                let stateClass =
                  'border-[#DFD9C8] bg-[#FCFBF7] text-[#1D2B23] hover:border-[#2F5D46]/50 hover:bg-[#E6F0EA]/40';

                if (submitted) {
                  if (isAnswer) {
                    stateClass = 'border-[#2B6E49] bg-[#E6F3EC] text-[#1D2B23]';
                  } else if (isSelected && !isAnswer) {
                    stateClass = 'border-[#B24637] bg-[#F9EAE7] text-[#1D2B23]';
                  } else {
                    stateClass = 'border-[#E6E1D3] bg-[#FCFBF7]/60 text-[#5E6D63] opacity-70';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={submitted}
                    onClick={() => submitOption(idx)}
                    className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-snug transition ${stateClass}`}
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#ECE8DC] font-mono text-[11px] font-semibold text-[#5E6D63]">
                      {current.type === 'tf' ? idx + 1 : OPTION_KEYS[idx]}
                    </span>
                    <span className="flex-1">
                      <MathText text={opt} />
                    </span>
                    {submitted && isAnswer && (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2B6E49]" />
                    )}
                    {submitted && isSelected && !isAnswer && (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-[#B24637]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Short Input */}
          {current.type === 'input' && (
            <div className="mt-6 flex gap-2.5">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                disabled={submitted}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Jawaban..."
                className={`flex-1 rounded-xl border px-4 py-2.5 font-mono text-[15px] transition ${
                  submitted
                    ? isCorrect
                      ? 'border-[#2B6E49] bg-[#E6F3EC] text-[#1D2B23]'
                      : 'border-[#B24637] bg-[#F9EAE7] text-[#1D2B23]'
                    : 'border-[#DFD9C8] bg-[#F6F3EA]/60 text-[#1D2B23] focus:border-[#2F5D46] focus:bg-[#FCFBF7]'
                }`}
              />
              {!submitted && (
                <button
                  type="button"
                  onClick={submitInput}
                  disabled={!inputValue.trim()}
                  className="rounded-xl bg-[#2F5D46] px-5 py-2.5 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#244A37] disabled:opacity-40"
                >
                  Cek
                </button>
              )}
            </div>
          )}

          {/* Feedback & Explanation */}
          {submitted && (
            <div className="mt-5 border-t border-[#E6E1D3] pt-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 text-sm leading-relaxed text-[#1D2B23]">
                  {current.type === 'input' && !isCorrect && (
                    <div className="mb-1.5 font-mono text-xs font-semibold text-[#2B6E49]">
                      Kunci: {String(current.answer)}
                    </div>
                  )}
                  <MathText text={current.explanation} />
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F5D46] px-5 py-2 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#244A37]"
                >
                  {!isInfinite && index + 1 >= deck.length ? 'Hasil' : 'Lanjut'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
