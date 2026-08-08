import { apiClient } from './client';
import { 
  Ticket, 
  TicketProcessRequest, 
  TicketProcessResponse, 
  DecisionLogEntry, 
  OrderContext,
  SystemStats 
} from '../types';

/**
 * Process a ticket through the LangGraph AI pipeline.
 * POST /api/tickets/
 */
export async function processTicketApi(payload: TicketProcessRequest): Promise<TicketProcessResponse> {
  const response = await apiClient.post<TicketProcessResponse>('/api/tickets/', payload);
  return response.data;
}

/**
 * Fetch incoming tickets queue from dataset + logged state.
 * GET /api/tickets/queue
 */
export async function fetchTicketQueueApi(): Promise<Ticket[]> {
  const response = await apiClient.get<Ticket[]>('/api/tickets/queue');
  return response.data;
}

/**
 * Fetch order facts dataset.
 * GET /api/tickets/orders
 */
export async function fetchOrdersApi(): Promise<OrderContext[]> {
  const response = await apiClient.get<OrderContext[]>('/api/tickets/orders');
  return response.data;
}

/**
 * Fetch decision audit logs.
 * GET /api/tickets/decisions
 */
export async function fetchDecisionLogsApi(): Promise<DecisionLogEntry[]> {
  const response = await apiClient.get<DecisionLogEntry[]>('/api/tickets/decisions');
  return response.data;
}

/**
 * Submit a human agent decision override.
 * POST /api/tickets/override
 */
export async function submitHumanOverrideApi(payload: {
  ticket_id: string;
  action: string;
  reason: string;
  agent_id?: string;
}): Promise<any> {
  const response = await apiClient.post('/api/tickets/override', payload);
  return response.data;
}

/**
 * Fetch system statistics for dashboard KPI and Analytics.
 * GET /api/tickets/stats
 */
export async function fetchSystemStatsApi(): Promise<SystemStats> {
  const response = await apiClient.get<SystemStats>('/api/tickets/stats');
  return response.data;
}
