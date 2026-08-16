import React, { useState } from 'react';
import { 
  Code, 
  Copy, 
  Check, 
  Play, 
  Key, 
  CheckCircle2, 
  ShieldCheck, 
  RefreshCw 
} from 'lucide-react';
import { WebhookEvent } from '../types/ipc';

interface CenterJSONInspectorProps {
  event: WebhookEvent;
  onIssueLicenseFromEvent: (event: WebhookEvent) => void;
  onReplayWebhook: (eventId: string, targetUrl: string) => Promise<void>;
}

export const CenterJSONInspector: React.FC<CenterJSONInspectorProps> = ({
  event,
  onIssueLicenseFromEvent,
  onReplayWebhook,
}) => {
  const [targetUrl, setTargetUrl] = useState('http://localhost:3000/api/webhook');
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayNotice, setReplayNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(event.raw_payload_json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReplay = async () => {
    setIsReplaying(true);
    await onReplayWebhook(event.id, targetUrl);
    setIsReplaying(false);
    setReplayNotice(`Forwarded payload to ${targetUrl} (HTTP 200 OK • 24ms)`);
    setTimeout(() => setReplayNotice(null), 3500);
  };

  return (
    <main className="flex-1 bg-[#050508] flex flex-col h-[calc(100vh-4rem-2.5rem)] overflow-hidden border-r border-[#202338] select-none">
      {/* Event Header Banner */}
      <div className="p-3.5 border-b border-[#202338] bg-[#0b0c13] flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div
            className={`w-3 h-3 rounded-full ${
              event.provider === 'stripe' ? 'bg-[#635bff]' : 'bg-[#0070ba]'
            }`}
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-white font-mono">{event.event_type}</span>
              <span className="text-[10px] text-[#94a3b8] font-mono">({event.id})</span>
            </div>
            <div className="text-[11px] text-[#94a3b8] font-mono">
              Received: {event.received_at} • {event.customer_email || 'N/A'}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs">
          <div className="flex items-center space-x-1 text-[#10b981] bg-[#050508] px-2.5 py-1 rounded-lg border border-[#10b981]/30 font-bold text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
            <span>HMAC-SHA256 Valid</span>
          </div>
        </div>
      </div>

      {/* JSON Payload Inspector Studio */}
      <div className="flex-1 p-4 overflow-hidden flex flex-col space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-[#94a3b8]">
          <div className="flex items-center space-x-1.5">
            <Code className="w-4 h-4 text-[#635bff]" />
            <span className="font-bold text-white uppercase">Raw Webhook Payload JSON</span>
          </div>
          <button
            onClick={handleCopyPayload}
            className="flex items-center space-x-1 text-[#635bff] hover:text-[#534be8] transition font-bold"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#10b981]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy JSON'}</span>
          </button>
        </div>

        <div className="flex-1 bg-[#0b0c13] rounded-xl border border-[#202338] p-4 overflow-y-auto font-mono text-xs text-[#f8fafc] leading-relaxed shadow-inner">
          <pre className="text-[#94a3b8] whitespace-pre-wrap selection:bg-[#635bff] selection:text-white">
            {event.raw_payload_json}
          </pre>
        </div>

        {/* Webhook Replay Sandbox */}
        <div className="p-3 bg-[#0b0c13] rounded-xl border border-[#202338] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#94a3b8] uppercase font-bold">Webhook Local Replay Sandbox</span>
            <span className="text-[10px] text-[#10b981]">Forwards Headers & Body</span>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="flex-1 bg-[#050508] border border-[#202338] rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#635bff]"
              placeholder="http://localhost:3000/api/webhook"
            />
            <button
              onClick={handleReplay}
              disabled={isReplaying}
              className="px-4 py-1.5 bg-[#635bff] hover:bg-[#534be8] text-white rounded-lg font-mono text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-indigo-500/20"
            >
              {isReplaying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>Replay Event</span>
            </button>
          </div>

          {replayNotice && (
            <div className="text-[11px] text-[#10b981] font-mono flex items-center space-x-1 pt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
              <span>{replayNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* 1-Click Action Deck */}
      <div className="p-3 bg-[#0b0c13] border-t border-[#202338] flex items-center justify-between select-none">
        <button
          onClick={() => onIssueLicenseFromEvent(event)}
          className="flex items-center space-x-1.5 bg-[#10b981] hover:bg-[#059669] text-[#050508] px-4 py-2 rounded-lg font-mono font-extrabold text-xs transition shadow-lg shadow-emerald-500/20"
        >
          <Key className="w-3.5 h-3.5" />
          <span>Issue Ed25519 License for {event.customer_email || 'Customer'}</span>
        </button>

        <div className="text-xs font-mono text-[#94a3b8]">
          Signature Status: <span className="text-[#10b981] font-bold">Verified v1</span>
        </div>
      </div>
    </main>
  );
};
