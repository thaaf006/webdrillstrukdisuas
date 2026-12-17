import React, { useId } from 'react';
import type { DiagramSpec } from '../types';

interface DiagramProps {
  spec: DiagramSpec;
}

export const Diagram: React.FC<DiagramProps> = ({ spec }) => {
  const markerId = useId().replace(/:/g, '');

  if (spec.kind === 'array') {
    const startIdx = spec.startIndex ?? 0;
    const highlightSet = new Set(spec.highlightIndices ?? []);

    return (
      <div className="my-4 overflow-x-auto py-1">
        <div className="inline-flex min-w-full justify-center gap-1.5">
          {spec.values.map((val, i) => {
            const idx = startIdx + i;
            const isHL = highlightSet.has(idx);
            return (
              <div key={i} className="flex flex-col items-center">
                <span className="mb-1 font-mono text-[11px] text-[#5E6D63]">{idx}</span>
                <div
                  className={`flex h-10 min-w-10 items-center justify-center rounded-lg border px-2 font-mono text-sm font-semibold ${
                    isHL
                      ? 'border-[#2F5D46] bg-[#E6F0EA] text-[#1D2B23]'
                      : 'border-[#DFD9C8] bg-[#FCFBF7] text-[#1D2B23]'
                  }`}
                >
                  {val}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const W = spec.width ?? 360;
  const H = spec.height ?? 190;
  const padX = 28;
  const padY = 24;
  const nodeR = 14;

  const nodeMap = new Map(
    spec.nodes.map((n) => [
      n.id,
      {
        ...n,
        cx: padX + (n.x / 100) * (W - padX * 2),
        cy: padY + (n.y / 100) * (H - padY * 2),
      },
    ])
  );

  return (
    <div className="my-4 flex justify-center">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-[400px] rounded-xl border border-[#E6E1D3] bg-[#F8F5EE]"
        role="img"
        aria-label="Diagram"
      >
        <defs>
          <marker
            id={`arrow-${markerId}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#5E6D63" />
          </marker>
          <marker
            id={`arrow-hl-${markerId}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F5D46" />
          </marker>
        </defs>

        {/* Edges */}
        {spec.edges.map((edge, idx) => {
          const a = nodeMap.get(edge.from);
          const b = nodeMap.get(edge.to);
          if (!a || !b) return null;

          const stroke = edge.highlight ? '#2F5D46' : '#8A988E';
          const strokeWidth = edge.highlight ? 2.4 : 1.6;
          const markerEnd = edge.directed
            ? `url(#${edge.highlight ? `arrow-hl-${markerId}` : `arrow-${markerId}`})`
            : undefined;

          // Self-loop
          if (edge.from === edge.to) {
            const lx = a.cx;
            const ly = a.cy - nodeR;
            return (
              <g key={idx}>
                <path
                  d={`M ${lx - 6} ${ly} C ${lx - 24} ${ly - 30}, ${lx + 24} ${ly - 30}, ${lx + 6} ${ly}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  markerEnd={markerEnd}
                />
                {edge.weight !== undefined && (
                  <text
                    x={lx}
                    y={ly - 24}
                    textAnchor="middle"
                    className="fill-[#1D2B23] font-mono text-[11px] font-semibold"
                  >
                    {edge.weight}
                  </text>
                )}
              </g>
            );
          }

          const dx = b.cx - a.cx;
          const dy = b.cy - a.cy;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;

          const x1 = a.cx + ux * nodeR;
          const y1 = a.cy + uy * nodeR;
          const x2 = b.cx - ux * (edge.directed ? nodeR + 3 : nodeR);
          const y2 = b.cy - uy * (edge.directed ? nodeR + 3 : nodeR);

          const curve = edge.curve ?? 0;
          const midX = (x1 + x2) / 2 - uy * curve;
          const midY = (y1 + y2) / 2 + ux * curve;

          const labelX = (x1 + 2 * midX + x2) / 4;
          const labelY = (y1 + 2 * midY + y2) / 4;

          return (
            <g key={idx}>
              {curve === 0 ? (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  markerEnd={markerEnd}
                />
              ) : (
                <path
                  d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  markerEnd={markerEnd}
                />
              )}
              {edge.weight !== undefined && (
                <g>
                  <rect
                    x={labelX - 10}
                    y={labelY - 8}
                    width={20}
                    height={16}
                    rx={4}
                    fill="#F8F5EE"
                  />
                  <text
                    x={labelX}
                    y={labelY + 4}
                    textAnchor="middle"
                    className="fill-[#2F5D46] font-mono text-[11px] font-semibold"
                  >
                    {edge.weight}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {Array.from(nodeMap.values()).map((n) => (
          <g key={n.id}>
            <circle
              cx={n.cx}
              cy={n.cy}
              r={nodeR}
              fill={n.highlight ? '#2F5D46' : '#FCFBF7'}
              stroke={n.highlight ? '#2F5D46' : '#2F5D46'}
              strokeWidth={n.highlight ? 2 : 1.6}
            />
            <text
              x={n.cx}
              y={n.cy + 4}
              textAnchor="middle"
              className={`font-mono text-[12px] font-semibold ${
                n.highlight ? 'fill-[#FCFBF7]' : 'fill-[#1D2B23]'
              }`}
            >
              {n.label ?? n.id}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
