import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';

const README_MARKDOWN = `<div align="center">
  <img src="./hero.svg" alt="Brian Semakula Magala — Ethical Hacker & Computer Science Student" width="100%" />
</div>

<br/>

<div align="center">
  <img src="./sec-id.svg" alt="Brian Magala Operator SEC-ID & Featured Systems" width="100%" />
</div>

<br/>

<div align="center">
  <img src="./toolkit.svg" alt="Security Toolkit Matrix" width="100%" />
</div>

> **Ethical Testing Disclaimer:** All security tooling, scripts, and laboratory documentation in this profile are created strictly for **education, authorized testing, and defensive engineering**. Never target systems without explicit written authorization.

<div align="center">

[**LinkedIn**](https://linkedin.com/in/semakula-brian-magala) · [**TryHackMe**](https://tryhackme.com/p/brianmagala) · [**Hack The Box**](https://app.hackthebox.com/profile/brianmagala) · [**Email**](mailto:brianmagala80@gmail.com)

</div>`;

const KIT_ASSETS = [
  {
    name: 'hero.svg',
    title: '01. Hero Terminal & Matrix Banner',
    path: '/github-profile/hero.svg',
  },
  {
    name: 'sec-id.svg',
    title: '02. Operator SEC-ID & Systems Card',
    path: '/github-profile/sec-id.svg',
  },
  {
    name: 'toolkit.svg',
    title: '03. Security Toolkit Matrix',
    path: '/github-profile/toolkit.svg',
  },
];

export const GitHubProfileKitTab: React.FC = () => {
  const [copiedReadme, setCopiedReadme] = useState(false);

  const handleCopyReadme = () => {
    navigator.clipboard.writeText(README_MARKDOWN);
    setCopiedReadme(true);
    setTimeout(() => setCopiedReadme(false), 1800);
  };

  return (
    <div className="space-y-6 text-xs">
      <div className="p-4 rounded-xl bg-slate-900/90 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <FileCode2 className="w-4 h-4 text-[#22D3EE]" />
            <span>GITHUB PROFILE README KIT (BRIANMAGALA)</span>
          </div>
          <p className="text-[11px] font-sans text-slate-400 mt-0.5">
            Download these custom animated dark-matrix SVG banners and paste the README into your GitHub profile repository (`github.com/brianmagala/brianmagala`).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyReadme}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] font-bold cursor-pointer"
          >
            {copiedReadme ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied README.md</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy README.md</span>
              </>
            )}
          </button>

          <a
            href="/github-profile/README.md"
            download="README.md"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 hover:border-cyan-400/60 text-cyan-300 font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download README.md</span>
          </a>
        </div>
      </div>

      {/* Live SVG Previews */}
      <div className="space-y-5">
        {KIT_ASSETS.map((asset) => (
          <div
            key={asset.name}
            className="p-4 rounded-xl bg-slate-900/75 border border-slate-800 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-white">{asset.title}</span>
              <a
                href={asset.path}
                download={asset.name}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 hover:border-[#A3E635]/60 text-[#A3E635] text-[11px] font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download {asset.name}</span>
              </a>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#04080D]">
              <img
                src={asset.path}
                alt={asset.title}
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
