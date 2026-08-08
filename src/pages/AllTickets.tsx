import React, { useState } from 'react';
import { useTickets } from '../context/TicketContext';
import { StatusBadge, ConfidenceBadge, ActionBadge } from '../components/common/Badges';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  Play, 
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AllTickets: React.FC = () => {
  const { tickets, setSelectedTicket, processTicket, processingTicketId } = useTickets();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [confidenceFilter, setConfidenceFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'id' | 'confidence' | 'status'>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filtering
  const filtered = tickets.filter(ticket => {
    if (search) {
      const q = search.toLowerCase();
      const matchId = ticket.ticket_id.toLowerCase().includes(q);
      const matchDesc = ticket.description.toLowerCase().includes(q);
      const matchOrder = ticket.order_id.toLowerCase().includes(q);
      if (!matchId && !matchDesc && !matchOrder) return false;
    }

    if (statusFilter !== 'all' && ticket.status !== statusFilter) return false;
    
    if (actionFilter !== 'all' && ticket.proposed_action !== actionFilter && ticket.action !== actionFilter) return false;

    if (confidenceFilter !== 'all') {
      const conf = ticket.confidence ?? 0;
      if (confidenceFilter === 'high' && conf < 0.85) return false;
      if (confidenceFilter === 'med' && (conf < 0.5 || conf >= 0.85)) return false;
      if (confidenceFilter === 'low' && conf >= 0.5) return false;
    }

    return true;
  });

  // Sorting
  const sorted = [...filtered].sort((a, b) => {
    let comp = 0;
    if (sortBy === 'id') {
      comp = a.ticket_id.localeCompare(b.ticket_id);
    } else if (sortBy === 'confidence') {
      comp = (a.confidence ?? 0) - (b.confidence ?? 0);
    } else if (sortBy === 'status') {
      comp = a.status.localeCompare(b.status);
    }
    return sortOrder === 'asc' ? comp : -comp;
  });

  // Pagination
  const totalPages = Math.ceil(sorted.length / itemsPerPage) || 1;
  const paginated = sorted.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleRowClick = (ticket: any) => {
    setSelectedTicket(ticket);
    navigate(`/tickets/${ticket.ticket_id}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">All Support Tickets</h1>
          <p className="text-xs text-slate-400">Search, filter, and inspect incoming operational tickets</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, issue or order..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel p-4 flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-400 mr-2">
          <SlidersHorizontal className="w-4 h-4 text-purple-400" />
          <span className="font-semibold">Filter & Sort:</span>
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="auto_resolved">Auto Resolved</option>
          <option value="needs_human">Needs Human Review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        {/* Confidence Filter */}
        <select
          value={confidenceFilter}
          onChange={(e) => setConfidenceFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
        >
          <option value="all">All Confidence Scores</option>
          <option value="high">High (&ge; 85%)</option>
          <option value="med">Medium (50% - 84%)</option>
          <option value="low">Low (&lt; 50%)</option>
        </select>

        {/* Action Filter */}
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
        >
          <option value="all">All Proposed Actions</option>
          <option value="refund">Refund</option>
          <option value="redelivery">Redelivery</option>
          <option value="coupon">Coupon</option>
          <option value="human_review">Human Review</option>
        </select>

        {/* Sort By */}
        <div className="flex items-center gap-1 ml-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 focus:outline-none focus:border-purple-500"
          >
            <option value="id">Sort by Ticket ID</option>
            <option value="confidence">Sort by AI Confidence</option>
            <option value="status">Sort by Status</option>
          </select>
          <button
            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Ticket ID</th>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Customer Issue</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Proposed Action</th>
                <th className="p-3.5">AI Confidence</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    No tickets found matching criteria.
                  </td>
                </tr>
              ) : (
                paginated.map((ticket) => {
                  const isProcessing = processingTicketId === ticket.ticket_id;
                  return (
                    <tr
                      key={ticket.ticket_id}
                      onClick={() => handleRowClick(ticket)}
                      className="hover:bg-slate-900/80 cursor-pointer transition"
                    >
                      <td className="p-3.5 font-mono font-bold text-slate-200">{ticket.ticket_id}</td>
                      <td className="p-3.5 font-mono text-slate-400">{ticket.order_id}</td>
                      <td className="p-3.5 font-medium text-slate-200 max-w-xs truncate">
                        "{ticket.description}"
                      </td>
                      <td className="p-3.5">
                        <StatusBadge status={ticket.status} size="sm" />
                      </td>
                      <td className="p-3.5">
                        {ticket.proposed_action ? (
                          <ActionBadge action={ticket.proposed_action} />
                        ) : (
                          <span className="text-slate-500 font-mono text-[11px]">—</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        {ticket.confidence !== undefined ? (
                          <ConfidenceBadge confidence={ticket.confidence} />
                        ) : (
                          <span className="text-slate-500 font-mono text-[11px]">—</span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          {ticket.status === 'new' && (
                            <button
                              onClick={() => processTicket(ticket.ticket_id)}
                              disabled={isProcessing}
                              className="px-2.5 py-1 rounded-md bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-medium flex items-center gap-1 transition"
                            >
                              {isProcessing ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                              <span>Process</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleRowClick(ticket)}
                            className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex items-center justify-between text-xs text-slate-400">
          <span>
            Showing <strong>{Math.min(filtered.length, (currentPage - 1) * itemsPerPage + 1)}</strong> to <strong>{Math.min(filtered.length, currentPage * itemsPerPage)}</strong> of <strong>{filtered.length}</strong> tickets
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-50 hover:bg-slate-800 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-slate-200">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-50 hover:bg-slate-800 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
