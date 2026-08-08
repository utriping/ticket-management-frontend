import React from 'react';
import { TicketStatus, ResolutionAction } from '../../types';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  RefreshCw, 
  XCircle, 
  CheckCheck,
  ShieldAlert,
  Sparkles,
  ArrowRightLeft,
  Ticket as TicketIcon,
  RotateCcw
} from 'lucide-react';

interface StatusBadgeProps {
  status: TicketStatus | string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs font-medium',
    lg: 'px-3 py-1.5 text-sm font-semibold'
  };

  switch (status) {
    case 'auto_resolved':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 ${sizeClasses[size]}`}>
          <CheckCircle2 className="w-3.5 h-3.5" />
          Auto Resolved
        </span>
      );
    case 'needs_human':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 ${sizeClasses[size]}`}>
          <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
          Needs Human Review
        </span>
      );
    case 'approved':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 ${sizeClasses[size]}`}>
          <CheckCheck className="w-3.5 h-3.5" />
          Approved
        </span>
      );
    case 'rejected':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 ${sizeClasses[size]}`}>
          <XCircle className="w-3.5 h-3.5" />
          Rejected
        </span>
      );
    case 'processing':
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 ${sizeClasses[size]}`}>
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          Processing AI...
        </span>
      );
    case 'new':
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 ${sizeClasses[size]}`}>
          <Clock className="w-3.5 h-3.5" />
          New
        </span>
      );
  }
};

interface ConfidenceBadgeProps {
  confidence?: number;
  showPercent?: boolean;
}

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence = 0, showPercent = true }) => {
  const percent = Math.round(confidence * 100);

  if (confidence >= 0.85) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
        <Sparkles className="w-3 h-3" />
        High ({showPercent ? `${percent}%` : ''})
      </span>
    );
  } else if (confidence >= 0.5) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
        Medium ({showPercent ? `${percent}%` : ''})
      </span>
    );
  } else {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
        <ShieldAlert className="w-3 h-3" />
        Low ({showPercent ? `${percent}%` : ''})
      </span>
    );
  }
};

interface ActionBadgeProps {
  action?: ResolutionAction | string;
}

export const ActionBadge: React.FC<ActionBadgeProps> = ({ action }) => {
  switch (action) {
    case 'refund':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
          <RotateCcw className="w-3.5 h-3.5" />
          Refund
        </span>
      );
    case 'redelivery':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
          <ArrowRightLeft className="w-3.5 h-3.5" />
          Redelivery
        </span>
      );
    case 'coupon':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
          <TicketIcon className="w-3.5 h-3.5" />
          Coupon
        </span>
      );
    case 'human_review':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
          <AlertTriangle className="w-3.5 h-3.5" />
          Human Review
        </span>
      );
    case 'reject':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20">
          <XCircle className="w-3.5 h-3.5" />
          Reject
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
          {action || 'Pending'}
        </span>
      );
  }
};

interface ExplainabilityBadgeProps {
  confidence?: number;
  actionAllowed?: boolean;
  precedents?: any[];
}

export const ExplainabilityBadge: React.FC<ExplainabilityBadgeProps> = ({ confidence = 0, actionAllowed = true, precedents = [] }) => {
  if (!actionAllowed) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40">
        <ShieldAlert className="w-3.5 h-3.5" />
        Rule Violation Blocked
      </span>
    );
  }

  // Count actions in precedents
  const actions = precedents.map(p => p.metadata?.action_taken || p.metadata?.action).filter(Boolean);
  const uniqueActions = new Set(actions);

  if (confidence >= 0.85 && uniqueActions.size <= 1) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
        <CheckCheck className="w-3.5 h-3.5" />
        Strong Precedent Consensus (100% Match)
      </span>
    );
  } else if (uniqueActions.size > 1) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40">
        <AlertTriangle className="w-3.5 h-3.5" />
        Conflicting Precedents
      </span>
    );
  } else if (confidence < 0.85) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40">
        <Sparkles className="w-3.5 h-3.5" />
        Moderate Agreement
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
      Evaluated
    </span>
  );
};
