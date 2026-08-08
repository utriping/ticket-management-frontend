import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Ticket, TicketStatus, DecisionLogEntry, SystemStats, ResolutionAction } from '../types';
import { 
  fetchTicketQueueApi, 
  processTicketApi, 
  fetchDecisionLogsApi, 
  fetchSystemStatsApi, 
  submitHumanOverrideApi,
  fetchOrdersApi
} from '../api/tickets';
import { checkBackendHealth } from '../api/client';

interface TicketContextType {
  tickets: Ticket[];
  selectedTicket: Ticket | null;
  setSelectedTicket: (ticket: Ticket | null) => void;
  decisionLogs: DecisionLogEntry[];
  stats: SystemStats;
  isBackendConnected: boolean | null;
  isLoading: boolean;
  processingTicketId: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Actions
  processTicket: (ticketId: string) => Promise<Ticket | null>;
  processBatch: (limit?: number) => Promise<void>;
  submitOverride: (ticketId: string, action: ResolutionAction, reason: string) => Promise<boolean>;
  approveTicket: (ticketId: string) => Promise<boolean>;
  createTicket: (description: string, orderId: string) => Promise<Ticket | null>;
  refreshData: () => Promise<void>;
  updateCustomerReply: (ticketId: string, newReply: string) => void;
}

const defaultStats: SystemStats = {
  total_processed: 0,
  auto_resolved: 0,
  needs_human: 0,
  human_overrides: 0,
  avg_confidence: 0,
  action_distribution: {}
};

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export const TicketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [decisionLogs, setDecisionLogs] = useState<DecisionLogEntry[]>([]);
  const [stats, setStats] = useState<SystemStats>(defaultStats);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [processingTicketId, setProcessingTicketId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const loadBackendData = useCallback(async () => {
    setIsLoading(true);
    const healthy = await checkBackendHealth();
    setIsBackendConnected(healthy);

    if (healthy) {
      try {
        const [queueData, logsData, statsData] = await Promise.all([
          fetchTicketQueueApi(),
          fetchDecisionLogsApi(),
          fetchSystemStatsApi()
        ]);
        setTickets(queueData);
        setDecisionLogs(logsData);
        setStats(statsData);
      } catch (err) {
        console.error("Failed to fetch initial data from backend", err);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadBackendData();
    // Periodically check backend status every 15 seconds
    const interval = setInterval(async () => {
      const healthy = await checkBackendHealth();
      setIsBackendConnected(healthy);
    }, 15000);
    return () => clearInterval(interval);
  }, [loadBackendData]);

  const refreshData = async () => {
    await loadBackendData();
  };

  const processTicket = async (ticketId: string): Promise<Ticket | null> => {
    const existing = tickets.find(t => t.ticket_id === ticketId);
    if (!existing) return null;

    setProcessingTicketId(ticketId);
    try {
      const result = await processTicketApi({
        ticket_id: existing.ticket_id,
        description: existing.description,
        order_id: existing.order_id
      });

      const updatedTicket: Ticket = {
        ...existing,
        status: result.status,
        proposed_action: result.action,
        action: result.action,
        confidence: result.confidence,
        explanation: result.explanation,
        customer_reply: result.customer_reply,
        precedents: result.precedents,
        order_context: result.order_context,
        action_allowed: result.action_allowed,
        validation_reason: result.validation_reason
      };

      setTickets(prev => prev.map(t => t.ticket_id === ticketId ? updatedTicket : t));
      
      if (selectedTicket?.ticket_id === ticketId) {
        setSelectedTicket(updatedTicket);
      }

      // Refresh logs & stats
      const [logsData, statsData] = await Promise.all([
        fetchDecisionLogsApi(),
        fetchSystemStatsApi()
      ]);
      setDecisionLogs(logsData);
      setStats(statsData);

      setProcessingTicketId(null);
      return updatedTicket;
    } catch (err) {
      console.error(`Error processing ticket ${ticketId}`, err);
      setProcessingTicketId(null);
      return null;
    }
  };

  const processBatch = async (limit: number = 5) => {
    const unprocessed = tickets.filter(t => t.status === 'new').slice(0, limit);
    for (const ticket of unprocessed) {
      await processTicket(ticket.ticket_id);
    }
  };

  const submitOverride = async (ticketId: string, action: ResolutionAction, reason: string): Promise<boolean> => {
    try {
      await submitHumanOverrideApi({
        ticket_id: ticketId,
        action,
        reason,
        agent_id: 'SupportAgent-01'
      });

      const newStatus: TicketStatus = action === 'reject' ? 'rejected' : 'approved';

      setTickets(prev => prev.map(t => {
        if (t.ticket_id === ticketId) {
          return {
            ...t,
            status: newStatus,
            override: {
              action,
              reason,
              timestamp: new Date().toISOString(),
              agent_id: 'SupportAgent-01'
            }
          };
        }
        return t;
      }));

      if (selectedTicket?.ticket_id === ticketId) {
        setSelectedTicket(prev => prev ? {
          ...prev,
          status: newStatus,
          override: {
            action,
            reason,
            timestamp: new Date().toISOString(),
            agent_id: 'SupportAgent-01'
          }
        } : null);
      }

      // Refresh logs
      const [logsData, statsData] = await Promise.all([
        fetchDecisionLogsApi(),
        fetchSystemStatsApi()
      ]);
      setDecisionLogs(logsData);
      setStats(statsData);

      return true;
    } catch (err) {
      console.error("Failed to submit override", err);
      return false;
    }
  };

  const approveTicket = async (ticketId: string): Promise<boolean> => {
    const ticket = tickets.find(t => t.ticket_id === ticketId);
    if (!ticket) return false;
    return await submitOverride(ticketId, (ticket.proposed_action || 'refund') as ResolutionAction, "Approved suggested AI action.");
  };

  const createTicket = async (description: string, orderId: string): Promise<Ticket | null> => {
    const newId = `N-${Math.floor(100 + Math.random() * 900)}`;
    const rawTicket: Ticket = {
      ticket_id: newId,
      description,
      order_id: orderId,
      created_at: new Date().toISOString(),
      status: 'new'
    };

    setTickets(prev => [rawTicket, ...prev]);
    // Process immediately with AI backend
    const processed = await processTicket(newId);
    return processed || rawTicket;
  };

  const updateCustomerReply = (ticketId: string, newReply: string) => {
    setTickets(prev => prev.map(t => t.ticket_id === ticketId ? { ...t, customer_reply: newReply } : t));
    if (selectedTicket?.ticket_id === ticketId) {
      setSelectedTicket(prev => prev ? { ...prev, customer_reply: newReply } : null);
    }
  };

  return (
    <TicketContext.Provider
      value={{
        tickets,
        selectedTicket,
        setSelectedTicket,
        decisionLogs,
        stats,
        isBackendConnected,
        isLoading,
        processingTicketId,
        searchQuery,
        setSearchQuery,
        processTicket,
        processBatch,
        submitOverride,
        approveTicket,
        createTicket,
        refreshData,
        updateCustomerReply
      }}
    >
      {children}
    </TicketContext.Provider>
  );
};

export const useTickets = () => {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error('useTickets must be used within a TicketProvider');
  }
  return context;
};
