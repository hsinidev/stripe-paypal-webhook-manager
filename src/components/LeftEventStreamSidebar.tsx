import React, { useState } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  XCircle, 
  CreditCard 
} from 'lucide-react';
import { WebhookEvent } from '../types/ipc';

interface LeftEventStreamSidebarProps {
  events: WebhookEvent[];
  selectedEventId: string;
  onSelectEvent: (event: WebhookEvent) => void;
}

export const LeftEventStreamSidebar: React.FC<LeftEventStreamSidebarProps> = ({
  events,
  selectedEventId,
  onSelectEvent,
}) => {
  const [providerFilter, setProviderFilter] = useState<'all' | 'stripe' | 'paypal'>('all');

  const filteredEvents = events.filter((evt) => {
    if (providerFilter === 'all') return true;
    return evt.provider === providerFilter;
  });

  return (
    <aside className="w-96 bg-[#0b0c13] border-r border-[#202338] flex flex-col h-[calc(100vh-4rem-2.5rem)] select-none">
      {/* Header & Provider Tabs */}
      <div className="p-3 border-b border-[#202338] bg-[#050508] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-white uppercase font-mono tracking-wider">
            <Activity className="w-3.5 h-3.5 text-[#635bff]" />
            <span>Inbound Webhook Stream</span>
          </div>
          <span className="text-[10px] bg-[#131422] text-[#10b981] border border-[#10b981]/40 px-1.5 py-0.5 rounded font-mono font-bold">
            Live :8083
          </span>
        </div>

        {/* Provider Filter Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-[#0b0c13] p-1 rounded-lg border border-[#202338] text-[11px] font-mono">
          {(['all', 'stripe', 'paypal'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setProviderFilter(p)}
              className={`py-1 text-center rounded capitalize transition font-bold ${
                providerFilter === p
                  ? p === 'stripe'
                    ? 'bg-[#635bff] text-white'
                    : p === 'paypal'
                    ? 'bg-[#0070ba] text-white'
                    : 'bg-[#131422] text-[#f8fafc] border border-[#202338]'
                  : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Inbound Event Cards Stream */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 text-xs">
        {filteredEvents.map((evt) => {
          const isSelected = selectedEventId === evt.id;

          return (
            <div
              key={evt.id}
              onClick={() => onSelectEvent(evt)}
              className={`p-3 rounded-lg border cursor-pointer transition space-y-1.5 ${
                isSelected
                  ? 'bg-[#131422] border-[#635bff] shadow-lg shadow-indigo-500/10'
                  : 'bg-[#050508] border-[#202338] hover:border-[#635bff]/40'
              }`}
            >
              {/* Event Top Meta */}
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span
                  className={`px-1.5 py-0.5 rounded font-bold uppercase ${
                    evt.provider === 'stripe'
                      ? 'bg-[#635bff]/20 text-[#635bff] border border-[#635bff]/40'
                      : 'bg-[#0070ba]/20 text-[#0070ba] border border-[#0070ba]/40'
                  }`}
                >
                  {evt.provider}
                </span>

                <span className="flex items-center space-x-1">
                  {evt.signature_valid ? (
                    <span className="flex items-center space-x-0.5 text-[#10b981] font-bold">
                      <CheckCircle2 className="w-3 h-3 text-[#10b981]" />
                      <span>VERIFIED</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-0.5 text-[#f43f5e] font-bold">
                      <XCircle className="w-3 h-3 text-[#f43f5e]" />
                      <span>INVALID</span>
                    </span>
                  )}
                </span>
              </div>

              {/* Event Type */}
              <div className="text-xs font-bold text-white font-mono truncate">
                {evt.event_type}
              </div>

              {/* Customer and Amount */}
              <div className="flex items-center justify-between text-[11px] font-mono pt-1 border-t border-[#202338]/60">
                <span className="text-[#94a3b8] truncate max-w-[170px]">
                  {evt.customer_email || 'anonymous@guest'}
                </span>

                <span className="font-bold text-[#10b981] flex items-center space-x-1">
                  <CreditCard className="w-3 h-3 text-[#10b981]" />
                  <span>
                    +${evt.amount.toFixed(2)} {evt.currency}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
