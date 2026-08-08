import React, { useState } from 'react';
import { useTickets } from '../context/TicketContext';
import { DecisionLogEntry } from '../types';
import { StatusBadge, ConfidenceBadge, ActionBadge } from '../components/common/Badges';
import { 
  FileText, 
  Search, 
  Eye, 
  Clock, 
  Code2, 
  XCircle,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export const DecisionLogs: React.FC = () => {
  const { decisionLogs, refreshData } = useTickets();
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState<DecisionLogEntry | null>(null);

  const filteredLogs = decisionLogs.filter(log => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (log.ticket_id && log.ticket_id.toLowerCase().includes(q)) ||
      (log.proposed_action && log.proposed_action.toLowerCase().includes(q)) ||
      (log.action && log.action.toLowerCase().includes(q)) ||
      (log.explanation && log.explanation.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            Decision Audit Trail Logs
          </h1>
          <p className="text-xs text-slate-400">Complete immutable record of all AI and human agent decisions</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit logs..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            onClick={() => refreshData()}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Ticket ID</th>
                <th className="p-3.5">Log Type</th>
                <th className="p-3.5">Proposed / Final Action</th>
                <th className="p-3.5">AI Confidence</th>
                <th className="p-3.5">Validation Result</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Raw Audit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500">
                    No decision audit logs recorded yet. Process tickets to write log entries to <code>logs/decisions.jsonl</code>.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, idx) => {
                  const isOverride = log.type === 'human_override';
                  const action = log.proposed_action || log.action || 'refund';
                  const dateStr = log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'Just now';

                  return (
                    <tr key={idx} className="hover:bg-slate-900/80 transition">
                      <td className="p-3.5 font-mono text-slate-400">{dateStr}</td>
                      <td className="p-3.5 font-mono font-bold text-slate-200">{log.ticket_id}</td>
                      <td className="p-3.5">
                        {isOverride ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Human Override
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            LangGraph AI
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <ActionBadge action={action} />
                      </td>
                      <td className="p-3.5">
                        {log.confidence !== undefined ? (
                          <ConfidenceBadge confidence={log.confidence} />
                        ) : (
                          <span className="font-mono text-slate-500 text-[10px]">N/A</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        {log.action_allowed !== false ? (
                          <span className="text-emerald-400 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> Allowed
                          </span>
                        ) : (
                          <span className="text-rose-400 font-medium flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> Rule Blocked
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <StatusBadge status={log.final_status || 'processed'} size="sm" />
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-purple-900/40 text-slate-300 hover:text-purple-300 border border-slate-700 transition"
                        >
                          <Code2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Audit Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Code2 className="w-4 h-4 text-purple-400" />
                Raw Decision Audit JSON Payload
              </h3>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-slate-200">
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto max-h-96">
              {JSON.stringify(selectedLog, null, 2)}
            </pre>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
              >
                Close Audit Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
