export type TicketStatus = 
  | 'new'
  | 'processing'
  | 'auto_resolved'
  | 'needs_human'
  | 'approved'
  | 'rejected';

export type ResolutionAction = 
  | 'refund'
  | 'redelivery'
  | 'coupon'
  | 'human_review'
  | 'reject';

export interface Precedent {
  ticket_id: string;
  document: string;
  metadata: {
    description?: string;
    action_taken?: string;
    resolution_note?: string;
    csat?: number | string;
    time_to_resolve_min?: number | string;
    category?: string;
    [key: string]: any;
  };
  distance: number;
  similarity: number;
}

export interface OrderContext {
  order_id: string;
  items?: number | string;
  value_inr?: number | string;
  value?: number | string;
  delivery_time_min?: number | string;
  delivery_status?: string;
  status?: string;
  [key: string]: any;
}

export interface Ticket {
  ticket_id: string;
  description: string;
  order_id: string;
  created_at?: string;
  category?: string;
  priority?: 'high' | 'medium' | 'low';
  
  // Enriched AI response fields
  status: TicketStatus;
  proposed_action?: ResolutionAction | string;
  action?: ResolutionAction | string;
  confidence?: number;
  explanation?: string;
  customer_reply?: string;
  precedents?: Precedent[];
  order_context?: OrderContext;
  action_allowed?: boolean;
  validation_reason?: string;
  
  // Human review / override metadata
  human_review_reason?: string;
  override?: {
    action: ResolutionAction;
    reason: string;
    timestamp: string;
    agent_id: string;
  };
}

export interface TicketProcessRequest {
  ticket_id: string;
  description: string;
  order_id: string;
}

export interface TicketProcessResponse {
  ticket_id: string;
  action: ResolutionAction;
  confidence: number;
  status: TicketStatus;
  explanation: string;
  customer_reply: string;
  precedents: Precedent[];
  order_context?: OrderContext;
  action_allowed?: boolean;
  validation_reason?: string;
}

export interface DecisionLogEntry {
  timestamp: string;
  ticket_id: string;
  description?: string;
  order_id?: string;
  proposed_action?: string;
  action?: string;
  confidence?: number;
  action_allowed?: boolean;
  final_status: string;
  explanation?: string;
  precedents?: Precedent[];
  type?: string;
  reason?: string;
  agent_id?: string;
}

export interface SystemStats {
  total_processed: number;
  auto_resolved: number;
  needs_human: number;
  human_overrides: number;
  avg_confidence: number;
  action_distribution: Record<string, number>;
}
