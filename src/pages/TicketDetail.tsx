import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTickets } from '../context/TicketContext';
import { StatusBadge, ConfidenceBadge, ActionBadge, ExplainabilityBadge } from '../components/common/Badges';
import { ConfidenceMeter } from '../components/common/ConfidenceMeter';
import { PrecedentCard } from '../components/common/PrecedentCard';
import { OrderContextCard } from '../components/common/OrderContextCard';
import { DecisionAuditTimeline } from '../components/common/DecisionAuditTimeline';
import { ResolutionAction } from '../types';
import { 
  ArrowLeft, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Send, 
  Edit2, 
  Check, 
  RotateCcw, 
  ShieldAlert, 
  FileText,
  UserCheck,
  RefreshCw,
  XCircle
} from 'lucide-react';

export const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, selectedTicket, setSelectedTicket, processTicket, approveTicket, submitOverride, updateCustomerReply, processingTicketId } = useTickets();

  const [isEditingReply, setIsEditingReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [copied, setCopied] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideAction, setOverrideAction] = useState<ResolutionAction>('refund');
  const [overrideReason, setOverrideReason] = useState('');
  const [isSubmittingOverride, setIsSubmittingOverride] = useState(false);
  const [isActionExecuted, setIsActionExecuted] = useState(false);

  // Find ticket
  const ticket = selectedTicket || tickets.find(t => t.ticket_id === id);

  useEffect(() => {
    if (ticket) {
      setSelectedTicket(ticket);
      setReplyText(ticket.customer_reply || '');
    }
  }, [ticket, setSelectedTicket]);

  if (!ticket) {
    return (
      <div className="glass-panel p-12 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-100">Ticket Not Found</h2>
        <p className="text-xs text-slate-400">The requested ticket ID "{id}" could not be located.</p>
        <button
          onClick={() => navigate('/tickets')}
          className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
        >
          Return to All Tickets
        </button>
      </div>
    );
  }

  const isProcessing = processingTicketId === ticket.ticket_id;
  const precedents = ticket.precedents || [];
  const confidence = ticket.confidence || 0;
  const isAutoResolved = ticket.status === 'auto_resolved';
  const isNeedsHuman = ticket.status === 'needs_human';
  const isApproved = ticket.status === 'approved';

  const handleCopyReply = () => {
    navigator.clipboard.writeText(replyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveReply = () => {
    updateCustomerReply(ticket.ticket_id, replyText);
    setIsEditingReply(false);
  };

  const handleExecuteResolution = () => {
    setIsActionExecuted(true);
    setTimeout(() => setIsActionExecuted(false), 3000);
  };

  const handleApprove = async () => {
    await approveTicket(ticket.ticket_id);
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideReason.trim()) return;

    setIsSubmittingOverride(true);
    await submitOverride(ticket.ticket_id, overrideAction, overrideReason);
    setIsSubmittingOverride(false);
    setShowOverrideModal(false);
  };

  // Compute explainability summary
  const precedentActions = precedents.map(p => p.metadata?.action_taken || p.metadata?.action).filter(Boolean);
  const actionCounts: Record<string, number> = {};
  precedentActions.forEach(a => { actionCounts[a] = (actionCounts[a] || 0) + 1; });
  const mostCommonAction = Object.keys(actionCounts).sort((a, b) => actionCounts[b] - actionCounts[a])[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Navigation Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to list
        </button>

        <div className="flex items-center gap-3">
          <StatusBadge status={ticket.status} size="lg" />
          {ticket.status === 'new' && (
            <button
              onClick={() => processTicket(ticket.ticket_id)}
              disabled={isProcessing}
              className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-2 transition disabled:opacity-50"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>Run AI LangGraph</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Customer Issue, AI Decision & Precedents */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1: Customer Issue */}
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono font-bold text-sm text-purple-300">
                  {ticket.ticket_id}
                </span>
                <span className="font-mono text-xs text-slate-400">Order #{ticket.order_id}</span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">10-Min Delivery Ticket</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Customer Complaint</span>
              <p className="text-sm font-semibold text-slate-100 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 leading-relaxed">
                "{ticket.description}"
              </p>
            </div>
          </div>

          {/* Section 2: AI Decision & Explanation */}
          <div className="glass-panel p-5 space-y-4 border-purple-900/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-100">AI Decision & Recommendation</h3>
                  <p className="text-[11px] text-slate-400">Gemini 3.6 Flash + LangGraph Output</p>
                </div>
              </div>
              <ExplainabilityBadge 
                confidence={confidence} 
                actionAllowed={ticket.action_allowed}
                precedents={precedents}
              />
            </div>

            {/* Proposed Action & Confidence Meter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-slate-500">Proposed Action</span>
                <div className="pt-1">
                  <ActionBadge action={ticket.proposed_action || 'Pending'} />
                </div>
              </div>
              <ConfidenceMeter confidence={confidence} />
            </div>

            {/* LLM Explanation Text */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-500">AI Reasoning & Policy Explanation</span>
              <p className="text-xs text-slate-300 bg-purple-950/20 p-3.5 rounded-xl border border-purple-900/30 leading-relaxed font-normal">
                {ticket.explanation || "AI analysis pending. Run processing pipeline to generate decision explanation."}
              </p>
            </div>
          </div>

          {/* Section 3: PRECEDENT TICKETS (VISUAL EVIDENCE - MOST IMPORTANT) */}
          <div className="glass-panel p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-purple-400" />
                  Precedent Ticket Evidence (ChromaDB Vector Retrieval)
                </h3>
                <p className="text-[11px] text-slate-400">Top-3 historical resolved tickets retrieved by semantic embedding search</p>
              </div>
              <span className="text-[11px] font-mono text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-md border border-purple-500/20">
                ChromaDB Cosine Match
              </span>
            </div>

            {/* "WHY DID THE AI CHOOSE THIS ACTION?" CALLOUT BANNER */}
            <div className="bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-slate-900 border border-purple-800/50 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Why did the AI choose "{ticket.proposed_action || 'this action'}"?
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {precedents.length > 0 ? (
                  <>
                    Retrieved <strong>{precedents.length} similar historical cases</strong> from ChromaDB vector index. 
                    {mostCommonAction ? (
                      <span> Historical precedents resolved <strong>{actionCounts[mostCommonAction]} of {precedents.length} cases</strong> using <strong>"{mostCommonAction}"</strong>.</span>
                    ) : ''}
                  </>
                ) : (
                  "Vector search will pull the 3 closest historical support cases to justify the recommendation."
                )}
              </p>
            </div>

            {/* Precedents List */}
            <div className="space-y-3">
              {precedents.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No precedents retrieved yet. Run ticket processing to fetch historical vector matches.
                </div>
              ) : (
                precedents.map((prec, idx) => (
                  <PrecedentCard key={idx} precedent={prec} index={idx} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Order Context, Action Controls, Response Editor & Audit */}
        <div className="lg:col-span-5 space-y-6">
          {/* Section 4: Order Context */}
          <OrderContextCard 
            order={ticket.order_context}
            actionAllowed={ticket.action_allowed}
            validationReason={ticket.validation_reason}
            proposedAction={ticket.proposed_action}
          />

          {/* Section 5: Action Controls (Execute / Approve / Override) */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-100 flex items-center justify-between border-b border-slate-800 pb-2">
              <span>Operational Resolution Actions</span>
              <span className="text-[10px] text-slate-500 font-mono">Control Lane</span>
            </h3>

            {isActionExecuted && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Simulated Resolution Action successfully executed!</span>
              </div>
            )}

            {/* If Auto Resolved or Allowed */}
            {isAutoResolved ? (
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs">
                  <span className="font-semibold block mb-0.5">Auto-Resolved Automatically</span>
                  Confidence is high (&ge;85%) and business rules passed.
                </div>
                <button
                  onClick={handleExecuteResolution}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Re-Execute Resolution Action
                </button>
              </div>
            ) : isNeedsHuman ? (
              /* If Human Review Required */
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs space-y-1">
                  <span className="font-semibold block flex items-center gap-1.5 text-amber-200">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Human Agent Intervention Required
                  </span>
                  <p className="text-[11px] text-amber-300/90">
                    {ticket.validation_reason || "Confidence below threshold or precedent conflict detected."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleApprove}
                    className="py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve AI Action
                  </button>

                  <button
                    onClick={() => setShowOverrideModal(true)}
                    className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Override Action
                  </button>
                </div>
              </div>
            ) : isApproved ? (
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>Human Agent Approved & Executed</span>
              </div>
            ) : (
              <div className="text-xs text-slate-400 text-center py-2">
                Run AI analysis to enable action controls.
              </div>
            )}
          </div>

          {/* Section 6: Customer Response Editor */}
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-bold text-slate-100">Drafted Customer Response</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditingReply(!isEditingReply)}
                  className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-medium transition"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  {isEditingReply ? 'Cancel' : 'Edit'}
                </button>
              </div>
            </div>

            {isEditingReply ? (
              <div className="space-y-2">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
                <button
                  onClick={handleSaveReply}
                  className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-500 transition"
                >
                  Save Changes
                </button>
              </div>
            ) : (
              <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
                {replyText || "Response reply pending generation."}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleCopyReply}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Reply'}</span>
              </button>

              <button
                onClick={() => alert("Response successfully dispatched to customer!")}
                className="flex-1 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Response</span>
              </button>
            </div>
          </div>

          {/* Section 7: Decision Audit Trail */}
          <div className="glass-panel p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-100 border-b border-slate-800 pb-2">
              Decision Audit Log & History
            </h3>
            <DecisionAuditTimeline ticket={ticket} />
          </div>
        </div>
      </div>

      {/* Human Override Modal */}
      {showOverrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-amber-400" />
                Human Agent Action Override
              </h3>
              <button onClick={() => setShowOverrideModal(false)} className="text-slate-400 hover:text-slate-200">
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleOverrideSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Select Override Resolution Action</label>
                <select
                  value={overrideAction}
                  onChange={(e) => setOverrideAction(e.target.value as ResolutionAction)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="refund">Refund (Issue Immediate Refund)</option>
                  <option value="redelivery">Redelivery (Trigger Item Redelivery)</option>
                  <option value="coupon">Coupon (Issue ₹50 Store Credit)</option>
                  <option value="reject">Reject Ticket (Deny Resolution)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Mandatory Override Rationale / Reason</label>
                <textarea
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="Explain why you are overriding the AI recommendation..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOverrideModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingOverride || !overrideReason.trim()}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white flex items-center gap-2 transition disabled:opacity-50"
                >
                  {isSubmittingOverride ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />}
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
