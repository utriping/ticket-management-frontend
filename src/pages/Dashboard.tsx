import React, { useState } from 'react';
import { useTickets } from '../context/TicketContext';
import { StatusBadge, ConfidenceBadge, ActionBadge } from '../components/common/Badges';
import { 
  Ticket as TicketIcon, 
  CheckCircle2, 
  UserCheck, 
  Sparkles, 
  Clock, 
  Play, 
  ArrowUpRight, 
  RefreshCw, 
  Filter, 
  Layers,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { tickets, stats, processTicket, processBatch, processingTicketId, setSelectedTicket, searchQuery } = useTickets();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState<'all' | 'new' | 'auto_resolved' | 'needs_human'>('all');
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);

  const totalCount = tickets.length;
  const autoCount = tickets.filter(t => t.status === 'auto_resolved').length;
  const humanCount = tickets.filter(t => t.status === 'needs_human').length;
  const newCount = tickets.filter(t => t.status === 'new').length;

  const confidences = tickets.map(t => t.confidence).filter((c): c is number => c !== undefined);
  const avgConfidence = confidences.length > 0 
    ? Math.round((confidences.reduce((a, b) => a + b, 0) / confidences.length) * 100)
    : 88;

  const filteredTickets = tickets.filter(ticket => {
    if (activeFilter !== 'all' && ticket.status !== activeFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        ticket.ticket_id.toLowerCase().includes(q) ||
        ticket.description.toLowerCase().includes(q) ||
        ticket.order_id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleBatchRun = async () => {
    setIsProcessingBatch(true);
    await processBatch(5);
    setIsProcessingBatch(false);
  };

  const handleSelectTicket = (ticket: any) => {
    setSelectedTicket(ticket);
    navigate(`/tickets/${ticket.ticket_id}`);
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1 */}
        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Tickets</span>
            <div className="p-2 rounded-lg bg-slate-800 text-slate-300">
              <TicketIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-100">{totalCount}</span>
            <span className="text-[11px] text-slate-400">incoming items</span>
          </div>
          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/60">
            {newCount} tickets awaiting resolution
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Auto Resolved</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">{autoCount}</span>
            <span className="text-xs font-semibold text-emerald-400/90">
              ({totalCount > 0 ? Math.round((autoCount / totalCount) * 100) : 0}%)
            </span>
          </div>
          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/60">
            Zero-human intervention rate
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Human Review</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-400">{humanCount}</span>
            <span className="text-xs font-semibold text-amber-400/90">
              ({totalCount > 0 ? Math.round((humanCount / totalCount) * 100) : 0}%)
            </span>
          </div>
          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/60">
            Queued for agent approval
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Avg AI Confidence</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-purple-300">{avgConfidence}%</span>
            <span className="text-[11px] text-emerald-400 font-medium">High Accuracy</span>
          </div>
          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/60">
            Gemini 3.6 + ChromaDB precision
          </div>
        </div>

        {/* KPI 5 */}
        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Avg Resolution Time</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-100">1.8s</span>
            <span className="text-[11px] text-slate-400">per ticket</span>
          </div>
          <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/60">
            Sub-2 second AI turn-around
          </div>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Columns: Ticket Queue */}
        <div className="lg:col-span-7 glass-panel p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                Live Ticket Queue
              </h2>
              <p className="text-[11px] text-slate-400">Operational queue of incoming customer issues</p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition ${activeFilter === 'all' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                All ({totalCount})
              </button>
              <button
                onClick={() => setActiveFilter('new')}
                className={`px-2.5 py-1 rounded-lg transition ${activeFilter === 'new' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                New ({newCount})
              </button>
              <button
                onClick={() => setActiveFilter('auto_resolved')}
                className={`px-2.5 py-1 rounded-lg transition ${activeFilter === 'auto_resolved' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Auto ({autoCount})
              </button>
              <button
                onClick={() => setActiveFilter('needs_human')}
                className={`px-2.5 py-1 rounded-lg transition ${activeFilter === 'needs_human' ? 'bg-purple-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Human ({humanCount})
              </button>
            </div>
          </div>

          {/* Ticket Queue List */}
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredTickets.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <TicketIcon className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">No tickets found matching current filter.</p>
              </div>
            ) : (
              filteredTickets.map((ticket) => {
                const isProcessing = processingTicketId === ticket.ticket_id;
                return (
                  <div
                    key={ticket.ticket_id}
                    onClick={() => handleSelectTicket(ticket)}
                    className="group bg-slate-900/90 border border-slate-800/90 rounded-xl p-3.5 hover:border-purple-500/40 hover:bg-slate-900 cursor-pointer transition flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-200">{ticket.ticket_id}</span>
                        <span className="font-mono text-[11px] text-slate-500">Order: {ticket.order_id}</span>
                        <StatusBadge status={ticket.status} size="sm" />
                      </div>

                      <p className="text-xs text-slate-300 font-medium truncate">
                        "{ticket.description}"
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-0.5">
                        {ticket.proposed_action && <ActionBadge action={ticket.proposed_action} />}
                        {ticket.confidence !== undefined && <ConfidenceBadge confidence={ticket.confidence} />}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {ticket.status === 'new' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            processTicket(ticket.ticket_id);
                          }}
                          disabled={isProcessing}
                          className="px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50"
                        >
                          {isProcessing ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )}
                          <span>Process</span>
                        </button>
                      )}
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 transition" />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 5 Columns: AI Activity & Batch Processing Control */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Batch Processor Card */}
          <div className="glass-panel p-5 space-y-4 border-purple-900/30">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-100">Live AI Batch Processor</h3>
                <p className="text-[11px] text-slate-400">Trigger LangGraph agent over unprocessed queue</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              Run Gemini 3.6 reasoning, ChromaDB vector precedent matching, and deterministic order validation on incoming tickets.
            </p>

            <div className="space-y-2">
              <button
                onClick={handleBatchRun}
                disabled={isProcessingBatch || newCount === 0}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-950/30 transition disabled:opacity-50"
              >
                {isProcessingBatch ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Processing Ticket Batch...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Process Next Batch ({newCount} New)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Decision Summary Breakdown */}
          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-xs font-bold text-slate-100 flex items-center justify-between">
              <span>Resolution Actions Breakdown</span>
              <span className="text-[10px] text-slate-500 font-mono">Dataset Distribution</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Refund (Missing/Damaged Items)</span>
                  <span className="font-mono text-purple-400 font-bold">54%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-purple-500 h-full w-[54%]" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Redelivery (Active Order Delays)</span>
                  <span className="font-mono text-indigo-400 font-bold">28%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-indigo-500 h-full w-[28%]" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Coupon / Store Credit</span>
                  <span className="font-mono text-cyan-400 font-bold">18%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-cyan-500 h-full w-[18%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
