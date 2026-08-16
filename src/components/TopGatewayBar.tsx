import React from 'react';
import { 
  ShieldCheck, 
  DollarSign, 
  Key, 
  Settings, 
  Plus 
} from 'lucide-react';

interface TopGatewayBarProps {
  grossVolume: number;
  licensesCount: number;
  subscriptionsCount: number;
  onInjectMockEvent: () => void;
  onOpenAISettings: () => void;
}

export const TopGatewayBar: React.FC<TopGatewayBarProps> = ({
  grossVolume,
  licensesCount,
  subscriptionsCount,
  onInjectMockEvent,
  onOpenAISettings,
}) => {
  return (
    <header className="h-16 bg-[#0b0c13] border-b border-[#202338] px-4 flex items-center justify-between select-none relative z-20">
      {/* Brand & Security Terminal Header */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-lg bg-[#050508] border border-[#635bff] flex items-center justify-center shadow-lg shadow-indigo-500/10">
          <ShieldCheck className="w-5 h-5 text-[#635bff]" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-sm font-bold text-white tracking-wide uppercase font-mono">
              Fintech Neon
            </h1>
            <span className="text-[10px] bg-[#131422] text-[#635bff] border border-[#635bff]/40 px-1.5 py-0.5 rounded font-mono font-semibold">
              PAY-20
            </span>
          </div>
          <p className="text-[11px] text-[#94a3b8] flex items-center space-x-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></span>
            <span>Stripe & PayPal Webhook Interceptor + Ed25519 License Server</span>
          </p>
        </div>
      </div>

      {/* Gateway Listeners & Revenue Telemetry */}
      <div className="hidden lg:flex items-center space-x-5">
        {/* Local Listener Armed */}
        <div className="bg-[#050508] px-3 py-1.5 rounded-lg border border-[#202338]">
          <div className="text-[10px] text-[#94a3b8] font-mono uppercase font-bold">Local Listener</div>
          <div className="text-xs font-bold text-[#10b981] font-mono flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
            <span>ARMED (:8083/webhook)</span>
          </div>
        </div>

        {/* Gross Volume */}
        <div className="flex items-center space-x-2.5 bg-[#050508] px-3 py-1.5 rounded-lg border border-[#202338]">
          <DollarSign className="w-4 h-4 text-[#10b981]" />
          <div>
            <div className="text-[10px] text-[#94a3b8] uppercase font-mono font-bold">Gross Volume Today</div>
            <div className="text-xs font-bold text-white font-mono">
              ${grossVolume.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Licenses Issued */}
        <div className="flex items-center space-x-2.5 bg-[#050508] px-3 py-1.5 rounded-lg border border-[#202338]">
          <Key className="w-4 h-4 text-[#635bff]" />
          <div>
            <div className="text-[10px] text-[#94a3b8] uppercase font-mono font-bold">Ed25519 Licenses</div>
            <div className="text-xs font-bold text-[#635bff] font-mono">
              {licensesCount} Active ({subscriptionsCount} Subs)
            </div>
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-2.5">
        <button
          onClick={onInjectMockEvent}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-[#635bff] hover:bg-[#534be8] text-white shadow-lg shadow-indigo-500/20 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Inject Mock Webhook</span>
        </button>

        <button
          onClick={onOpenAISettings}
          className="p-1.5 bg-[#131422] hover:bg-[#202338] text-[#94a3b8] hover:text-white border border-[#202338] rounded-lg transition shadow-sm"
          title="Configure Anomaly Detection AI"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
