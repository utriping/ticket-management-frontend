import React, { useState } from 'react';
import { useTickets } from '../context/TicketContext';
import { StatusBadge, ConfidenceBadge, ActionBadge, ExplainabilityBadge } from '../components/common/Badges';
import { ConfidenceMeter } from '../components/common/ConfidenceMeter';
import { PrecedentCard } from '../components/common/PrecedentCard';
import { ResolutionAction } from '../types';
import { 
  AlertTriangle, 
  CheckCircle2, 
  UserCheck, 
  ShieldAlert, 
  HelpCircle, 
  Sparkles, 
  ChevronRight,
  RefreshCw,
  XCircle,
  FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const HumanReviewQueue: React.FC = () => {
  const { tickets, approveTicket, submitOverride, setSelectedTicket } = useTickets();
  const navigate = useNavigate();

  const [overrideTicketId, setOverrideTicketId] = useState<string | null>(null);
  const [overrideAction, setOverrideAction] = useState<ResolutionAction>('refund');
  const [overrideReason, setOverrideReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tickets needing human intervention
  const humanQueue = tickets.filter(t => t.status === 'needs_human');

  const getWhyHumanReason = (ticket: any): string => {
    if (ticket.action_allowed === false) {
      return ticket.validation_reason || "Business Rule Violation: Proposed action is strictly blocked on order status.";
    }

    const conf = ticket.confidence ?? 0;
    const precedents = ticket.precedents || [];
    const actions = precedents.map((p: any) => p.metadata?.action_taken || p.metadata?.action).filter(Boolean);

    if (actions.length > 0) {
      const actionCounts: Record<string, number> = {};
      actions.forEach((a: string) => { actionCounts[a] = (actionCounts[a] || 0) + 1; });
      const unique = Object.keys(actionCounts);

      if (unique.length > 1) {
        const parts = unique.map(a => `${actionCounts[a]} of ${precedents.length} recommend ${a}`);
        return `Conflicting Precedents: ${parts.join(', while ')}.`;
      }
    }

    if (conf < 0.85) {
      return `Low AI Confidence (${Math.round(conf * 100)}%): Confidence fell below the 85% auto-resolution safety threshold.`;
    }

    if (ticket.proposed_action === 'human_review') {
      return "Explicit AI Escalate: Model requested explicit human agent review.";
    }

    return "Precedent ambiguity or order context constraint required human verification.";
  };

  const handleApprove = async (ticketId: string) => {
    await approveTicket(ticketId);
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideTicketId || !overrideReason.trim()) return;

    setIsSubmitting(true);
    await submitOverride(overrideTicketId, overrideAction, overrideReason);
    setIsSubmitting(false);
    setOverrideTicketId(null);
    setOverrideReason('');
  };

  const handleInspect = (ticket: any) => {
    setSelectedTicket(ticket);
    navigate(`/tickets/${ticket.ticket_id}`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              Needs Human Review Queue
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {humanQueue.length} Pending
              </span>
            </h1>
            <p className="text-xs text-slate-400">High-priority lane for escalated or ambiguous support tickets</p>
          </div>
        </div>
      </div>

      {humanQueue.length === 0 ? (
        <div className="glass-panel p-12 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto opacity-80" />
          <h3 className="text-base font-bold text-slate-200">Human Review Queue Clear!</h3>
          <p className="text-xs text-slate-400">All escalated tickets have been reviewed or auto-resolved by AI.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {humanQueue.map((ticket) => {
            const whyReason = getWhyHumanReason(ticket);
            const precedents = ticket.precedents || [];

            return (
              <div
                key={ticket.ticket_id}
                className="glass-panel p-6 space-y-5 border-amber-900/30 hover:border-amber-500/40 transition"
              >
                {/* Top Ticket Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-lg bg-slate-950 font-mono font-bold text-sm text-purple-300 border border-slate-800">
                      {ticket.ticket_id}
                    </span>
                    <span className="font-mono text-xs text-slate-400">Order: {ticket.order_id}</span>
                    <StatusBadge status={ticket.status} />
                  </div>

                  <div className="flex items-center gap-2">
                    {ticket.proposed_action && <ActionBadge action={ticket.proposed_action} />}
                    {ticket.confidence !== undefined && <ConfidenceBadge confidence={ticket.confidence} />}
                    <button
                      onClick={() => handleInspect(ticket)}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1 transition"
                    >
                      <span>Deep Inspection</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* WHY HUMAN REVIEW IS REQUIRED (PROMINENT CALLOUT BANNER) */}
                <div className="bg-amber-950/25 border border-amber-500/40 rounded-xl p-4 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400/90 font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    WHY HUMAN REVIEW IS REQUIRED:
                  </span>
                  <p className="text-xs font-semibold text-amber-200 leading-relaxed">
                    "{whyReason}"
                  </p>
                </div>

                {/* Customer Complaint */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-slate-500">Customer Complaint</span>
                  <p className="text-xs text-slate-200 bg-slate-950/70 p-3 rounded-lg border border-slate-800 font-medium">
                    "{ticket.description}"
                  </p>
                </div>

                {/* Precedents Summary */}
                {precedents.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-500">Retrieved Historical Precedents ({precedents.length})</span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {precedents.slice(0, 3).map((p, idx) => (
                        <div key={idx} className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-slate-300">{p.ticket_id || `H-${idx+1}`}</span>
                            <span className="text-[10px] font-mono text-emerald-400">{Math.round((p.similarity || 0) * 100)}% match</span>
                          </div>
                          <p className="text-slate-400 text-[11px] truncate">"{p.document || p.metadata?.description}"</p>
                          <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Action: <strong className="text-slate-300">{p.metadata?.action_taken || p.metadata?.action || 'refund'}</strong></span>
                            <span>CSAT: {p.metadata?.csat || 5}/5</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Decision Action Controls */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    onClick={() => handleApprove(ticket.ticket_id)}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-2 transition shadow-lg shadow-purple-950/30"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Suggested Action ({ticket.proposed_action || 'refund'})
                  </button>

                  <button
                    onClick={() => {
                      setOverrideTicketId(ticket.ticket_id);
                      setOverrideAction((ticket.proposed_action || 'refund') as ResolutionAction);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-2 transition"
                  >
                    <UserCheck className="w-4 h-4" />
                    Override Decision
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Override Modal */}
      {overrideTicketId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-amber-400" />
                Override Decision for #{overrideTicketId}
              </h3>
              <button onClick={() => setOverrideTicketId(null)} className="text-slate-400 hover:text-slate-200">
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleOverrideSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Select Override Action</label>
                <select
                  value={overrideAction}
                  onChange={(e) => setOverrideAction(e.target.value as ResolutionAction)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="refund">Refund (Issue Immediate Refund)</option>
                  <option value="redelivery">Redelivery (Trigger Redelivery)</option>
                  <option value="coupon">Coupon (Issue ₹50 Coupon)</option>
                  <option value="reject">Reject (Deny Resolution)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Reason for Override (Mandatory)</label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Provide justification for overriding the AI decision..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOverrideTicketId(null)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !overrideReason.trim()}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-2 transition disabled:opacity-50"
                >
                  {isSubmitting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
                  Submit Override
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
