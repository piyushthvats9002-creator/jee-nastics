'use client';

import { ReactFlow, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export default function MindMapCanvas({ nodes = [], edges = [], height = '520px' }) {
  const styledNodes = nodes.map((n, idx) => ({
    ...n,
    style: n.style || {
      background: idx === 0 ? 'linear-gradient(135deg,#06B6D4,#8B5CF6)' : '#0D142B',
      color: '#F8FAFC',
      border: '1px solid rgba(6,182,212,0.45)',
      borderRadius: '12px',
      padding: '10px 14px',
      fontSize: '12px',
      fontWeight: idx === 0 ? 700 : 500,
    },
  }));

  return (
    <div style={{ height }} className="w-full rounded-2xl overflow-hidden border border-slate-300 dark:border-white/15 bg-navy-950">
      <ReactFlow nodes={styledNodes} edges={edges} fitView>
        <Background color="#1E293B" gap={20} />
        <Controls />
        <MiniMap nodeColor="#06B6D4" maskColor="rgba(4,7,18,0.75)" />
      </ReactFlow>
    </div>
  );
}
