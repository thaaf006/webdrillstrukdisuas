import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

type Segment =
  | { kind: 'text'; value: string }
  | { kind: 'math'; value: string; display: boolean }
  | { kind: 'code'; value: string };

function tokenize(input: string): Segment[] {
  const segments: Segment[] = [];
  // Matches $$...$$, $...$, or `...`
  const regex = /(\$\$[^$]+\$\$|\$[^$\n]+\$|`[^`\n]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: 'text', value: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({ kind: 'math', value: token.slice(2, -2), display: true });
    } else if (token.startsWith('$') && token.endsWith('$')) {
      segments.push({ kind: 'math', value: token.slice(1, -1), display: false });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ kind: 'code', value: token.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ kind: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  const lines = text.split('\n');

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => {
        const segments = tokenize(line);
        return (
          <React.Fragment key={lineIdx}>
            {lineIdx > 0 && <br />}
            {segments.map((seg, i) => {
              if (seg.kind === 'text') {
                return <React.Fragment key={i}>{seg.value}</React.Fragment>;
              }
              if (seg.kind === 'code') {
                return (
                  <code
                    key={i}
                    className="rounded bg-[#ECE8DC] px-1.5 py-0.5 text-[0.88em] font-medium text-[#1D2B23]"
                  >
                    {seg.value}
                  </code>
                );
              }
              try {
                const html = katex.renderToString(seg.value, {
                  throwOnError: false,
                  displayMode: seg.display,
                });
                return (
                  <span
                    key={i}
                    className={seg.display ? 'my-2 block text-center' : 'inline'}
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                );
              } catch {
                return <span key={i}>{seg.value}</span>;
              }
            })}
          </React.Fragment>
        );
      })}
    </span>
  );
};
