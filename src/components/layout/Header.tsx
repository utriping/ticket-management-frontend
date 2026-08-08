import React, { useState } from 'react';
import { useTickets } from '../../context/TicketContext';
import { 
  Search, 
  Bell, 
  Wifi, 
  WifiOff, 
  Plus, 
  Sparkles, 
  ShieldCheck, 
  User,
  AlertCircle
} from 'lucide-react';
import { NewTicketModal } from '../common/NewTicketModal';

export const Header: React.FC = () => {
  const { isBackendConnected, searchQuery, setSearchQuery, tickets } = useTickets();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const needsHumanCount = tickets.filter(t => t.status === 'needs_human').length;

  return (
    <header className="h-16 bg-slate-900/90 border-b border-slate-800/80 sticky top-0 z-40 backdrop-blur-md px-6 flex items-center justify-between">
      {/* Left: Branding & Status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-700 via-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-950/40">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm text-slate-100 tracking-tight">Zepto Support AI</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
                v2.0 LangGraph
              </span>
            </div>
            <p className="text-[11px] text-slate-400">10-Min Delivery Support Operations</p>
          </div>
        </div>

        {/* Connection Status Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/60 border border-slate-800 text-xs">
          {isBackendConnected === true ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-emerald-400 font-medium text-[11px] flex items-center gap-1">
                <Wifi className="w-3 h-3" />
                FastAPI Connected (127.0.0.1:8000)
              </span>
            </>
          ) : isBackendConnected === false ? (
            <>
              <span className="h-2 w-2 rounded-full bg-rose-500"></span>
              <span className="text-rose-400 font-medium text-[11px] flex items-center gap-1">
                <WifiOff className="w-3 h-3" />
                Backend Offline (FastAPI target down)
              </span>
            </>
          ) : (
            <span className="text-slate-400 text-[11px]">Checking status...</span>
          )}
        </div>
      </div>

      {/* Center: Search input */}
      <div className="flex-1 max-w-md mx-6 hidden sm:block">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets by ID, customer complaint, or order ID..."
            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
          />
        </div>
      </div>

      {/* Right: Actions, Notifications, User */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-lg shadow-purple-950/30"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">New Ticket</span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition relative"
          >
            <Bell className="w-4 h-4" />
            {needsHumanCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-3 space-y-2 z-50 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-semibold text-slate-200">System Notifications</span>
                <span className="text-[10px] text-slate-500">{needsHumanCount} alerts</span>
              </div>
              {needsHumanCount > 0 ? (
                <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-medium text-amber-200">Attention Required</strong>
                    <p className="text-[11px] text-amber-300/80">
                      {needsHumanCount} ticket{needsHumanCount > 1 ? 's' : ''} currently queued in Human Review.
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400 text-center py-2">No pending critical alerts.</p>
              )}
            </div>
          )}
        </div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-semibold text-xs">
            <User className="w-4 h-4 text-purple-400" />
          </div>
          <div className="hidden lg:block text-left">
            <span className="block text-xs font-semibold text-slate-200 leading-tight">Lead Agent</span>
            <span className="block text-[10px] text-slate-500">Zepto Ops</span>
          </div>
        </div>
      </div>

      {/* Offline Warning Banner if backend disconnected */}
      {isBackendConnected === false && (
        <div className="fixed top-16 left-0 right-0 z-50 bg-rose-900/90 text-white text-xs px-4 py-2 border-b border-rose-700 flex items-center justify-between backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-rose-300 animate-pulse" />
            <span>
              <strong>Backend Unavailable:</strong> Unable to connect to FastAPI service at <code>http://127.0.0.1:8000</code>. Ensure backend is running using <code>uvicorn app.main:app --port 8000</code>.
            </span>
          </div>
        </div>
      )}

      <NewTicketModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </header>
  );
};
