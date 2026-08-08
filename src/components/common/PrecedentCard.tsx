import React from 'react';
import { Precedent } from '../../types';
import { ActionBadge } from './Badges';
import { Star, Clock, CheckCircle, Database } from 'lucide-react';

interface PrecedentCardProps {
  precedent: Precedent;
  index: number;
}

export const PrecedentCard: React.FC<PrecedentCardProps> = ({ precedent, index }) => {
  const meta = precedent.metadata || {};
  const similarityPct = Math.round((precedent.similarity || 0) * 100);
  const csat = meta.csat ?? 5;
  const timeToResolve = meta.time_to_resolve_min ?? '5m';
  const actionTaken = meta.action_taken || meta.action || 'refund';
  const originalTicket = precedent.document || meta.description || 'Historical ticket description';
  const resolutionNote = meta.resolution_note || 'Resolved according to standard policy.';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition-all duration-200 hover:border-purple-500/30 hover:bg-slate-900 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-md bg-purple-500/10 text-purple-400 font-mono text-xs font-bold border border-purple-500/20">
            #{index + 1}
          </span>
          <span className="font-mono text-xs text-slate-300 font-medium">
            {precedent.ticket_id || `H-${index + 1}`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {similarityPct}% match
          </span>
          <ActionBadge action={actionTaken} />
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 font-normal">
          <span className="text-slate-500 font-mono block text-[10px] uppercase mb-0.5">Original Issue</span>
          "{originalTicket}"
        </div>
        
        {resolutionNote && (
          <div className="text-slate-400 bg-purple-950/20 p-2.5 rounded-lg border border-purple-900/30">
            <span className="text-purple-400/80 font-mono block text-[10px] uppercase mb-0.5">Historical Resolution Note</span>
            {resolutionNote}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[11px] text-slate-400">
        <div className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
          <span>CSAT: <strong className="text-slate-200">{csat}/5</strong></span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Resolved in <strong className="text-slate-200">{timeToResolve}</strong></span>
        </div>
        <div className="flex items-center gap-1">
          <Database className="w-3.5 h-3.5 text-purple-400" />
          <span className="font-mono text-[10px] text-slate-500">ChromaDB</span>
        </div>
      </div>
    </div>
  );
};
