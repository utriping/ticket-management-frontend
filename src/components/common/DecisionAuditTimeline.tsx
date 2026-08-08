import React from 'react';
import { Ticket } from '../../types';
import { CheckCircle2, Search, Cpu, ShieldCheck, UserCheck, MessageSquare, AlertCircle } from 'lucide-react';

interface DecisionAuditTimelineProps {
  ticket: Ticket;
}

export const DecisionAuditTimeline: React.FC<DecisionAuditTimelineProps> = ({ ticket }) => {
  const steps = [
    {
      title: "1. Order Context Loaded",
      status: ticket.order_context ? "completed" : "pending",
      desc: ticket.order_context ? `Loaded facts for Order #${ticket.order_id} (${ticket.order_context.delivery_status || 'Delivered'}, ₹${ticket.order_context.value_inr || ticket.order_context.value || 0})` : "Pending order lookup",
      icon: Search
    },
    {
      title: "2. Vector Precedents Retrieved",
      status: (ticket.precedents && ticket.precedents.length > 0) ? "completed" : "pending",
      desc: (ticket.precedents && ticket.precedents.length > 0) ? `ChromaDB retrieved top ${ticket.precedents.length} similar historical cases` : "Pending ChromaDB search",
      icon: Search
    },
    {
      title: "3. Gemini Reasoning & Recommendation",
      status: ticket.proposed_action ? "completed" : "pending",
      desc: ticket.proposed_action ? `Proposed Action: "${ticket.proposed_action}" (${Math.round((ticket.confidence || 0) * 100)}% confidence)` : "Pending Gemini LLM decision",
      icon: Cpu
    },
    {
      title: "4. Business Rule Validation",
      status: ticket.action_allowed !== undefined ? (ticket.action_allowed ? "completed" : "warning") : "pending",
      desc: ticket.validation_reason || (ticket.action_allowed ? "Action complies with order status constraints" : "Pending rule engine validation"),
      icon: ShieldCheck
    },
    {
      title: "5. Routing & Resolution",
      status: ticket.status === 'auto_resolved' ? "completed" : (ticket.status === 'needs_human' ? "warning" : "pending"),
      desc: ticket.status === 'auto_resolved' 
        ? "Auto-resolved automatically via deterministic policy" 
        : (ticket.status === 'needs_human' ? "Queued for Human Agent Review" : `Status: ${ticket.status}`),
      icon: ticket.status === 'needs_human' ? AlertCircle : UserCheck
    },
    {
      title: "6. Customer Response Drafted",
      status: ticket.customer_reply ? "completed" : "pending",
      desc: ticket.customer_reply ? "Generated customer response reply ready for dispatch" : "Pending response generation",
      icon: MessageSquare
    }
  ];

  return (
    <div className="space-y-4">
      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
        LangGraph Execution Pipeline Trail
      </h4>
      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isDone = step.status === 'completed';
          const isWarn = step.status === 'warning';

          return (
            <div key={idx} className="relative flex items-start gap-3 text-xs">
              <span className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] ${
                isDone 
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                  : (isWarn ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' : 'bg-slate-900 text-slate-600 border-slate-800')
              }`}>
                {isDone ? <CheckCircle2 className="w-3 h-3" /> : (isWarn ? '!' : idx + 1)}
              </span>

              <div>
                <h5 className={`font-semibold ${isDone ? 'text-slate-200' : (isWarn ? 'text-amber-300' : 'text-slate-500')}`}>
                  {step.title}
                </h5>
                <p className="text-[11px] text-slate-400 mt-0.5">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
