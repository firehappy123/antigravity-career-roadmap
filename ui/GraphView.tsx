import React, { useMemo } from 'react';
import { Domain, KnowledgeEdge, KnowledgeNode, NodeStatus } from './types';

interface Props {
  domains: Domain[];
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  statusLabels: Record<NodeStatus, string>;
}

const STATUS_COLOR: Record<NodeStatus, string> = {
  not_started: '#64748b',
  learning: '#3b82f6',
  theory: '#f59e0b',
  engineering: '#10b981',
  interview_ready: '#a855f7',
};

export const GraphView: React.FC<Props> = ({
  domains,
  nodes,
  edges,
  selectedNodeId,
  onSelectNode,
  statusLabels,
}) => {
  const layout = useMemo(() => {
    const colWidth = 228;
    const colGap = 28;
    const cardW = 204;
    const cardH = 54;
    const rowGap = 14;
    const topPad = 42;
    const leftPad = 14;

    const positions = new Map<string, { x: number; y: number; w: number; h: number; domainColor: string }>();
    const domainHeaders: Array<{ id: string; name: string; color: string; x: number }> = [];
    let maxRows = 1;

    domains.forEach((d, colIdx) => {
      const x = leftPad + colIdx * (colWidth + colGap);
      domainHeaders.push({ id: d.id, name: d.shortName, color: d.color, x });
      const colNodes = nodes.filter((n) => n.domainId === d.id);
      if (colNodes.length > maxRows) maxRows = colNodes.length;
      colNodes.forEach((n, rowIdx) => {
        const y = topPad + rowIdx * (cardH + rowGap);
        positions.set(n.id, { x, y, w: cardW, h: cardH, domainColor: d.color });
      });
    });

    const width = leftPad * 2 + domains.length * colWidth + (domains.length - 1) * colGap;
    const height = topPad + maxRows * (cardH + rowGap) + 20;
    return { positions, domainHeaders, width, height };
  }, [domains, nodes]);

  const connectedSet = useMemo(() => {
    if (!selectedNodeId) return null;
    const set = new Set<string>([selectedNodeId]);
    for (const e of edges) {
      if (e.from === selectedNodeId) set.add(e.to);
      if (e.to === selectedNodeId) set.add(e.from);
    }
    return set;
  }, [selectedNodeId, edges]);

  return (
    <div className="svg-wrap">
      <svg
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        style={{ display: 'block', minWidth: layout.width }}
      >
        <defs>
          <marker id="arrow-prereq" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#60a5fa" />
          </marker>
          <marker id="arrow-dim" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="rgba(148,163,184,0.35)" />
          </marker>
        </defs>

        {/* Column Headers */}
        {layout.domainHeaders.map((h) => (
          <g key={h.id}>
            <rect x={h.x} y={8} width={204} height={24} rx={6} fill={h.color} fillOpacity={0.16} />
            <text
              x={h.x + 102}
              y={24}
              textAnchor="middle"
              fill={h.color}
              fontSize={12}
              fontWeight={700}
            >
              {h.name}
            </text>
          </g>
        ))}

        {/* Edges */}
        {edges.map((e, idx) => {
          const a = layout.positions.get(e.from);
          const b = layout.positions.get(e.to);
          if (!a || !b) return null;

          const isHighlighted =
            !selectedNodeId || e.from === selectedNodeId || e.to === selectedNodeId;
          const isPrereq = e.type === 'prerequisite';

          let x1: number, y1: number, x2: number, y2: number, pathD: string;
          if (Math.abs(a.x - b.x) < 10) {
            // Same column: curve smoothly along right edge
            x1 = a.x + a.w;
            y1 = a.y + a.h / 2;
            x2 = b.x + b.w;
            y2 = b.y + b.h / 2;
            const bend = 22;
            pathD = `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 + bend} ${y2}, ${x2} ${y2}`;
          } else {
            const leftToRight = a.x < b.x;
            x1 = leftToRight ? a.x + a.w : a.x;
            y1 = a.y + a.h / 2;
            x2 = leftToRight ? b.x : b.x + b.w;
            y2 = b.y + b.h / 2;
            const midX = (x1 + x2) / 2;
            pathD = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
          }

          return (
            <path
              key={`${e.from}-${e.to}-${idx}`}
              d={pathD}
              fill="none"
              stroke={
                isHighlighted
                  ? isPrereq
                    ? '#60a5fa'
                    : '#f59e0b'
                  : 'rgba(148,163,184,0.18)'
              }
              strokeWidth={isHighlighted && selectedNodeId ? 2 : 1.25}
              strokeDasharray={isPrereq ? undefined : '5 4'}
              opacity={isHighlighted ? (selectedNodeId ? 0.95 : 0.45) : 0.2}
              markerEnd={
                isPrereq
                  ? isHighlighted
                    ? 'url(#arrow-prereq)'
                    : 'url(#arrow-dim)'
                  : undefined
              }
            >
              <title>{`${isPrereq ? '前置依赖' : '跨科连通'}：${e.reason}`}</title>
            </path>
          );
        })}

        {/* Nodes */}
        {nodes.map((n) => {
          const pos = layout.positions.get(n.id);
          if (!pos) return null;
          const isSelected = n.id === selectedNodeId;
          const isDimmed = connectedSet ? !connectedSet.has(n.id) : false;
          const stColor = STATUS_COLOR[n.status] || '#64748b';
          const shortTitle = n.title.length > 16 ? `${n.title.slice(0, 15)}…` : n.title;

          return (
            <g
              key={n.id}
              onClick={() => onSelectNode(n.id)}
              style={{ cursor: 'pointer', opacity: isDimmed ? 0.28 : 1, transition: 'opacity 0.15s' }}
            >
              <rect
                x={pos.x}
                y={pos.y}
                width={pos.w}
                height={pos.h}
                rx={8}
                fill={isSelected ? 'rgba(59,130,246,0.18)' : 'var(--color-background-secondary, #171a23)'}
                stroke={isSelected ? '#3b82f6' : stColor}
                strokeWidth={isSelected ? 2.2 : 1.1}
              />
              {/* Status Dot */}
              <circle cx={pos.x + 12} cy={pos.y + 18} r={4} fill={stColor} />
              {/* Title */}
              <text
                x={pos.x + 22}
                y={pos.y + 22}
                fill="var(--color-text-primary, #e8ecf4)"
                fontSize={11.5}
                fontWeight={600}
              >
                {shortTitle}
              </text>
              {/* Status & Mastery */}
              <text
                x={pos.x + 12}
                y={pos.y + 39}
                fill="var(--color-text-secondary, #9aa4b8)"
                fontSize={10}
              >
                {statusLabels[n.status]} · {n.mastery}%
              </text>
              {/* Mini Mastery Bar */}
              <rect
                x={pos.x + 104}
                y={pos.y + 33}
                width={88}
                height={5}
                rx={3}
                fill="rgba(148,163,184,0.2)"
              />
              <rect
                x={pos.x + 104}
                y={pos.y + 33}
                width={Math.max(2, Math.round((88 * (n.mastery || 0)) / 100))}
                height={5}
                rx={3}
                fill={stColor}
              />
              <title>{`${n.title}（${statusLabels[n.status]} ${n.mastery}%）\n${n.summary}`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
