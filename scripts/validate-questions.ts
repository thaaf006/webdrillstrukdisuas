import { ALL_QUESTIONS } from '../src/data/questions';
import { MODULES } from '../src/data/modules';

const seenIds = new Set<string>();
const errors: string[] = [];
const counts: Record<string, number> = {};

for (const m of MODULES) counts[m.id] = 0;

for (const q of ALL_QUESTIONS) {
  counts[q.module] = (counts[q.module] ?? 0) + 1;

  if (!q.id || seenIds.has(q.id)) {
    errors.push(`Duplicate or empty id: ${q.id}`);
  }
  seenIds.add(q.id);

  if (!q.prompt?.trim()) errors.push(`${q.id}: empty prompt`);
  if (!q.explanation?.trim()) errors.push(`${q.id}: empty explanation`);
  if (!q.subtopic?.trim()) errors.push(`${q.id}: empty subtopic`);

  if (q.type === 'mcq') {
    if (!q.options || q.options.length !== 4) {
      errors.push(`${q.id}: MCQ must have exactly 4 options`);
    } else {
      const uniqueOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
      if (uniqueOpts.size !== 4) {
        errors.push(`${q.id}: MCQ has duplicate options`);
      }
      if (typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3) {
        errors.push(`${q.id}: invalid MCQ answer index ${String(q.answer)}`);
      }
    }
  } else if (q.type === 'tf') {
    if (!q.options || q.options.length !== 2) {
      errors.push(`${q.id}: TF must have 2 options`);
    }
    if (typeof q.answer !== 'number' || (q.answer !== 0 && q.answer !== 1)) {
      errors.push(`${q.id}: invalid TF answer index ${String(q.answer)}`);
    }
  } else if (q.type === 'input') {
    if (typeof q.answer !== 'string' || !q.answer.trim()) {
      errors.push(`${q.id}: input question must have non-empty string answer`);
    }
  }
}

console.log('Question bank counts:', counts);
console.log('Total static questions:', ALL_QUESTIONS.length);

if (ALL_QUESTIONS.length < 320) {
  errors.push(`Total questions (${ALL_QUESTIONS.length}) is below PRD target of 320.`);
}

if (errors.length > 0) {
  console.error('Validation FAILED:');
  for (const e of errors) console.error(' -', e);
  throw new Error(`Validation failed with ${errors.length} error(s).`);
}

console.log('Validation PASSED: all questions valid.');
