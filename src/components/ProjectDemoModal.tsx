import React, { useState, useEffect } from 'react';
import { 
  X, 
  Terminal, 
  Play, 
  Pause, 
  RefreshCw, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Lock, 
  Network, 
  ExternalLink,
  Code2
} from 'lucide-react';
import { motion } from 'motion/react';
import { ProjectItem } from '../types';
import { ElectricBorder } from './ElectricBorder';

interface ProjectDemoModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectDemoModal: React.FC<ProjectDemoModalProps> = ({ project, onClose }) => {
  if (!project) return null;

  // Packet analyzer state
  const [isCapturing, setIsCapturing] = useState(true);
  const [packetCount, setPacketCount] = useState(14820);
  const [packets, setPackets] = useState([
    { id: 1, proto: 'TCP', src: '192.168.1.104:54320', dst: '104.244.42.1:443', flags: '[SYN, ACK]', len: 64, info: 'TLS Handshake Client Hello' },
    { id: 2, proto: 'UDP', src: '192.168.1.104:61200', dst: '1.1.1.1:53', flags: '[-]', len: 78, info: 'DNS Standard Query A sec-ops.net' },
    { id: 3, proto: 'TCP', src: '104.244.42.1:443', dst: '192.168.1.104:54320', flags: '[ACK]', len: 1420, info: 'Application Data (TLS_AES_256_GCM_SHA384)' },
    { id: 4, proto: 'ICMP', src: '192.168.1.1', dst: '192.168.1.104', flags: '[-]', len: 84, info: 'Echo (ping) reply id=0x0042 seq=1 ttl=64' },
  ]);

  // Port scanner state
  const [scanTarget, setScanTarget] = useState('192.168.1.105');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState([
    { port: 22, service: 'SSH', state: 'OPEN', banner: 'OpenSSH 9.2p1 Debian', vuln: 'None (Hardened Key Auth)' },
    { port: 80, service: 'HTTP', state: 'OPEN', banner: 'nginx/1.24.0', vuln: 'Missing HSTS header (Low)' },
    { port: 443, service: 'HTTPS', state: 'OPEN', banner: 'nginx/1.24.0 (TLS 1.3)', vuln: 'Clean (A+ Grade)' },
    { port: 3306, service: 'MySQL', state: 'FILTERED', banner: 'MySQL 8.0.35', vuln: 'Firewall Protected / No External' },
    { port: 8080, service: 'HTTP-Proxy', state: 'CLOSED', banner: 'Connection Refused', vuln: 'Clean' },
  ]);

  // Auth system state
  const [rawPassword, setRawPassword] = useState('SuperSecretPass_2026!');
  const [csrfToken, setCsrfToken] = useState('c9a81f8e43d9b0105ef29486c7104b2a8d');
  const [authStatus, setAuthStatus] = useState<'idle' | 'testing' | 'success' | 'blocked'>('idle');
  const [simulateTamperedCsrf, setSimulateTamperedCsrf] = useState(false);

  // IDS state
  const [idsAlerts, setIdsAlerts] = useState([
    { id: 1, time: '05:24:12', level: 'HIGH', src: '198.51.100.82', desc: 'Stealth TCP Xmas Scan Detected (FPU flags set)', action: 'iptables -A INPUT -s 198.51.100.82 -j DROP' },
    { id: 2, time: '05:24:45', level: 'CRITICAL', src: '203.0.113.19', desc: 'SYN Flood: 4,200 syn/sec rate exceeded threshold', action: 'Blacklisted & Dropped via kernel rule' },
    { id: 3, time: '05:25:02', level: 'INFO', src: '192.168.1.50', desc: 'Standard internal SMB handshake verified', action: 'PASS' },
  ]);

  // Simulated live packet capture
  useEffect(() => {
    if (!isCapturing || project.demoType !== 'packet-analyzer') return;

    const interval = setInterval(() => {
      setPacketCount((prev) => prev + Math.floor(Math.random() * 25) + 10);

      const protos = ['TCP', 'UDP', 'ICMP', 'DNS'];
      const randomProto = protos[Math.floor(Math.random() * protos.length)];
      const randomPort = Math.floor(Math.random() * 40000) + 1024;

      const newPacket = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        proto: randomProto,
        src: `192.168.1.${Math.floor(Math.random() * 200)}:${randomPort}`,
        dst: `172.217.${Math.floor(Math.random() * 20)}.${Math.floor(Math.random() * 200)}:443`,
        flags: randomProto === 'TCP' ? '[ACK, PSH]' : '[-]',
        len: Math.floor(Math.random() * 1200) + 54,
        info: randomProto === 'TCP' ? 'Encrypted Stream Data' : 'Standard Datagram Transaction',
      };

      setPackets((prev) => [newPacket, ...prev.slice(0, 4)]);
    }, 1400);

    return () => clearInterval(interval);
  }, [isCapturing, project.demoType]);

  const handleRunPortScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 1500);
  };

  const handleTestAuth = (tampered: boolean) => {
    setAuthStatus('testing');
    setTimeout(() => {
      if (tampered) {
        setAuthStatus('blocked');
      } else {
        setAuthStatus('success');
      }
    }, 700);
  };

  const handleTriggerIdsSimulation = () => {
    const attacks = [
      { level: 'CRITICAL', desc: 'Abusive Nmap SYN Stealth Sweep on ports 1-1024', src: `198.51.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}` },
      { level: 'HIGH', desc: 'Unauthorized SSH Brute-Force (30 attempts/sec)', src: `203.0.113.${Math.floor(Math.random()*255)}` },
    ];
    const picked = attacks[Math.floor(Math.random() * attacks.length)];
    const newAlert = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      time: new Date().toLocaleTimeString(),
      level: picked.level,
      src: picked.src,
      desc: picked.desc,
      action: `iptables -I INPUT 1 -s ${picked.src} -j DROP [ISOLATED]`,
    };
    setIdsAlerts((prev) => [newAlert, ...prev.slice(0, 5)]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-3xl w-full max-h-[92vh] flex flex-col"
      >
        <ElectricBorder color="#00F0FF" speed={1.1} chaos={0.12} borderRadius={16}>
          <div className="bg-[#0F172A] border border-cyan-500/40 rounded-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden font-mono text-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cyan-500/20 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-cyan-400 font-bold uppercase">{project.category}</span>
                <span className="text-slate-600">•</span>
                <span className="text-xs text-emerald-400">{project.statusBadge}</span>
              </div>
              <h3 className="text-lg font-bold text-white font-mono">
                {project.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Architecture Summary */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
            <span className="text-cyan-400 font-bold block mb-1">SYSTEM ARCHITECTURE</span>
            <p className="text-slate-300 font-sans leading-relaxed">
              {project.architectureDetails}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.techStack.map((tech, idx) => (
                <span key={`${tech}-${idx}`} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[11px] text-cyan-300 font-mono">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Simulation Panel Based on Project Type */}
          <div className="border border-cyan-500/30 rounded-xl bg-slate-950/90 overflow-hidden shadow-inner">
            <div className="px-4 py-2.5 bg-slate-900/90 border-b border-cyan-500/20 flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                LIVE INTERACTIVE SIMULATION LAB
              </span>
              <span className="text-slate-400 text-[11px]">BENCHMARK_ENV: OK</span>
            </div>

            <div className="p-4">
              {/* DEMO 1: Java Multithreaded Network Packet Analyzer */}
              {project.demoType === 'packet-analyzer' && (
                <div className="space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <div>
                      <span className="text-slate-400 block text-[10px]">CONCURRENT WORKER POOL</span>
                      <span className="text-white font-bold">8 Dedicated Threads (Producer-Consumer)</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">TOTAL DISSECTED PACKETS</span>
                      <span className="text-cyan-400 font-bold">{packetCount.toLocaleString()} frames</span>
                    </div>
                    <button
                      onClick={() => setIsCapturing(!isCapturing)}
                      className={`px-3 py-1.5 rounded font-mono font-bold flex items-center gap-1.5 cursor-pointer ${
                        isCapturing ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {isCapturing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isCapturing ? 'Pause Sniffer' : 'Resume Sniffer'}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <span className="text-slate-400 text-[11px] block">REAL-TIME PACKET BUFFER DUMP:</span>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto font-mono text-[11px]">
                      {packets.map((pkt) => (
                        <div key={pkt.id} className="p-2 rounded bg-slate-900/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1 hover:border-cyan-500/30">
                          <div className="flex items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              pkt.proto === 'TCP' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' :
                              pkt.proto === 'UDP' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                              'bg-amber-950 text-amber-400 border border-amber-800'
                            }`}>
                              {pkt.proto}
                            </span>
                            <span className="text-slate-300">{pkt.src} &rarr; {pkt.dst}</span>
                          </div>
                          <div className="text-slate-400 text-[10px]">
                            <span className="text-teal-300 mr-2">{pkt.flags}</span>
                            <span>{pkt.len} bytes</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* DEMO 2: Python Automated Web Vulnerability & Port Scanner */}
              {project.demoType === 'port-scanner' && (
                <div className="space-y-4 text-xs">
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <div className="relative w-full">
                      <span className="absolute left-3 top-2 text-slate-500 font-mono">target://</span>
                      <input
                        type="text"
                        value={scanTarget}
                        onChange={(e) => setScanTarget(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 pl-20 pr-3 py-1.5 rounded font-mono text-xs text-white focus:outline-none focus:border-cyan-400"
                        placeholder="IP or Hostname"
                      />
                    </div>
                    <button
                      onClick={handleRunPortScan}
                      disabled={isScanning}
                      className="w-full sm:w-auto shrink-0 px-4 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                      <span>{isScanning ? 'Scanning...' : 'Execute Audit'}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-slate-400 text-[11px] block">AUDIT RESULTS & BANNER ANALYSIS:</span>
                    <div className="border border-slate-800 rounded-lg overflow-hidden">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                          <tr>
                            <th className="p-2">PORT</th>
                            <th className="p-2">SERVICE</th>
                            <th className="p-2">STATE</th>
                            <th className="p-2">BANNER / CVE CHECK</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-mono">
                          {scanResults.map((res) => (
                            <tr key={res.port} className="hover:bg-slate-900/50">
                              <td className="p-2 font-bold text-cyan-400">{res.port}/tcp</td>
                              <td className="p-2 text-slate-300">{res.service}</td>
                              <td className="p-2">
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                  res.state === 'OPEN' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                                  res.state === 'FILTERED' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                                  'bg-rose-950 text-rose-400 border border-rose-800'
                                }`}>
                                  {res.state}
                                </span>
                              </td>
                              <td className="p-2 text-slate-400 text-[10px]">
                                <span className="text-slate-200">{res.banner}</span>
                                <span className="text-emerald-400 block text-[9px]">{res.vuln}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* DEMO 3: PHP Secure Enterprise Authentication System */}
              {project.demoType === 'auth-system' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px] mb-1">ARGON2ID HASH GENERATION</span>
                      <span className="text-slate-400 text-[10px] block">Raw Input:</span>
                      <span className="text-cyan-300 font-mono text-[11px] block truncate">{rawPassword}</span>
                      <span className="text-slate-400 text-[10px] block mt-1">Derived Argon2id Hash:</span>
                      <span className="text-emerald-400 font-mono text-[10px] block truncate">
                        $argon2id$v=19$m=65536,t=4,p=2$Z...$8uW7kQ...
                      </span>
                    </div>

                    <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                      <span className="text-slate-400 block text-[10px] mb-1">ANTI-CSRF NONCE CHECK</span>
                      <span className="text-slate-400 text-[10px] block">Session Token:</span>
                      <span className="text-slate-300 font-mono text-[10px] block truncate">{csrfToken}</span>
                      <span className="text-slate-400 text-[10px] block mt-1">Status:</span>
                      <span className="text-emerald-400 font-bold text-[11px]">Strict hash_equals() Validated</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 items-center justify-between bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTestAuth(false)}
                        className="px-3 py-1.5 rounded bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-colors cursor-pointer"
                      >
                        Submit Valid Auth Request
                      </button>
                      <button
                        onClick={() => handleTestAuth(true)}
                        className="px-3 py-1.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs hover:bg-rose-500/30 transition-colors cursor-pointer"
                      >
                        Simulate Tampered CSRF Attack
                      </button>
                    </div>

                    {authStatus === 'success' && (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> 200 OK: Authenticated Session Created
                      </span>
                    )}
                    {authStatus === 'blocked' && (
                      <span className="text-rose-400 font-bold flex items-center gap-1">
                        <ShieldAlert className="w-4 h-4" /> 403 FORBIDDEN: CSRF Mismatch Blocked
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* DEMO 4: Custom Intrusion Detection Script */}
              {project.demoType === 'intrusion-detection' && (
                <div className="space-y-4 text-xs">
                  <div className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <div>
                      <span className="text-slate-400 block text-[10px]">IDS ENGINE KERNEL</span>
                      <span className="text-emerald-400 font-bold">Linux Raw Sockets + iptables Auto-Defense</span>
                    </div>
                    <button
                      onClick={handleTriggerIdsSimulation}
                      className="px-3 py-1.5 bg-rose-500 hover:bg-rose-400 text-white font-bold rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Simulate Threat Attack</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-slate-400 text-[11px] block">SECURITY EVENT & ISOLATION LOG:</span>
                    <div className="space-y-1.5 font-mono text-[11px]">
                      {idsAlerts.map((alert) => (
                        <div 
                          key={alert.id}
                          className="p-2.5 rounded bg-slate-900 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                alert.level === 'CRITICAL' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                                alert.level === 'HIGH' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                                'bg-cyan-950 text-cyan-400 border border-cyan-800'
                              }`}>
                                [{alert.level}]
                              </span>
                              <span className="text-slate-400 text-[10px]">{alert.time}</span>
                              <span className="text-slate-200 font-semibold">{alert.src}</span>
                            </div>
                            <p className="text-slate-300 text-[11px]">{alert.desc}</p>
                          </div>
                          <div className="bg-slate-950 px-2 py-1 rounded border border-slate-800 text-[10px] text-emerald-400 shrink-0 font-mono">
                            {alert.action}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Key Features Breakdown */}
          <div>
            <span className="text-cyan-400 font-mono text-xs font-bold block mb-2">KEY PRODUCTION FEATURES:</span>
            <ul className="space-y-1.5 text-xs text-slate-300 font-sans">
              {project.keyFeatures.map((feat, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Source Code Snippet */}
          {project.codeSnippet && (
            <div>
              <span className="text-slate-400 font-mono text-xs block mb-1">REPRESENTATIVE CORE SNIPPET:</span>
              <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
                <code>{project.codeSnippet}</code>
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-slate-300 hover:text-cyan-400 transition-colors"
          >
            <Code2 className="w-4 h-4" />
            <span>View Source on GitHub</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold transition-colors cursor-pointer"
          >
            Close Lab View
          </button>
        </div>
        </div>
        </ElectricBorder>
      </motion.div>
    </div>
  );
};
