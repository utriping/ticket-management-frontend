import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTickets } from '../../context/TicketContext';
import { 
  LayoutDashboard, 
  Ticket, 
  UserCheck, 
  CheckCircle2, 
  BarChart3, 
  FileText, 
  Settings,
  Sparkles
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { tickets } = useTickets();

  const needsHumanCount = tickets.filter(t => t.status === 'needs_human').length;
  const autoResolvedCount = tickets.filter(t => t.status === 'auto_resolved').length;

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'All Tickets', path: '/tickets', icon: Ticket, badge: tickets.length },
    { 
      label: 'Needs Human Review', 
      path: '/human-review', 
      icon: UserCheck, 
      badge: needsHumanCount,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30 font-bold animate-pulse' 
    },
    { 
      label: 'Auto Resolved', 
      path: '/auto-resolved', 
      icon: CheckCircle2,
      badge: autoResolvedCount,
      badgeColor: 'bg-emerald-500/10 text-emerald-400' 
    },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Decision Logs', path: '/logs', icon: FileText },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900/60 border-r border-slate-800/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-6">
        {/* Navigation Section */}
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 px-3 block mb-2">
            Main Operations Menu
          </span>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition duration-150 ${
                    isActive
                      ? 'bg-purple-600/15 text-purple-300 border border-purple-500/30 shadow-md shadow-purple-950/20 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] border ${item.badgeColor || 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

      {/* Footer Info Box */}
      <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>Vector RAG Engine</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">
          ChromaDB embedding distance search active over historical resolved precedent dataset.
        </p>
      </div>
    </aside>
  );
};
