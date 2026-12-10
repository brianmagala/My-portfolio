import React, { useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  FileSearch,
  Lock,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { motion } from 'motion/react';

interface ArsenalCommand {
  label: string;
  command: string;
  terminalExecutable?: string;
}

interface MethodologyStage {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  objective: string;
  focusAreas: string[];
  tools: string[];
  commands: ArsenalCommand[];
}

const METHODOLOGY_STAGES: MethodologyStage[] = [
  {
    id: 'recon',
    step: '01',
    title: 'Reconnaissance & OSINT',
    subtitle: 'Passive discovery & attack surface mapping',
    objective:
      'Collect public DNS, TLS certificate metadata, HTTP headers, and exposed paths safely before touching any active socket.',
    focusAreas: [
      'DNS zone records & SPF/DMARC validation',
      'HTTP security header inspection (HSTS, CSP, X-Frame)',
      'robots.txt, sitemap.xml & metadata hygiene',
    ],
    tools: ['dig', 'whois', 'curl', 'Wireshark', 'Python'],
    commands: [
      {
        label: 'Inspect TLS & HTTP response security headers',
        command: 'curl -I https://auth.sec-ops.local',
        terminalExecutable: 'curl -I https://auth.sec-ops.local',
      },
      {
        label: 'Query authoritative DNS & TXT records',
        command: 'dig sec-ops.local',
        terminalExecutable: 'dig sec-ops.local',
      },
      {
        label: 'Inspect live DNS beacon captures',
        command: 'sudo tcpdump -i eth0 port 53 -nn',
        terminalExecutable: 'sudo tcpdump',
      },
    ],
  },
  {
    id: 'scanning',
    step: '02',
    title: 'Scanning & Enumeration',
    subtitle: 'Service fingerprinting & banner verification',
    objective:
      'Identify listening TCP/UDP services, daemon versions, and deprecated cryptographic suites within an explicitly authorized lab subnet.',
    focusAreas: [
      'SYN stealth scans & service version grabbing',
      'Directory & debug endpoint enumeration',
      'SSH & TLS cipher suite verification',
    ],
    tools: ['Nmap', 'Gobuster', 'Sslscan', 'Netcat', 'AsyncIO'],
    commands: [
      {
        label: 'Run stealth SYN & version scan on lab target',
        command: 'sudo nmap -sS -sV -O 10.10.14.22',
        terminalExecutable: 'sudo nmap 10.10.14.22',
      },
      {
        label: 'Enumerate common web paths with wordlist',
        command: 'gobuster dir -u https://auth.sec-ops.local -w common.txt',
      },
      {
        label: 'Trace intermediate network routing hops',
        command: 'traceroute sec-ops.local',
        terminalExecutable: 'traceroute sec-ops.local',
      },
    ],
  },
  {
    id: 'vuln',
    step: '03',
    title: 'Vulnerability Triage',
    subtitle: 'Configuration review & OWASP risk ranking',
    objective:
      'Correlate discovered banners and endpoint behavior against known CVE/CVSS baselines while weeding out false positives.',
    focusAreas: [
      'Exposed administrative debug ports',
      'Weak TLS 1.0/1.1 ciphers & missing CORS rules',
      'Directory listing & verbose server banners',
    ],
    tools: ['Nikto', 'Burp Suite', 'CVSS v3', 'OpenVAS Notes'],
    commands: [
      {
        label: 'Run baseline web server misconfiguration scan',
        command: 'sudo nikto -h https://auth.sec-ops.local',
        terminalExecutable: 'sudo nikto',
      },
      {
        label: 'Search portfolio labs for TLS findings',
        command: 'grep TLS /labs',
        terminalExecutable: 'grep TLS /labs',
      },
      {
        label: 'Inspect vulnerability lab documentation',
        command: 'sudo lab nmap-recon-01',
        terminalExecutable: 'sudo lab nmap-recon-01',
      },
    ],
  },
  {
    id: 'web',
    step: '04',
    title: 'Authorized Validation',
    subtitle: 'OWASP Top 10 & authentication resilience',
    objective:
      'Validate input sanitization, prepared SQL statements, CSRF token rotation, and session boundaries inside isolated local sandboxes.',
    focusAreas: [
      'SQL Injection & parameterized query checks',
      'Reflected/Stored XSS & CSP enforcement',
      'CSRF replay, IDOR & Argon2id auth throttling',
    ],
    tools: ['Burp Suite', 'SQLmap (Lab)', 'PHP 8.2', 'Hydra (Scope)'],
    commands: [
      {
        label: 'Inspect Argon2id & CSRF audit walkthrough',
        command: 'sudo lab argon2-csrf-audit',
        terminalExecutable: 'sudo lab argon2-csrf-audit',
      },
      {
        label: 'Preview Zero-Trust Auth project documentation',
        command: 'cat /projects/php-secure-auth',
        terminalExecutable: 'cat /projects/php-secure-auth',
      },
    ],
  },
  {
    id: 'defense',
    step: '05',
    title: 'Hardening & ICS Defense',
    subtitle: 'Remediation, netfilter & embedded security',
    objective:
      'Translate offensive findings into durable controls: stateful iptables rules, least-privilege Linux permissions, and isolated OT/IP-camera VLANs.',
    focusAreas: [
      'Automated SYN-flood quarantine via iptables',
      'RTSP/ONVIF segmentation for networked cameras',
      'PLC / SCADA read-only network telemetry boundaries',
    ],
    tools: ['iptables', 'nftables', 'systemd', 'Scapy', 'UART/Firmware'],
    commands: [
      {
        label: 'Inspect active kernel firewall DROP rules',
        command: 'sudo iptables -L -n -v',
        terminalExecutable: 'sudo iptables -L',
      },
      {
        label: 'Inspect SYN flood automated defense lab',
        command: 'sudo lab syn-flood-ids',
        terminalExecutable: 'sudo lab syn-flood-ids',
      },
      {
        label: 'Check running security daemons & uptime',
        command: 'ps aux',
        terminalExecutable: 'ps',
      },
    ],
  },
];

const TOOLKIT_GROUPS = [
  {
    label: 'Recon & Packet Inspection',
    items: ['Nmap', 'Wireshark', 'TShark', 'Tcpdump', 'Dig / WHOIS', 'Scapy'],
  },
  {
    label: 'Web & Offensive Practice',
    items: ['Burp Suite', 'Gobuster', 'Nikto', 'Curl / HTTPie', 'Hydra (Labs)', 'OWASP Testing'],
  },
  {
    label: 'Systems & Scripting',
    items: ['Kali Linux', 'Ubuntu LTS', 'Bash Shell', 'Python 3', 'Java 17 Sockets', 'iptables / UFW'],
  },
  {
    label: 'Hardware & ICS Track',
    items: ['IP Camera Audits', 'RTSP / ONVIF', 'Modbus / PLC Concepts', 'Firmware Extraction'],
  },
];

export const EthicalArsenalSection: React.FC = () => {
  const [activeStageId, setActiveStageId] = useState<string>('recon');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const activeStage =
    METHODOLOGY_STAGES.find((s) => s.id === activeStageId) || METHODOLOGY_STAGES[0];

  const handleCopy = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 1800);
  };

  const handleRunInTerminal = (cmd: string) => {
    window.dispatchEvent(
      new CustomEvent('kali-run-command', {
        detail: { command: cmd },
      })
    );
    window.dispatchEvent(
      new CustomEvent('cyber-navigate', {
        detail: {
          targetId: 'terminal',
          highlight: true,
          focusSelector: '#terminal-cli-input',
        },
      })
    );
  };

  return (
    <section
      id="arsenal"
      className="fx-section py-20 sm:py-24 bg-[#060B14] border-y border-slate-800/80 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#A3E635]">
              Ethical Hacking Methodology &amp; Arsenal
            </span>
            <h2 className="font-hud mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
              Pentest Lifecycle &amp; Security Toolkit
            </h2>
            <p className="mt-3 text-base text-[#94A3B8]">
              Structured offensive and defensive workflows practiced exclusively inside isolated home labs, TryHackMe environments, and self-authored testbeds.
            </p>
          </div>

          {/* Ethical Testing Charter Box */}
          <div className="rounded-xl bg-[#0B1322] border border-[#A3E635]/30 px-4 py-3.5 max-w-md">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#A3E635]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Authorized Testing &amp; Ethics Charter</span>
            </div>
            <p className="mt-1.5 text-xs text-[#94A3B8] leading-relaxed">
              Every scanning, packet, and exploitation technique here is applied strictly for education, authorized assessment, and defensive hardening.
            </p>
          </div>
        </motion.div>

        {/* Interactive 5-Stage Lifecycle Selector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Navigation List */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {METHODOLOGY_STAGES.map((stage) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-[#111F33] border-[#22D3EE]/70 shadow-[0_0_24px_-10px_rgba(34,211,238,0.4)]'
                      : 'bg-[#0B1322] border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`font-hud text-sm font-bold tabular-nums w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/50'
                          : 'bg-[#070D17] text-[#94A3B8] border-slate-800'
                      }`}
                    >
                      {stage.step}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#F8FAFC] truncate">
                        {stage.title}
                      </div>
                      <div className="text-xs text-[#94A3B8] truncate mt-0.5">
                        {stage.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-mono shrink-0 ${
                      isSelected ? 'text-[#A3E635]' : 'text-slate-600'
                    }`}
                  >
                    {isSelected ? 'Active' : 'Inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Stage Workspace */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0B1322] border border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  {activeStage.id === 'recon' && <Radar className="w-5 h-5 text-[#22D3EE]" />}
                  {activeStage.id === 'scanning' && <FileSearch className="w-5 h-5 text-[#A3E635]" />}
                  {activeStage.id === 'vuln' && <ShieldAlert className="w-5 h-5 text-amber-400" />}
                  {activeStage.id === 'web' && <Crosshair className="w-5 h-5 text-[#22D3EE]" />}
                  {activeStage.id === 'defense' && <Lock className="w-5 h-5 text-[#A3E635]" />}
                  <h3 className="font-hud text-xl font-bold text-[#F8FAFC]">
                    {activeStage.step}. {activeStage.title}
                  </h3>
                </div>
                <span className="text-xs font-mono text-[#22D3EE]">
                  {activeStage.tools.join(' · ')}
                </span>
              </div>

              <p className="text-sm text-slate-200 leading-relaxed">
                {activeStage.objective}
              </p>

              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#A3E635] mb-2">
                  Key Techniques Practiced
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-[#94A3B8]">
                  {activeStage.focusAreas.map((area) => (
                    <li key={area} className="flex items-start gap-2">
                      <span className="text-[#22D3EE] font-mono mt-0.5">&gt;</span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Safe Lab Commands with Copy + Run in Terminal */}
            <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                Verified Lab Commands
              </div>
              <div className="space-y-2">
                {activeStage.commands.map((item) => (
                  <div
                    key={item.command}
                    className="rounded-xl bg-[#070D17] border border-slate-800 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#94A3B8] mb-0.5">
                        {item.label}
                      </div>
                      <code className="text-xs font-mono text-[#A3E635] break-all">
                        $ {item.command}
                      </code>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.command)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1322] border border-slate-800 hover:border-slate-600 text-[11px] font-mono text-[#94A3B8] hover:text-white cursor-pointer"
                      >
                        {copiedCmd === item.command ? (
                          <>
                            <Check className="w-3 h-3 text-[#A3E635]" />
                            <span className="text-[#A3E635]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      {item.terminalExecutable && (
                        <button
                          type="button"
                          onClick={() => handleRunInTerminal(item.terminalExecutable!)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                        >
                          <TerminalIcon className="w-3 h-3" />
                          <span>Run</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Kali Toolkit Matrix (inspired by ./toolkit --list) */}
        <div className="rounded-2xl bg-[#0B1322] border border-slate-800 overflow-hidden">
          <div className="px-5 py-3 bg-[#070D17] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-[#22D3EE]">
              ┌──(brian㉿kali-sec-ops)-[~] └─$ ./toolkit --list
            </span>
            <span className="text-[#94A3B8]">
              22 tools &amp; protocols organized by domain
            </span>
          </div>
          <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TOOLKIT_GROUPS.map((group) => (
              <div key={group.label} className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#A3E635]">
                  {group.label}
                </h3>
                <p className="text-xs sm:text-sm font-mono text-slate-300 leading-relaxed">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
