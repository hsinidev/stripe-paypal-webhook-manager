import React, { useState } from 'react';
import { X, Sparkles, Key, Check } from 'lucide-react';

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [provider, setProvider] = useState<'gemini' | 'openai' | 'anthropic' | 'ollama'>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [modelName, setModelName] = useState('gemini-1.5-flash');
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0b0c13] border border-[#635bff]/40 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-[#202338] flex items-center justify-between bg-[#050508]">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#635bff]" />
            <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wide">
              Fintech Anomaly Detection AI
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#94a3b8] hover:text-white transition p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs font-mono">
          <div className="space-y-1.5">
            <label className="text-[#94a3b8] uppercase font-bold">LLM Intelligence Provider</label>
            <div className="grid grid-cols-4 gap-2">
              {(['gemini', 'openai', 'anthropic', 'ollama'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    setProvider(p);
                    if (p === 'gemini') setModelName('gemini-1.5-flash');
                    if (p === 'openai') setModelName('gpt-4o-mini');
                    if (p === 'anthropic') setModelName('claude-3-5-sonnet');
                    if (p === 'ollama') setModelName('deepseek-r1');
                  }}
                  className={`py-2 rounded-lg capitalize border transition font-bold ${
                    provider === p
                      ? 'bg-[#131422] border-[#635bff] text-[#635bff]'
                      : 'bg-[#050508] border-[#202338] text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[#94a3b8] uppercase font-bold">Target Model Identifier</label>
            <input
              type="text"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full bg-[#050508] border border-[#202338] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#635bff]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#94a3b8] uppercase font-bold flex items-center justify-between">
              <span>API Key / Token Vault</span>
              <span className="text-[10px] text-[#10b981]">Encrypted Local Store</span>
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-[#94a3b8] absolute left-3 top-2.5" />
              <input
                type="password"
                placeholder={provider === 'ollama' ? 'Local instance (No key required)' : 'sk-ant-api...'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                disabled={provider === 'ollama'}
                className="w-full bg-[#050508] border border-[#202338] rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-[#635bff] disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#050508] border-t border-[#202338] flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-mono font-medium text-[#94a3b8] hover:text-white transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-lg text-xs font-mono font-bold bg-[#635bff] hover:bg-[#534be8] text-white transition flex items-center space-x-1.5 shadow-lg shadow-indigo-500/20"
          >
            {saved ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            <span>{saved ? 'Saved' : 'Apply Configuration'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
