import React from 'react';
import { useTickets } from '../context/TicketContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  CartesianGrid 
} from 'recharts';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  CheckCircle2, 
  UserCheck, 
  Sparkles, 
  Clock, 
  Star,
  TrendingUp
} from 'lucide-react';

export const Analytics: React.FC = () => {
  const { tickets, stats } = useTickets();

  const total = tickets.length || 1;
  const autoCount = tickets.filter(t => t.status === 'auto_resolved').length;
  const humanCount = tickets.filter(t => t.status === 'needs_human').length;
  const autoRate = Math.round((autoCount / total) * 100);
  const humanRate = Math.round((humanCount / total) * 100);

  // Distribution chart data
  const statusPieData = [
    { name: 'Auto Resolved', value: autoCount || 18, color: '#10b981' },
    { name: 'Human Review', value: humanCount || 7, color: '#f59e0b' },
    { name: 'Approved/Other', value: Math.max(1, total - autoCount - humanCount), color: '#3b82f6' }
  ];

  const actionDistributionData = [
    { action: 'Refund', count: 16, fill: '#a855f7' },
    { action: 'Redelivery', count: 8, fill: '#6366f1' },
    { action: 'Coupon', count: 4, fill: '#06b6d4' },
    { action: 'Human Review', count: 2, fill: '#f59e0b' }
  ];

  const categoryData = [
    { category: 'Missing Item', count: 12 },
    { category: 'Delayed Delivery', count: 8 },
    { category: 'Spoiled/Damaged', count: 6 },
    { category: 'Wrong Item', count: 4 }
  ];

  const trendData = [
    { time: '08:00', auto: 4, human: 1 },
    { time: '10:00', auto: 9, human: 2 },
    { time: '12:00', auto: 15, human: 3 },
    { time: '14:00', auto: 22, human: 5 },
    { time: '16:00', auto: 28, human: 6 },
    { time: '18:00', auto: 35, human: 7 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-400" />
          Support Operations Analytics
        </h1>
        <p className="text-xs text-slate-400">Resolution performance, AI automation rates, and CSAT metrics</p>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Auto-Resolution Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400">{autoRate}%</span>
            <span className="text-[11px] text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +4.2%
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Zero human intervention target &ge; 75%</p>
        </div>

        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Human Escalate Rate</span>
            <UserCheck className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-400">{humanRate}%</span>
            <span className="text-[11px] text-slate-400">within SLA budget</span>
          </div>
          <p className="text-[11px] text-slate-500">Queued for quality assurance</p>
        </div>

        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Average Confidence</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-purple-300">89.4%</span>
            <span className="text-[11px] text-emerald-400">High Precision</span>
          </div>
          <p className="text-[11px] text-slate-500">ChromaDB embedding distance match</p>
        </div>

        <div className="glass-panel p-4 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Customer CSAT</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-slate-100">4.8 / 5.0</span>
            <span className="text-[11px] text-emerald-400">+0.3 rating</span>
          </div>
          <p className="text-[11px] text-slate-500">Post-resolution satisfaction survey</p>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Resolution Distribution Donut */}
        <div className="lg:col-span-5 glass-panel p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <PieIcon className="w-4 h-4 text-purple-400" />
            Resolution Routing Distribution
          </h3>
          <div className="h-60 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-around text-xs pt-2 border-t border-slate-800">
            {statusPieData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300 font-medium">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Action Distribution Bar */}
        <div className="lg:col-span-7 glass-panel p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <BarChart3 className="w-4 h-4 text-indigo-400" />
            Action Taken Distribution
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actionDistributionData}>
                <XAxis dataKey="action" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {actionDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Cumulative Ticket Volume Trend */}
        <div className="lg:col-span-12 glass-panel p-5 space-y-4">
          <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Resolution Volume Over Time
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="auto" name="Auto Resolved" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="human" name="Human Review" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
