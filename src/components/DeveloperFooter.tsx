import React from 'react';
import { Globe, Github, Linkedin, Mail, Twitter, ShieldCheck } from 'lucide-react';

export const DeveloperFooter: React.FC = () => {
  return (
    <footer className="h-10 bg-[#050508] border-t border-[#202338] px-4 flex items-center justify-between text-[11px] text-[#94a3b8] font-mono select-none relative z-20">
      {/* Architect Profile Info */}
      <div className="flex items-center space-x-2.5">
        <img
          src="/profile.png"
          alt="HSINI MOHAMED"
          className="w-5 h-5 rounded-full ring-1 ring-[#635bff] object-cover"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="flex items-center space-x-1.5">
          <span className="text-white font-bold tracking-wide">HSINI MOHAMED</span>
          <span className="text-[#202338]">|</span>
          <span className="text-[#94a3b8] hidden sm:inline">Lead Systems Architect & Full-Stack Developer</span>
        </div>
      </div>

      {/* Verified Status Badge */}
      <div className="hidden md:flex items-center space-x-1.5 text-[#10b981]">
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>100% Offline Air-Gapped Ed25519 Signer</span>
      </div>

      {/* Verified Social & Master Portfolio Links */}
      <div className="flex items-center space-x-3 text-xs">
        <a
          href="https://hsini.dev"
          target="_blank"
          rel="noreferrer"
          className="flex items-center space-x-1 text-[#635bff] hover:underline font-bold transition"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>hsini.dev</span>
        </a>
        <a
          href="https://github.com/hsinidev"
          target="_blank"
          rel="noreferrer"
          className="text-[#94a3b8] hover:text-white transition"
          title="GitHub @hsinidev"
        >
          <Github className="w-3.5 h-3.5" />
        </a>
        <a
          href="https://linkedin.com/in/hsinidev/"
          target="_blank"
          rel="noreferrer"
          className="text-[#94a3b8] hover:text-[#0a66c2] transition"
          title="LinkedIn in/hsinidev"
        >
          <Linkedin className="w-3.5 h-3.5" />
        </a>
        <a
          href="https://twitter.com/hsini_dev"
          target="_blank"
          rel="noreferrer"
          className="text-[#94a3b8] hover:text-[#1d9bf0] transition"
          title="Twitter / X @hsini_dev"
        >
          <Twitter className="w-3.5 h-3.5" />
        </a>
        <a
          href="mailto:contact@hsini.dev"
          className="text-[#94a3b8] hover:text-white transition"
          title="Email contact@hsini.dev"
        >
          <Mail className="w-3.5 h-3.5" />
        </a>
      </div>
    </footer>
  );
};
