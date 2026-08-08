import React from 'react';
import { OrderContext } from '../../types';
import { ShoppingBag, Clock, IndianRupee, AlertOctagon, CheckCircle2, Truck } from 'lucide-react';

interface OrderContextCardProps {
  order?: OrderContext;
  actionAllowed?: boolean;
  validationReason?: string;
  proposedAction?: string;
}

export const OrderContextCard: React.FC<OrderContextCardProps> = ({
  order,
  actionAllowed = true,
  validationReason,
  proposedAction
}) => {
  if (!order || Object.keys(order).length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center space-y-2">
        <AlertOctagon className="w-8 h-8 text-amber-400 mx-auto opacity-80" />
        <p className="text-xs text-slate-400">Order context facts unavailable for this ticket ID.</p>
      </div>
    );
  }

  const orderId = order.order_id || 'ORD-9900';
  const status = (order.delivery_status || order.status || 'delivered').toLowerCase();
  const value = order.value_inr || order.value || 0;
  const items = order.items || 1;
  const deliveryTime = order.delivery_time_min || 15;

  const isCancelled = status === 'cancelled';
  const isRedeliveryProposed = proposedAction === 'redelivery';
  const isRuleViolation = isCancelled && isRedeliveryProposed;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold text-slate-200">{orderId}</h4>
            <p className="text-[11px] text-slate-400">Zepto 10-Min Delivery Order</p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
          isCancelled
            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        }`}>
          {status}
        </span>
      </div>

      {/* Rule Constraint Warning Banner */}
      {(isRuleViolation || actionAllowed === false) && (
        <div className="bg-rose-950/30 border border-rose-800/60 rounded-lg p-3 text-xs text-rose-300 flex items-start gap-2.5">
          <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold text-rose-200">Business Rule Violation</strong>
            <p className="text-[11px] text-rose-300/90 mt-0.5">
              {validationReason || "Redelivery action is strictly forbidden for cancelled orders."}
            </p>
          </div>
        </div>
      )}

      {/* Order Fact Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80">
          <span className="text-[10px] text-slate-500 font-mono block">Order Value</span>
          <span className="text-xs font-semibold text-slate-200 flex items-center gap-0.5 mt-0.5">
            <IndianRupee className="w-3 h-3 text-emerald-400" />
            {value}
          </span>
        </div>

        <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80">
          <span className="text-[10px] text-slate-500 font-mono block">Items Count</span>
          <span className="text-xs font-semibold text-slate-200 block mt-0.5">
            {items} item{Number(items) > 1 ? 's' : ''}
          </span>
        </div>

        <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80">
          <span className="text-[10px] text-slate-500 font-mono block">Delivery Time</span>
          <span className="text-xs font-semibold text-slate-200 flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3 text-purple-400" />
            {deliveryTime} mins
          </span>
        </div>
      </div>
    </div>
  );
};
