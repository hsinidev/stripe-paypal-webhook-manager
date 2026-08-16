import React, { useState } from 'react';
import { 
  Key, 
  Download, 
  Copy, 
  Check, 
  ShieldCheck, 
  Plus, 
  Laptop 
} from 'lucide-react';
import { IssuedLicense } from '../types/ipc';

interface RightLicenseDrawerProps {
  licenses: IssuedLicense[];
  onIssueNewLicense: (email: string, tier: 'starter' | 'pro' | 'enterprise' | 'lifetime', devices: number) => Promise<void>;
}

export const RightLicenseDrawer: React.FC<RightLicenseDrawerProps> = ({
  licenses,
  onIssueNewLicense,
}) => {
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState<'starter' | 'pro' | 'enterprise' | 'lifetime'>('pro');
  const [devices, setDevices] = useState(3);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsGenerating(true);
    await onIssueNewLicense(email, tier, devices);
    setIsGenerating(false);
    setEmail('');
  };

  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportLicenseFile = (format: 'key' | 'json' | 'pem') => {
    let content = '';
    let mimeType = 'text/plain';
    const filename = `licenses_vault_${Date.now()}.${format}`;

    if (format === 'key') {
      content = licenses.map((l) => `${l.customer_email} = ${l.license_key} (${l.product_tier})`).join('\n');
    } else if (format === 'json') {
      content = JSON.stringify(licenses, null, 2);
      mimeType = 'application/json';
    } else {
      content = `-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAA+79X19qHSINI_DEV_ED25519_PUBKEY_2026\n-----END PUBLIC KEY-----\n`;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    setExportNotice(`Exported ${filename}`);
    setTimeout(() => setExportNotice(null), 3000);
  };

  return (
    <aside className="w-80 bg-[#0b0c13] border-l border-[#202338] flex flex-col h-[calc(100vh-4rem-2.5rem)] p-4 space-y-4 overflow-y-auto select-none">
      {/* Header */}
      <div className="flex items-center space-x-2 pb-3 border-b border-[#202338]">
        <Key className="w-4 h-4 text-[#635bff]" />
        <h2 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
          Ed25519 License Vault
        </h2>
      </div>

      {/* 1-Click Offline License Generator Form */}
      <form onSubmit={handleCreate} className="bg-[#050508] p-3.5 rounded-xl border border-[#202338] space-y-3">
        <div className="text-xs font-mono font-bold text-white uppercase flex items-center justify-between">
          <span>Issue New License</span>
          <span className="text-[10px] text-[#10b981]">Offline Signer</span>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] text-[#94a3b8] font-mono uppercase">Customer Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="developer@company.com"
            required
            className="w-full bg-[#0b0c13] border border-[#202338] rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#635bff]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <label className="text-[10px] text-[#94a3b8] font-mono uppercase">Tier</label>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as any)}
              className="w-full bg-[#0b0c13] border border-[#202338] rounded-lg px-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#635bff]"
            >
              <option value="starter">Starter</option>
              <option value="pro">Pro ($49)</option>
              <option value="enterprise">Enterprise ($199)</option>
              <option value="lifetime">Lifetime</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-[#94a3b8] font-mono uppercase">Devices</label>
            <input
              type="number"
              min={1}
              max={10}
              value={devices}
              onChange={(e) => setDevices(parseInt(e.target.value) || 1)}
              className="w-full bg-[#0b0c13] border border-[#202338] rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#635bff]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full bg-[#635bff] hover:bg-[#534be8] text-white py-2 rounded-lg font-mono text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-md shadow-indigo-500/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Generate Signed Key</span>
        </button>
      </form>

      {/* Active License Keys List */}
      <div className="flex-1 space-y-2">
        <div className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">
          Active Vault Keys ({licenses.length})
        </div>

        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {licenses.map((lic) => (
            <div
              key={lic.id}
              className="p-2.5 bg-[#050508] rounded-lg border border-[#202338] space-y-1.5"
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#635bff] font-bold uppercase">{lic.product_tier}</span>
                <span className="text-[#94a3b8] flex items-center space-x-0.5">
                  <Laptop className="w-2.5 h-2.5" />
                  <span>{lic.max_devices} Dev</span>
                </span>
              </div>

              <div className="text-[11px] font-mono text-white truncate font-semibold">
                {lic.customer_email}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#202338]/60 text-[10px] font-mono">
                <code className="text-[#10b981] truncate max-w-[170px] text-[10px]">
                  {lic.license_key}
                </code>
                <button
                  onClick={() => handleCopy(lic.license_key)}
                  className="text-[#94a3b8] hover:text-white transition p-0.5"
                  title="Copy Key"
                >
                  {copiedKey === lic.license_key ? (
                    <Check className="w-3 h-3 text-[#10b981]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Format Exporters */}
      <div className="space-y-2 pt-2 border-t border-[#202338]">
        <label className="text-[10px] font-mono text-[#94a3b8] uppercase font-bold">
          Cryptographic Exporters:
        </label>

        <div className="space-y-1.5">
          <button
            onClick={() => handleExportLicenseFile('key')}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-[#050508] border border-[#202338] hover:border-[#635bff] text-xs font-mono transition group"
          >
            <div className="flex items-center space-x-2">
              <Download className="w-3.5 h-3.5 text-[#635bff] group-hover:scale-110 transition" />
              <span className="text-white font-medium text-[11px]">License Keys File</span>
            </div>
            <span className="text-[9px] bg-[#131422] text-[#635bff] px-1 py-0.5 rounded border border-[#635bff]/30">.key</span>
          </button>

          <button
            onClick={() => handleExportLicenseFile('json')}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-[#050508] border border-[#202338] hover:border-[#635bff] text-xs font-mono transition group"
          >
            <div className="flex items-center space-x-2">
              <Download className="w-3.5 h-3.5 text-[#10b981] group-hover:scale-110 transition" />
              <span className="text-white font-medium text-[11px]">Vault JSON Export</span>
            </div>
            <span className="text-[9px] bg-[#131422] text-[#10b981] px-1 py-0.5 rounded border border-[#10b981]/30">.json</span>
          </button>

          <button
            onClick={() => handleExportLicenseFile('pem')}
            className="w-full flex items-center justify-between p-2 rounded-lg bg-[#050508] border border-[#202338] hover:border-[#635bff] text-xs font-mono transition group"
          >
            <div className="flex items-center space-x-2">
              <Download className="w-3.5 h-3.5 text-[#0070ba] group-hover:scale-110 transition" />
              <span className="text-white font-medium text-[11px]">Public Key Certificate</span>
            </div>
            <span className="text-[9px] bg-[#131422] text-[#0070ba] px-1 py-0.5 rounded border border-[#0070ba]/30">.pem</span>
          </button>
        </div>

        {exportNotice && (
          <div className="text-[11px] text-[#10b981] font-mono flex items-center space-x-1 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#10b981]" />
            <span>{exportNotice}</span>
          </div>
        )}
      </div>
    </aside>
  );
};
