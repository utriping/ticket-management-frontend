import React, { useState } from 'react';
import { useTickets } from '../../context/TicketContext';
import { X, Send, Sparkles, RefreshCw } from 'lucide-react';

interface NewTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewTicketModal: React.FC<NewTicketModalProps> = ({ isOpen, onClose }) => {
  const { createTicket } = useTickets();
  const [description, setDescription] = useState('');
  const [orderId, setOrderId] = useState('ORD-9905');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !orderId.trim()) return;

    setIsSubmitting(true);
    await createTicket(description, orderId);
    setIsSubmitting(false);
    setDescription('');
    onClose();
  };

  const presetTickets = [
    { desc: "milk packet missing from my order", order: "ORD-9905" },
    { desc: "curd delivered warm and spoiled", order: "ORD-9911" },
    { desc: "wrong brand of rice delivered", order: "ORD-9917" },
    { desc: "eggs broken in package", order: "ORD-9909" }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Submit New Support Ticket</h3>
              <p className="text-xs text-slate-400">Trigger live LangGraph AI processing</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Order ID</label>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. ORD-9905"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Customer Complaint / Issue Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue reported by the customer..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              required
            />
          </div>

          {/* Quick presets */}
          <div className="space-y-1.5">
            <span className="text-[11px] text-slate-400 block font-medium">Quick Test Presets:</span>
            <div className="flex flex-wrap gap-1.5">
              {presetTickets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setDescription(preset.desc);
                    setOrderId(preset.order);
                  }}
                  className="px-2.5 py-1 rounded-md text-[11px] bg-slate-800/80 hover:bg-purple-900/30 text-slate-300 hover:text-purple-300 border border-slate-700 transition"
                >
                  "{preset.desc}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-2 transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Running AI Graph...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Process Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
