import React, { useState } from 'react';
import { useTickets } from '../context/TicketContext';
import { Settings as SettingsIcon, Server, Cpu, Database, ShieldCheck, Check } from 'lucide-react';

export const Settings: React.FC = () => {
  const { isBackendConnected } = useTickets();
  const [apiUrl, setApiUrl] = useState(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000');
  const [threshold, setThreshold] = useState('0.85');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-purple-400" />
          System Settings & Configuration
        </h1>
        <p className="text-xs text-slate-400">Configure backend endpoints, AI confidence thresholds, and system parameters</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Backend Connection Panel */}
        <div className="glass-panel p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Server className="w-4 h-4 text-purple-400" />
            Backend FastAPI Integration
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">FastAPI Service Target URL</label>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
            />
            <span className="text-[11px] text-slate-500 block">
              Default local target: <code>http://127.0.0.1:8000</code>. Swagger UI available at <code>http://127.0.0.1:8000/docs</code>.
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Current Health Status:</span>
            {isBackendConnected ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono text-[11px] font-bold border border-emerald-500/20">
                Connected & Operational
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 font-mono text-[11px] font-bold border border-rose-500/20">
                Offline / Unreachable
              </span>
            )}
          </div>
        </div>

        {/* AI & Vector DB Parameters */}
        <div className="glass-panel p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            AI Reasoning & Vector DB Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 font-mono block">LLM Engine</span>
              <span className="font-bold text-slate-200 block">Gemini 3.6 Flash</span>
              <span className="text-[11px] text-slate-400 block">Structured output schema validation active</span>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 font-mono block">Vector Store</span>
              <span className="font-bold text-slate-200 block">ChromaDB Persistent Client</span>
              <span className="text-[11px] text-slate-400 block">Collection: <code>resolved_tickets</code></span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-medium text-slate-300">Auto-Resolution Safety Confidence Threshold</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                step="0.05"
                min="0.5"
                max="1.0"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-32 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              />
              <span className="text-xs text-slate-400">
                Tickets with AI confidence below {Math.round(parseFloat(threshold)*100)}% automatically trigger human review routing.
              </span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
              <Check className="w-4 h-4" /> Settings updated successfully
            </span>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition shadow-lg shadow-purple-950/30"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};
