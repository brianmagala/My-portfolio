import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  Trash2, 
  CornerDownLeft, 
  CheckCircle2, 
  Send
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  DEVELOPER_INFO,
  SKILL_CATEGORIES,
  TERMINAL_WELCOME_MESSAGE,
  TERMINAL_HELP,
} from '../data/portfolioData';
import { CertificateItem, LabItem, ProjectItem, TerminalEntry } from '../types';
import { useLabs } from '../context/LabsContext';
import { useCertificates } from '../context/CertificatesContext';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectsContext';
import { useSiteConfig } from '../context/SiteConfigContext';

const KNOWN_COMMANDS = [
  'help',
  'labs',
  'lab',
  'projects',
  'certs',
  'cat',
  'ping',
  'ls',
  'grep',
  'head',
  'wc',
  'traceroute',
  'tracepath',
  'curl',
  'dig',
  'ps',
  'uptime',
  'free',
  'history',
  'nmap',
  'tcpdump',
  'iptables',
  'nikto',
  'skills',
  'about',
  'contact',
  'whoami',
  'pwd',
  'uname',
  'id',
  'ip',
  'scan',
  'grid',
  'matrix',
  'status',
  'date',
  'echo',
  'clear',
  'sudo',
  'su',
  'exit',
  'logout',
];

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getProjectSlug(project: ProjectItem): string {
  return project.id ? toSlug(project.id) : toSlug(project.title);
}

function getCertSlug(cert: CertificateItem): string {
  return cert.id ? toSlug(cert.id) : toSlug(cert.title);
}

function resolveTargetIp(host: string): string {
  const clean = host.trim().toLowerCase();
  if (clean === 'localhost' || clean === '127.0.0.1') return '127.0.0.1';
  if (
    clean === 'sec-ops.local' ||
    clean === 'kali-sec-ops' ||
    clean === 'server' ||
    clean === '10.10.14.22'
  ) {
    return '10.10.14.22';
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(clean)) return clean;

  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  const octet3 = (hash % 200) + 10;
  const octet4 = ((hash >>> 8) % 240) + 10;
  return `104.21.${octet3}.${octet4}`;
}

export const TerminalWidget: React.FC = () => {
  const { labs } = useLabs();
  const { certificates } = useCertificates();
  const { isAdmin } = useAuth();
  const { projects } = useProjects();
  const { siteConfig } = useSiteConfig();
  const [isRootShell, setIsRootShell] = useState(false);
  const shellPrompt = isRootShell
    ? 'root@kali-sec-ops:/root#'
    : isAdmin
    ? 'brian@kali-sec-ops:~#'
    : 'guest@kali-sec-ops:~$';

  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: 'init-1',
      command: 'sys-init',
      output: TERMINAL_WELCOME_MESSAGE,
      type: 'system',
      timestamp: '05:24:00',
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyPointer, setHistoryPointer] = useState<number>(-1);
  const [isMatrixMode, setIsMatrixMode] = useState(false);
  const [showHiredModal, setShowHiredModal] = useState(false);

  const terminalBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const executeCommandRef = useRef<(cmdStr: string) => void>(() => {});
  const activeTimersRef = useRef<number[]>([]);
  const hasMountedHistoryRef = useRef(false);

  const clearScheduledTimers = useCallback(() => {
    activeTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    activeTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  // Auto-scroll only inside the terminal container (never yank the page viewport)
  useEffect(() => {
    if (!hasMountedHistoryRef.current) {
      hasMountedHistoryRef.current = true;
      return;
    }
    const container = terminalBodyRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [history]);

  const formatLabInterpretation = useCallback((lab: LabItem): string[] => [
    `====================================================================`,
    `[KALI_LAB_INTERPRETER] // ${lab.title.toUpperCase()}`,
    `====================================================================`,
    `• SLUG:        /labs/${lab.slug}`,
    `• CATEGORY:    ${lab.category}  |  DIFFICULTY: ${lab.difficulty}  |  STATUS: ${lab.status.toUpperCase()}`,
    `• ENVIRONMENT: ${lab.environment}`,
    `• TOOLCHAIN:   ${lab.tools.join(', ')}`,
    ``,
    `[MISSION OBJECTIVE]`,
    `  ${lab.objective}`,
    ``,
    `[KALI EXECUTION SEQUENCE]`,
    ...lab.commands.map((cmd, index) => `  ${index + 1}. $ ${cmd}`),
    ``,
    `[FINDINGS & REMEDIATION]`,
    `  ${lab.findings}`,
    `--------------------------------------------------------------------`,
    `Tip: Run "sudo nmap 10.10.14.22", "sudo tcpdump", or "ping sec-ops.local" to inspect telemetry.`,
  ], []);

  const formatProjectSpec = useCallback((project: ProjectItem): string[] => {
    const slug = getProjectSlug(project);
    const snippetLines = project.codeSnippet
      ? project.codeSnippet.split('\n').slice(0, 6).map((line) => `  ${line}`)
      : [];

    return [
      `====================================================================`,
      `[PROJECT_SPEC] // ${project.title.toUpperCase()}`,
      `====================================================================`,
      `• FILE:        /projects/${slug}.md`,
      `• CATEGORY:    ${project.category}  |  STATUS: ${project.statusBadge}`,
      `• METRICS:     ${project.metrics}`,
      `• TECH STACK:  ${project.techStack.join(', ')}`,
      ``,
      `[DESCRIPTION]`,
      `  ${project.description}`,
      ``,
      `[ARCHITECTURE]`,
      `  ${project.architectureDetails}`,
      ``,
      `[KEY FEATURES]`,
      ...project.keyFeatures.map((feat) => `  • ${feat}`),
      ...(snippetLines.length > 0
        ? [``, `[SOURCE EXCERPT]`, ...snippetLines]
        : []),
      `--------------------------------------------------------------------`,
      `Repository: ${project.githubUrl}`,
    ];
  }, []);

  const formatCertificateSpec = useCallback((cert: CertificateItem): string[] => [
    `====================================================================`,
    `[CERT_RECORD] // ${cert.title.toUpperCase()}`,
    `====================================================================`,
    `• FILE:        /certs/${getCertSlug(cert)}.cert`,
    `• ISSUER:      ${cert.issuer}`,
    `• CREDENTIAL:  ${cert.credentialId || 'Verified Track'}  |  DATE: ${cert.issuedDate || cert.status}`,
    ...(cert.verifyUrl ? [`• VERIFY URL:  ${cert.verifyUrl}`] : []),
    ``,
    `[OPERATOR NOTES]`,
    `  ${cert.notes || 'Active cybersecurity certification & lab track.'}`,
    `--------------------------------------------------------------------`,
  ], []);

  const findLabByQuery = useCallback(
    (queryStr: string): LabItem | undefined => {
      const normalized = queryStr
        .trim()
        .toLowerCase()
        .replace(/^\/?labs\//, '')
        .replace(/\.(lab|md|txt)$/i, '');
      if (!normalized) return undefined;
      return (
        labs.find((l) => l.slug.toLowerCase() === normalized) ||
        labs.find((l) => l.slug.toLowerCase().includes(normalized)) ||
        labs.find((l) => l.title.toLowerCase().includes(normalized))
      );
    },
    [labs]
  );

  const findProjectByQuery = useCallback(
    (queryStr: string): ProjectItem | undefined => {
      const normalized = queryStr
        .trim()
        .toLowerCase()
        .replace(/^\/?projects\//, '')
        .replace(/\.(md|txt|spec|py|java|php|jar)$/i, '');
      if (!normalized) return undefined;

      const aliasMap: Record<string, string> = {
        ids_engine: 'cyber-intrusion-detection',
        scanner: 'python-vulnerability-scanner',
        'packet-analyzer': 'java-packet-analyzer',
        'auth-system': 'php-secure-auth',
      };
      const targetKey = aliasMap[normalized] || normalized;

      return (
        projects.find((p) => getProjectSlug(p) === targetKey) ||
        projects.find((p) => p.id.toLowerCase() === targetKey) ||
        projects.find((p) => getProjectSlug(p).includes(targetKey)) ||
        projects.find((p) => p.title.toLowerCase().includes(targetKey)) ||
        projects.find((p) =>
          p.techStack.some((t) => t.toLowerCase() === targetKey)
        )
      );
    },
    [projects]
  );

  const findCertByQuery = useCallback(
    (queryStr: string): CertificateItem | undefined => {
      const normalized = queryStr
        .trim()
        .toLowerCase()
        .replace(/^\/?certs\//, '')
        .replace(/\.(cert|md|txt)$/i, '');
      if (!normalized) return undefined;
      return (
        certificates.find((c) => getCertSlug(c) === normalized) ||
        certificates.find((c) => c.id.toLowerCase() === normalized) ||
        certificates.find((c) => getCertSlug(c).includes(normalized)) ||
        certificates.find((c) => c.title.toLowerCase().includes(normalized)) ||
        certificates.find((c) => c.issuer.toLowerCase().includes(normalized))
      );
    },
    [certificates]
  );

  const resolveVirtualFile = useCallback(
    (
      rawTarget: string
    ): { lines: string[]; type: TerminalEntry['type']; label: string } | null => {
      const target = rawTarget.trim().replace(/^\.\//, '');
      const lower = target.toLowerCase();

      if (!target) return null;

      if (lower === 'about.txt' || lower === 'about') {
        return {
          type: 'output',
          label: 'about.txt',
          lines: [
            '=== OPERATOR PROFILE: ABOUT.TXT ===',
            `Name:           ${DEVELOPER_INFO.name}`,
            `Title:          ${siteConfig.operatorTitle}`,
            `Location:       ${siteConfig.location}`,
            `Availability:   ${siteConfig.availability}`,
            `System Status:  ${siteConfig.systemStatus}`,
            `Specialties:    ${siteConfig.specializations.join(', ')}`,
            '',
            `Bio: ${siteConfig.bio}`,
            `Philosophy: "${siteConfig.philosophy}"`,
          ],
        };
      }

      if (lower === 'contact.pgp' || lower === 'contact.txt') {
        return {
          type: 'output',
          label: 'contact.pgp',
          lines: [
            '=== SECURE TRANSMISSION CHANNELS: CONTACT.PGP ===',
            `Email:           ${siteConfig.contactEmail}`,
            `GitHub:          ${siteConfig.githubUrl}`,
            `LinkedIn:        ${siteConfig.linkedinUrl}`,
            `TryHackMe:       ${siteConfig.tryhackmeUrl}`,
            `PGP Fingerprint: ${DEVELOPER_INFO.pgpFingerprint}`,
          ],
        };
      }

      if (lower.includes('resume')) {
        return {
          type: 'output',
          label: 'resume.txt',
          lines: [
            '=== EXECUTIVE SUMMARY: RESUME.TXT ===',
            `Candidate: ${DEVELOPER_INFO.name}`,
            `Specialization: ${siteConfig.operatorTitle}`,
            'Expertise: High-concurrency Java sockets, Python security scripts, hardened PHP MVC',
            'Core Stack: Java 17, Python 3, PHP 8, MySQL, Linux, Wireshark, iptables, Tailwind CSS',
            'Education & Training: Software Engineering & Network Security Operations',
            'To download the complete signed PDF resume, use the "Resume" button in the navbar!',
          ],
        };
      }

      if (lower.includes('readme')) {
        return {
          type: 'output',
          label: 'readme.md',
          lines: [
            '=== KALI SEC-OPS WORKSPACE // README.MD ===',
            'Welcome to Semakula Brian Magala’s interactive portfolio shell.',
            'Visitors may freely inspect projects ("ls /projects", "cat /projects/<slug>"),',
            'test network latency ("ping sec-ops.local"), search ("grep <term>"), or interpret labs.',
            'Type "sudo help" to list all supported Kali & Linux utilities.',
          ],
        };
      }

      if (lower.startsWith('/labs/') || lower.startsWith('labs/')) {
        const matchedLab = findLabByQuery(target);
        if (matchedLab) {
          return {
            type: 'success',
            label: `/labs/${matchedLab.slug}`,
            lines: formatLabInterpretation(matchedLab),
          };
        }
        return null;
      }

      if (lower.startsWith('/projects/') || lower.startsWith('projects/')) {
        const matchedProject = findProjectByQuery(target);
        if (matchedProject) {
          return {
            type: 'success',
            label: `/projects/${getProjectSlug(matchedProject)}.md`,
            lines: formatProjectSpec(matchedProject),
          };
        }
        return null;
      }

      if (lower.startsWith('/certs/') || lower.startsWith('certs/')) {
        const matchedCert = findCertByQuery(target);
        if (matchedCert) {
          return {
            type: 'success',
            label: `/certs/${getCertSlug(matchedCert)}.cert`,
            lines: formatCertificateSpec(matchedCert),
          };
        }
        return null;
      }

      // Direct match fallback across projects, labs, then certs
      const matchedProject = findProjectByQuery(target);
      if (matchedProject) {
        return {
          type: 'success',
          label: `/projects/${getProjectSlug(matchedProject)}.md`,
          lines: formatProjectSpec(matchedProject),
        };
      }

      const matchedLab = findLabByQuery(target);
      if (matchedLab) {
        return {
          type: 'success',
          label: `/labs/${matchedLab.slug}`,
          lines: formatLabInterpretation(matchedLab),
        };
      }

      const matchedCert = findCertByQuery(target);
      if (matchedCert) {
        return {
          type: 'success',
          label: `/certs/${getCertSlug(matchedCert)}.cert`,
          lines: formatCertificateSpec(matchedCert),
        };
      }

      return null;
    },
    [
      findCertByQuery,
      findLabByQuery,
      findProjectByQuery,
      formatCertificateSpec,
      formatLabInterpretation,
      formatProjectSpec,
      siteConfig,
    ]
  );

  const runSimulatedPing = useCallback(
    (rawArgs: string[], rawCommand: string, timestamp: string) => {
      let count = 4;
      let targetHost = 'sec-ops.local';

      for (let i = 0; i < rawArgs.length; i += 1) {
        const token = rawArgs[i];
        if (token === '-c' && rawArgs[i + 1]) {
          const parsed = Number.parseInt(rawArgs[i + 1], 10);
          if (Number.isFinite(parsed) && parsed >= 1) {
            count = Math.min(6, parsed);
          }
          i += 1;
        } else if (/^-c\d+$/.test(token)) {
          const parsed = Number.parseInt(token.slice(2), 10);
          if (Number.isFinite(parsed) && parsed >= 1) {
            count = Math.min(6, parsed);
          }
        } else if (!token.startsWith('-')) {
          targetHost = token;
        }
      }

      const targetIp = resolveTargetIp(targetHost);
      const isLoopback = targetIp === '127.0.0.1';
      const baseRtt = isLoopback ? 0.42 : targetIp === '10.10.14.22' ? 12.6 : 24.8;
      const ttl = isLoopback ? 64 : targetIp === '10.10.14.22' ? 58 : 54;
      const entryId = `ping-${Date.now()}-${Math.random()}`;
      const startLine = `PING ${targetHost} (${targetIp}) 56(84) bytes of data.`;

      setHistory((prev) => [
        ...prev,
        {
          id: entryId,
          command: rawCommand,
          output: [startLine, '  [probing ICMP echo path...]'],
          type: 'system',
          timestamp,
        },
      ]);

      const rtts: number[] = [];
      for (let seq = 1; seq <= count; seq += 1) {
        const jitter = isLoopback
          ? (Math.random() - 0.5) * 0.14
          : (Math.random() - 0.4) * 4.8;
        const rtt = Number(Math.max(0.18, baseRtt + jitter).toFixed(2));
        rtts.push(rtt);
      }

      rtts.forEach((rtt, idx) => {
        const seq = idx + 1;
        const timerId = window.setTimeout(() => {
          const replyLines = rtts
            .slice(0, seq)
            .map(
              (sample, sIdx) =>
                `64 bytes from ${targetHost} (${targetIp}): icmp_seq=${sIdx + 1} ttl=${ttl} time=${sample.toFixed(2)} ms`
            );

          const isLast = seq === count;
          let finalLines = [startLine, ...replyLines];

          if (isLast) {
            const min = Math.min(...rtts);
            const max = Math.max(...rtts);
            const avg = rtts.reduce((sum, v) => sum + v, 0) / rtts.length;
            const variance =
              rtts.reduce((sum, v) => sum + (v - avg) ** 2, 0) / rtts.length;
            const mdev = Math.sqrt(variance);
            const totalTimeMs = Math.round(count * 260 + rtts.reduce((a, b) => a + b, 0));

            finalLines = [
              startLine,
              ...replyLines,
              '',
              `--- ${targetHost} ping statistics ---`,
              `${count} packets transmitted, ${count} received, 0% packet loss, time ${totalTimeMs}ms`,
              `rtt min/avg/max/mdev = ${min.toFixed(3)}/${avg.toFixed(3)}/${max.toFixed(3)}/${mdev.toFixed(3)} ms`,
            ];
          } else {
            finalLines.push('  [awaiting next ICMP echo reply...]');
          }

          setHistory((prev) =>
            prev.map((item) =>
              item.id === entryId
                ? {
                    ...item,
                    output: finalLines,
                    type: isLast ? 'success' : 'system',
                  }
                : item
            )
          );
        }, seq * 260);

        activeTimersRef.current.push(timerId);
      });
    },
    []
  );

  const executeCommand = useCallback(
    (cmdStr: string) => {
      const trimmed = cmdStr.trim();
      if (!trimmed) return;

      setCommandHistory((prev) => [...prev, trimmed]);
      setHistoryPointer(-1);

      const commandPrompt = shellPrompt;
      const now = new Date().toLocaleTimeString();
      const parts = trimmed.split(/\s+/);
      const firstToken = parts[0].toLowerCase();
      const firstArgs = parts.slice(1);

      let outputResult: string | string[] = '';
      let outputType: TerminalEntry['type'] = 'output';

      let effectiveCommand = firstToken;
      let args = firstArgs;
      let usedSudo = false;

      if (firstToken === 'sudo') {
        usedSudo = true;
        if (firstArgs.length === 0) {
          setHistory((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              command: trimmed,
              prompt: commandPrompt,
              output: [
                'usage: sudo <command>',
                'Try: "sudo su", "sudo help", "sudo labs", "sudo lab syn-flood-ids", "sudo nmap 10.10.14.22", "sudo tcpdump", "sudo iptables -L", "sudo -l", or "sudo hire".',
              ],
              type: 'system',
              timestamp: now,
            },
          ]);
          setInputVal('');
          return;
        }
        effectiveCommand = firstArgs[0].toLowerCase();
        args = firstArgs.slice(1);
      }

      const hasElevatedPrivs = usedSudo || isRootShell;

      if (usedSudo && effectiveCommand === '-l') {
        outputType = 'system';
        outputResult = isRootShell
          ? [
              'Matching Defaults entries for root on kali-sec-ops:',
              '    env_reset, secure_path=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
              '',
              'User root may run the following commands on kali-sec-ops:',
              '    (ALL : ALL) NOPASSWD: ALL',
              '    Note: Simulated browser sandbox root shell (Firestore admin writes require Firebase Auth).',
            ]
          : isAdmin
          ? [
              'Matching Defaults entries for brian on kali-sec-ops:',
              '    env_reset, mail_badpass, secure_path=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin',
              '',
              'User brian (Main Admin — brianmagala80@gmail.com) may run:',
              '    (ALL : ALL) NOPASSWD: ALL',
              '    UI Privileges: Add/Edit/Delete Labs, Modify Profile Avatar',
            ]
          : [
              'Matching Defaults entries for guest on kali-sec-ops:',
              '    env_reset, sandbox_readonly, seccomp_filter',
              '',
              'User guest may run the following commands on kali-sec-ops:',
              '    (root) NOPASSWD: /usr/bin/su, /usr/bin/help, /usr/bin/labs, /usr/bin/lab',
              '    (root) NOPASSWD: /usr/bin/nmap, /usr/sbin/tcpdump, /usr/sbin/iptables, /usr/bin/nikto',
              '    (root) NOPASSWD: /usr/bin/ping, /usr/bin/traceroute, /usr/local/bin/hire',
            ];
      } else if (usedSudo && (effectiveCommand === '-i' || effectiveCommand === '-s')) {
        setIsRootShell(true);
        outputType = 'success';
        outputResult = [
          `[sudo] sandbox elevation: ${isAdmin ? 'brian' : 'guest'} -> root (uid=0)`,
          'root@kali-sec-ops:/root# Interactive root sandbox shell initialized.',
          'Note: Browser sandbox elevation only; Firestore admin data remains protected by Firebase Auth.',
          'Type "whoami", "id", "pwd", or "exit" to return to standard user shell.',
        ];
      } else if (
        usedSudo &&
        ['rm', 'chmod', 'chown', 'passwd', 'useradd', 'dd', 'mkfs'].includes(
          effectiveCommand
        )
      ) {
        outputType = 'error';
        outputResult = isAdmin
          ? `kali-sec-ops: '${trimmed}' blocked in browser shell. Use the Admin UI controls to manage labs or profile settings.`
          : `[sudo] permission denied for ${isRootShell ? 'root (sandbox)' : 'guest'}: destructive filesystem commands are disabled in the browser sandbox.`;
      } else {
        switch (effectiveCommand) {
          case 'su': {
            const targetUser = args.find((a) => a !== '-' && !a.startsWith('-'))?.toLowerCase();
            if (targetUser && targetUser !== 'root') {
              if (targetUser === 'guest' || (targetUser === 'brian' && isAdmin)) {
                setIsRootShell(false);
                outputType = 'system';
                outputResult = `Switched shell session to ${targetUser}.`;
              } else {
                outputType = 'error';
                outputResult = `su: user ${targetUser} does not exist or requires admin sign-in.`;
              }
            } else if (hasElevatedPrivs) {
              if (isRootShell) {
                outputType = 'system';
                outputResult = 'Already running in root sandbox shell (uid=0). Type "exit" to drop privileges.';
              } else {
                setIsRootShell(true);
                outputType = 'success';
                outputResult = [
                  `[sudo] sandbox elevation: ${isAdmin ? 'brian' : 'guest'} -> root (uid=0)`,
                  'root@kali-sec-ops:/root# Interactive root sandbox shell initialized.',
                  'Note: Browser sandbox elevation only; Firestore admin data remains protected by Firebase Auth.',
                  'Type "whoami", "id", "pwd", or "exit" to return to standard user shell.',
                ];
              }
            } else {
              outputType = 'error';
              outputResult = `su: Authentication failure. Run "sudo su" to elevate the sandbox shell.`;
            }
            break;
          }

          case 'exit':
          case 'logout':
            if (isRootShell) {
              setIsRootShell(false);
              outputType = 'system';
              outputResult = [
                'exit',
                `Returned to ${isAdmin ? 'brian@kali-sec-ops' : 'guest@kali-sec-ops'} standard shell.`,
              ];
            } else {
              outputType = 'system';
              outputResult = 'Standard browser sandbox shell remains active. Type "clear" to reset output.';
            }
            break;

          case 'help':
          case 'man':
            outputResult = TERMINAL_HELP;
            break;

          case 'clear':
            clearScheduledTimers();
            setHistory([]);
            setInputVal('');
            return;

          case 'ping':
            runSimulatedPing(args, trimmed, now);
            setInputVal('');
            return;

          case 'traceroute':
          case 'tracepath': {
            const targetHost =
              args.find((a) => !a.startsWith('-')) || 'sec-ops.local';
            const targetIp = resolveTargetIp(targetHost);
            outputType = 'system';
            outputResult = [
              `traceroute to ${targetHost} (${targetIp}), 30 hops max, 60 byte packets`,
              ` 1  gw-sandbox.kali-sec-ops (10.10.14.1)  0.842 ms  0.911 ms  0.794 ms`,
              ` 2  fw-iptables-edge.sec-ops (172.16.0.1)  3.410 ms  3.285 ms  3.512 ms`,
              ` 3  core-transit-lon.net (198.51.100.14)  8.914 ms  9.102 ms  8.840 ms`,
              ` 4  edge-tls-proxy.sec-ops (104.21.18.2)  11.622 ms  11.490 ms  11.805 ms`,
              ` 5  ${targetHost} (${targetIp})  12.941 ms  12.718 ms  13.104 ms`,
            ];
            break;
          }

          case 'labs':
            outputType = 'system';
            if (labs.length === 0) {
              outputResult = 'No published labs found in current repository.';
            } else {
              outputResult = [
                '=== PUBLISHED KALI SECURITY LABS ===',
                ...labs.map(
                  (lab, idx) =>
                    `${idx + 1}. [${lab.status.toUpperCase()}] /labs/${lab.slug} — ${lab.title} (${lab.difficulty} | ${lab.category})`
                ),
                '',
                'Interpret any lab with: "sudo lab <slug>" or "cat /labs/<slug>"',
              ];
            }
            break;

          case 'lab': {
            const queryText = args.join(' ').trim();
            if (!queryText) {
              outputType = 'system';
              outputResult = [
                'usage: lab <slug> or sudo lab <slug>',
                `Available slugs: ${labs.map((l) => l.slug).join(', ')}`,
              ];
              break;
            }
            const matchedLab = findLabByQuery(queryText);
            if (matchedLab) {
              outputType = 'success';
              outputResult = formatLabInterpretation(matchedLab);
            } else {
              outputType = 'error';
              outputResult = [
                `lab: '${queryText}' not found.`,
                `Available slugs: ${labs.map((l) => l.slug).join(', ')}`,
              ];
            }
            break;
          }

          case 'nmap': {
            const target =
              args.find((a) => !a.startsWith('-')) || '10.10.14.22';
            outputType = 'system';
            outputResult = [
              `Starting Nmap 7.95 ( https://nmap.org ) at ${now} UTC`,
              `Nmap scan report for ${target}`,
              `Host is up (0.0042s latency).`,
              `Not shown: 996 closed tcp ports (reset)`,
              `PORT     STATE    SERVICE    VERSION`,
              `22/tcp   open     ssh        OpenSSH 9.6p1 Debian (protocol 2.0)`,
              `80/tcp   open     http       nginx 1.24.0 (TLS redirect enforced)`,
              `443/tcp  open     ssl/https  nginx 1.24.0 (TLSv1.3 / AEAD)`,
              `8080/tcp filtered http-proxy`,
              `Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel:6.8`,
              `Nmap done: 1 IP address (1 host up) scanned in 1.84 seconds`,
            ];
            break;
          }

          case 'tcpdump':
          case 'tshark':
            outputType = 'system';
            outputResult = [
              `tcpdump: verbose output suppressed, use -v[v]... for full protocol decode`,
              `listening on eth0, link-type EN10MB (Ethernet), snapshot length 262144 bytes`,
              `14:22:01.104812 IP 10.10.14.88.51422 > 10.10.14.22.443: Flags [S], seq 381920142, win 64240, length 0`,
              `14:22:01.104998 IP 10.10.14.22.443 > 10.10.14.88.51422: Flags [S.], seq 91204111, ack 381920143, win 65160`,
              `14:22:01.106219 IP 10.10.14.99.49152 > 10.10.14.22.53: 48211+ TXT? aGVsbG8ta2FsaS1leGZpbA==.c2.lab.local. (68)`,
              `[IDS ALERT] High-entropy DNS TXT beacon flagged -> see "sudo lab pcap-dns-exfil"`,
              `4 packets captured, 4 packets received by filter, 0 packets dropped by kernel`,
            ];
            break;

          case 'iptables':
          case 'ufw':
            outputType = 'system';
            outputResult = [
              `Chain INPUT (policy DROP 142 packets, 8520 bytes)`,
              `num  pkts bytes target     prot opt in     out     source               destination`,
              `1    8412 1.2M  ACCEPT     all  --  lo     *       0.0.0.0/0            0.0.0.0/0`,
              `2    4920 680K  ACCEPT     all  --  *      *       0.0.0.0/0            0.0.0.0/0    ctstate RELATED,ESTABLISHED`,
              `3     118 7080  DROP       tcp  --  eth0   *       192.168.56.104       0.0.0.0/0    /* IDS_AUTO_QUARANTINE: SYN_FLOOD */`,
              `4    2140 128K  ACCEPT     tcp  --  eth0   *       0.0.0.0/0            0.0.0.0/0    tcp dpt:443`,
              ``,
              `Related lab: "sudo lab syn-flood-ids"`,
            ];
            break;

          case 'nikto':
          case 'gobuster':
            outputType = 'system';
            outputResult = [
              `- Nikto v2.5.0 // Kali Sec-Ops Web Auditor`,
              `+ Target Hostname: auth.sec-ops.local (Port 443 / TLSv1.3)`,
              `+ Strict-Transport-Security: max-age=63072000; includeSubDomains`,
              `+ X-Frame-Options: SAMEORIGIN`,
              `+ Content-Security-Policy: active & verified`,
              `+ Argon2id + constant-time anti-CSRF token verification: PASS`,
              `Related lab: "sudo lab argon2-csrf-audit"`,
            ];
            break;

          case 'curl': {
            const urlArg =
              args.find((a) => !a.startsWith('-')) || 'https://sec-ops.local';
            outputType = 'system';
            outputResult = [
              `HTTP/2 200 OK`,
              `server: nginx/1.24.0 (Kali-Hardened)`,
              `content-type: text/html; charset=utf-8`,
              `strict-transport-security: max-age=63072000; includeSubDomains; preload`,
              `x-frame-options: SAMEORIGIN`,
              `x-content-type-options: nosniff`,
              `referrer-policy: strict-origin-when-cross-origin`,
              `x-target-origin: ${urlArg}`,
            ];
            break;
          }

          case 'dig':
          case 'nslookup': {
            const domain =
              args.find((a) => !a.startsWith('-')) || 'sec-ops.local';
            const resolvedIp = resolveTargetIp(domain);
            outputType = 'system';
            outputResult = [
              `; <<>> DiG 9.18.28-1-Debian <<>> ${domain}`,
              `;; QUESTION SECTION:`,
              `;${domain}.                  IN      A`,
              `;; ANSWER SECTION:`,
              `${domain}.           300     IN      A       ${resolvedIp}`,
              `${domain}.           300     IN      TXT     "v=spf1 include:_secops.brianmagala.dev ~all"`,
              `;; Query time: 4 msec`,
              `;; SERVER: 10.10.14.1#53(10.10.14.1) (UDP)`,
            ];
            break;
          }

          case 'ls':
          case 'll': {
            const isLong =
              effectiveCommand === 'll' ||
              args.some((a) => a.startsWith('-') && a.includes('l'));
            const pathArg = args.find((a) => !a.startsWith('-'))?.toLowerCase() || '';
            const owner = isRootShell ? 'root' : isAdmin ? 'brian' : 'guest';

            if (pathArg.includes('project')) {
              if (projects.length === 0) {
                outputResult = 'total 0';
              } else if (isLong) {
                outputResult = [
                  `total ${projects.length * 4}`,
                  ...projects.map((p) => {
                    const slug = getProjectSlug(p);
                    return `-r--r--r-- 1 ${owner} sec-ops  4.2K ${slug}.md   # [${p.category}] ${p.title}`;
                  }),
                ];
              } else {
                outputResult = projects.map(
                  (p) => `${getProjectSlug(p)}.md   [${p.category}]`
                );
              }
            } else if (pathArg.includes('lab')) {
              if (labs.length === 0) {
                outputResult = 'total 0';
              } else if (isLong) {
                outputResult = [
                  `total ${labs.length * 4}`,
                  ...labs.map(
                    (l) =>
                      `-r--r--r-- 1 ${owner} sec-ops  3.8K ${l.slug}.lab   # [${l.difficulty}] ${l.title}`
                  ),
                ];
              } else {
                outputResult = labs.map((l) => `${l.slug}.lab   [${l.difficulty}]`);
              }
            } else if (pathArg.includes('cert')) {
              if (certificates.length === 0) {
                outputResult = 'total 0';
              } else if (isLong) {
                outputResult = [
                  `total ${certificates.length * 4}`,
                  ...certificates.map(
                    (c) =>
                      `-r--r--r-- 1 ${owner} sec-ops  2.1K ${getCertSlug(c)}.cert   # [${c.issuer}] ${c.title}`
                  ),
                ];
              } else {
                outputResult = certificates.map(
                  (c) => `${getCertSlug(c)}.cert   [${c.issuer}]`
                );
              }
            } else if (isLong) {
              outputResult = [
                'total 48',
                `drwxr-xr-x 2 ${owner} sec-ops 4096 certs/`,
                `drwxr-xr-x 2 ${owner} sec-ops 4096 labs/`,
                `drwxr-xr-x 2 ${owner} sec-ops 4096 projects/`,
                `-rw-r--r-- 1 ${owner} sec-ops 1280 about.txt`,
                `-rw-r--r-- 1 ${owner} sec-ops  640 contact.pgp`,
                `-rw-r--r-- 1 ${owner} sec-ops  920 readme.md`,
                `-rw-r--r-- 1 ${owner} sec-ops 2048 resume.txt`,
                `-rwxr-xr-x 1 ${owner} sec-ops 8192 ids_engine.py`,
                `-rwxr-xr-x 1 ${owner} sec-ops 6420 scanner.py`,
                `-rwxr-xr-x 1 ${owner} sec-ops 14.2K packet-analyzer.jar`,
              ];
            } else {
              outputResult = [
                'certs/       labs/        projects/    about.txt    contact.pgp',
                'readme.md    resume.txt   ids_engine.py  scanner.py   packet-analyzer.jar',
              ];
            }
            break;
          }

          case 'cat': {
            const targetFile = args.join(' ').trim();
            if (!targetFile) {
              outputType = 'system';
              outputResult = [
                'usage: cat <file>',
                'Examples:',
                ...projects
                  .slice(0, 2)
                  .map((p) => `  cat /projects/${getProjectSlug(p)}.md`),
                '  cat /labs/syn-flood-ids',
                '  cat about.txt',
                '  cat resume.txt',
              ];
              break;
            }

            const cleanLower = targetFile.toLowerCase().replace(/\/+$/, '');
            if (cleanLower === 'projects' || cleanLower === '/projects') {
              outputType = 'system';
              outputResult = [
                'cat: /projects: Is a directory. Try one of:',
                ...projects.map((p) => `  cat /projects/${getProjectSlug(p)}.md`),
              ];
              break;
            }
            if (cleanLower === 'labs' || cleanLower === '/labs') {
              outputType = 'system';
              outputResult = [
                'cat: /labs: Is a directory. Try one of:',
                ...labs.map((l) => `  cat /labs/${l.slug}`),
              ];
              break;
            }
            if (cleanLower === 'certs' || cleanLower === '/certs') {
              outputType = 'system';
              outputResult = [
                'cat: /certs: Is a directory. Try one of:',
                ...certificates.map((c) => `  cat /certs/${getCertSlug(c)}.cert`),
              ];
              break;
            }

            const resolved = resolveVirtualFile(targetFile);
            if (resolved) {
              outputType = resolved.type;
              outputResult = resolved.lines;
            } else {
              outputType = 'error';
              outputResult = [
                `cat: ${targetFile}: No such file or directory.`,
                `Tip: Run "ls /projects" or try "cat /projects/${projects[0] ? getProjectSlug(projects[0]) : 'java-packet-analyzer'}.md"`,
              ];
            }
            break;
          }

          case 'head': {
            let lineLimit = 8;
            let fileArg = '';
            for (let i = 0; i < args.length; i += 1) {
              if (args[i] === '-n' && args[i + 1]) {
                const parsed = Number.parseInt(args[i + 1], 10);
                if (Number.isFinite(parsed) && parsed > 0) {
                  lineLimit = Math.min(30, parsed);
                }
                i += 1;
              } else if (!args[i].startsWith('-')) {
                fileArg = args[i];
              }
            }
            const resolved = resolveVirtualFile(fileArg);
            if (!fileArg) {
              outputType = 'error';
              outputResult = 'usage: head [-n lines] <file>';
            } else if (resolved) {
              outputType = resolved.type;
              outputResult = resolved.lines.slice(0, lineLimit);
            } else {
              outputType = 'error';
              outputResult = `head: cannot open '${fileArg}' for reading: No such file`;
            }
            break;
          }

          case 'wc': {
            const fileArg = args.find((a) => !a.startsWith('-')) || '';
            const resolved = resolveVirtualFile(fileArg);
            if (!fileArg) {
              outputType = 'error';
              outputResult = 'usage: wc <file>';
            } else if (resolved) {
              const lineCount = resolved.lines.length;
              const wordCount = resolved.lines
                .join(' ')
                .trim()
                .split(/\s+/)
                .filter(Boolean).length;
              const byteCount = resolved.lines.join('\n').length;
              outputResult = ` ${lineCount}  ${wordCount} ${byteCount} ${resolved.label}`;
            } else {
              outputType = 'error';
              outputResult = `wc: ${fileArg}: No such file or directory`;
            }
            break;
          }

          case 'grep': {
            const pattern = args.filter((a) => !a.startsWith('-')).join(' ').trim();
            if (!pattern) {
              outputType = 'error';
              outputResult = 'usage: grep <pattern>  (e.g. "grep Wireshark" or "grep Java")';
              break;
            }
            const needle = pattern.toLowerCase();
            const matches: string[] = [];

            projects.forEach((p) => {
              const slug = getProjectSlug(p);
              const fields = [p.title, p.category, p.description, ...p.techStack];
              fields.forEach((field) => {
                if (field.toLowerCase().includes(needle)) {
                  matches.push(`/projects/${slug}.md: ${field}`);
                }
              });
            });

            labs.forEach((l) => {
              const fields = [l.title, l.category, l.objective, ...l.tools];
              fields.forEach((field) => {
                if (field.toLowerCase().includes(needle)) {
                  matches.push(`/labs/${l.slug}.lab: ${field}`);
                }
              });
            });

            certificates.forEach((c) => {
              const fields = [c.title, c.issuer, c.notes || ''];
              fields.forEach((field) => {
                if (field && field.toLowerCase().includes(needle)) {
                  matches.push(`/certs/${getCertSlug(c)}.cert: ${field}`);
                }
              });
            });

            SKILL_CATEGORIES.forEach((cat) => {
              cat.skills.forEach((skill) => {
                if (
                  skill.name.toLowerCase().includes(needle) ||
                  skill.description.toLowerCase().includes(needle)
                ) {
                  matches.push(`skills.db: [${skill.name} · ${skill.level}] ${skill.description}`);
                }
              });
            });

            if (matches.length === 0) {
              outputType = 'system';
              outputResult = `grep: no matches found for '${pattern}'`;
            } else {
              const uniqueMatches = Array.from(new Set(matches)).slice(0, 14);
              outputType = 'success';
              outputResult = [
                `=== GREP MATCHES FOR "${pattern}" (${uniqueMatches.length}${matches.length > 14 ? '+' : ''}) ===`,
                ...uniqueMatches,
              ];
            }
            break;
          }

          case 'ps':
            outputType = 'system';
            outputResult = [
              'USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND',
              'root         1  0.0  0.1  22540  4120 ?        Ss   05:24   0:01 /sbin/init',
              'root       312  0.3  1.4 184220 28410 ?        Ssl  05:24   0:14 python3 /opt/sec/ids_engine.py --daemon',
              'root       408  0.1  0.8  96410 16200 ?        Ss   05:24   0:03 nginx: master process /usr/sbin/nginx',
              'root       519  0.2  2.1 412040 42100 ?        Sl   05:24   0:09 java -jar /opt/sec/packet-analyzer.jar',
              `${isRootShell ? 'root' : isAdmin ? 'brian' : 'guest'}     842  0.0  0.3  14820  5410 pts/0    Rs+  ${now.slice(0, 5)}   0:00 zsh`,
            ];
            break;

          case 'uptime':
            outputResult = ` ${now} up 42 days, 11:14,  1 user,  load average: 0.14, 0.18, 0.12`;
            break;

          case 'free':
            outputResult = [
              '               total        used        free      shared  buff/cache   available',
              'Mem:           16Gi       3.2Gi       9.8Gi       142Mi       3.0Gi      12.4Gi',
              'Swap:         2.0Gi          0B       2.0Gi',
            ];
            break;

          case 'history':
            outputResult =
              commandHistory.length === 0
                ? '  1  sys-init'
                : commandHistory.map(
                    (cmd, idx) => `  ${String(idx + 1).padStart(2, ' ')}  ${cmd}`
                  );
            break;

          case 'pwd':
            outputResult = isRootShell
              ? '/root'
              : isAdmin
              ? '/root/kali-sec-ops'
              : '/home/guest/kali-sec-ops';
            break;

          case 'uname':
            outputResult =
              'Linux kali-sec-ops 6.8.0-kali3-amd64 #1 SMP PREEMPT_DYNAMIC Kali 6.8.9-1kali2 x86_64 GNU/Linux';
            break;

          case 'id':
            outputResult = isRootShell
              ? 'uid=0(root) gid=0(root) groups=0(root),27(sudo),1337(sec-sandbox)'
              : isAdmin
              ? 'uid=0(brian) gid=0(sec-ops) groups=0(root),27(sudo),1000(admin)'
              : 'uid=1000(guest) gid=1000(visitor) groups=1000(visitor),1337(sec-sandbox)';
            break;

          case 'ip':
          case 'ifconfig':
            outputResult = [
              '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN',
              '    inet 127.0.0.1/8 scope host lo',
              '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP',
              '    inet 10.10.14.12/24 brd 10.10.14.255 scope global eth0',
              '3: tun0: <POINTOPOINT,MULTICAST,NOARP,UP,LOWER_UP> mtu 1500 state UNKNOWN',
              '    inet 10.8.0.4/24 scope global tun0',
            ];
            break;

          case 'skills':
            outputResult = [
              '=== BRIAN SEMAKULA MAGALA // TECHNICAL CAPABILITIES ===',
              ...SKILL_CATEGORIES.map(
                (cat) =>
                  `• ${cat.title.toUpperCase()}: ${cat.skills
                    .map((s) => `${s.name} (${s.level})`)
                    .join(', ')}`
              ),
              'Note: Experience labels reflect verified hands-on practice (Learning, Developing, Practicing, Demonstrated).',
            ];
            break;

          case 'projects':
            outputResult = [
              '=== ACTIVE PRODUCTION REPOSITORIES ===',
              ...projects.map(
                (p, idx) =>
                  `${idx + 1}. [${p.category}] ${p.title} (${p.metrics}) -> /projects/${getProjectSlug(p)}.md`
              ),
              'Tip: Run "cat /projects/<slug>.md" for full description & architecture!',
            ];
            break;

          case 'certs':
          case 'certificates':
            outputType = 'success';
            if (certificates.length === 0) {
              outputResult = 'No published certificates found.';
            } else {
              outputResult = [
                '=== VERIFIED CERTIFICATES & ACTIVE TRAINING NOTES ===',
                ...certificates.flatMap((c, idx) => [
                  `${idx + 1}. [${c.issuer.toUpperCase()}] ${c.title} (${c.issuedDate || c.status})`,
                  ...(c.notes ? [`   Notes: ${c.notes}`] : []),
                ]),
              ];
            }
            break;

          case 'about':
            outputResult = [
              `OPERATOR: ${DEVELOPER_INFO.name}`,
              `TITLE: ${siteConfig.operatorTitle}`,
              `LOCATION: ${siteConfig.location}`,
              `AVAILABILITY: ${siteConfig.availability}`,
              `PHILOSOPHY: "${siteConfig.philosophy}"`,
            ];
            break;

          case 'hire':
            if (hasElevatedPrivs) {
              outputType = 'success';
              outputResult = [
                '===========================================================',
                '>>> [ROOT PRIVILEGES GRANTED: FAST-TRACK HIRE UNLOCKED] <<<',
                '===========================================================',
                `Candidate: ${DEVELOPER_INFO.name}`,
                `Status: ${siteConfig.availability}`,
                `Direct Contact: ${siteConfig.contactEmail}`,
                'Opening direct contact details...',
              ];
              setShowHiredModal(true);
            } else {
              outputType = 'error';
              outputResult = `hire: permission denied. Run 'sudo su' or 'sudo hire' to unlock fast-track recruiter access.`;
            }
            break;

          case 'whoami':
            outputResult = isRootShell
              ? 'root (simulated sandbox root shell — UID 0; type "exit" to drop)'
              : isAdmin
              ? 'brian (Main Admin — brianmagala80@gmail.com) [CLEARANCE: FULL]'
              : 'guest@kali-sec-ops [UID: 1000, ROLE: Read-Only Visitor Sandbox]';
            break;

          case 'scan':
            outputType = 'system';
            outputResult = [
              'Initiating automated system perimeter scan...',
              '[✓] Port 443/TLS 1.3: Secure Cipher Suites (TLS_AES_256_GCM_SHA384)',
              '[✓] Content-Security-Policy: Strict-Transport-Security verified',
              '[✓] X-Frame-Options: SAMEORIGIN enforced',
              '[✓] CSRF Defense: Cryptographic token validation active',
              'AUDIT VERDICT: Host environment fortified against automated exploits.',
            ];
            break;

          case 'grid':
          case 'dotgrid':
            outputType = 'system';
            outputResult = [
              '=== REACT BITS // DOTGRID TELEMETRY ===',
              '• Architecture: Physics-based GSAP kinetic canvas with InertiaPlugin',
              '• Telemetry: Interactive proximity repulsion with variable shockwaves',
              '• Status: Deployed in Hero background and Defense Grid Matrix sandbox',
              '• Hint: Click anywhere on the grid to propagate radial kinetic shockwaves!',
            ];
            break;

          case 'matrix':
            setIsMatrixMode((prev) => !prev);
            outputResult = isMatrixMode
              ? 'Digital rain mode deactivated.'
              : 'Digital rain mode activated. Welcome to the construct.';
            break;

          case 'status':
            outputResult = [
              `SYSTEM UPTIME: 99.98%`,
              `DEFENSE ENGINE: ${siteConfig.systemStatus}`,
              `ACTIVE LABS LOADED: ${labs.length}`,
              `PROJECTS PUBLISHED: ${projects.length}`,
              `FIREWALL: iptables Active Filtering Enabled`,
            ];
            break;

          case 'contact':
            outputResult = [
              `DIRECT TRANSMISSION CHANNEL:`,
              `Email: ${siteConfig.contactEmail}`,
              `GitHub: ${siteConfig.githubUrl}`,
              `LinkedIn: ${siteConfig.linkedinUrl}`,
              `PGP Fingerprint: ${DEVELOPER_INFO.pgpFingerprint}`,
            ];
            break;

          case 'echo':
            outputResult = args.join(' ');
            break;

          case 'date':
            outputResult = new Date().toUTCString();
            break;

          default:
            outputType = 'error';
            outputResult = `zsh: command not found: ${trimmed}. Type "sudo help" or "labs" for Kali operations.`;
            break;
        }
      }

      const newEntry: TerminalEntry = {
        id: `${Date.now()}-${Math.random()}`,
        command: trimmed,
        prompt: commandPrompt,
        output: outputResult,
        type: outputType,
        timestamp: now,
      };

      setHistory((prev) => [...prev, newEntry]);
      setInputVal('');
    },
    [
      certificates,
      clearScheduledTimers,
      commandHistory,
      findLabByQuery,
      formatLabInterpretation,
      isAdmin,
      isMatrixMode,
      isRootShell,
      labs,
      projects,
      resolveVirtualFile,
      runSimulatedPing,
      shellPrompt,
      siteConfig,
    ]
  );

  useEffect(() => {
    executeCommandRef.current = executeCommand;
  }, [executeCommand]);

  useEffect(() => {
    const handleRunCommand = (event: Event) => {
      const customEvent = event as CustomEvent<{ command?: string }>;
      const cmd = customEvent.detail?.command;
      if (cmd) {
        executeCommandRef.current(cmd);
      }
    };
    window.addEventListener('kali-run-command', handleRunCommand);
    return () => window.removeEventListener('kali-run-command', handleRunCommand);
  }, []);

  const autocompleteCandidates = useMemo(
    () => [
      ...projects.map((p) => `/projects/${getProjectSlug(p)}.md`),
      ...labs.map((l) => `/labs/${l.slug}`),
      ...certificates.map((c) => `/certs/${getCertSlug(c)}.cert`),
      'about.txt',
      'contact.pgp',
      'readme.md',
      'resume.txt',
      'sec-ops.local',
      '10.10.14.22',
    ],
    [certificates, labs, projects]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(inputVal);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const raw = inputVal;
      const endsWithSpace = /\s$/.test(raw);
      const tokens = raw.trim().split(/\s+/).filter(Boolean);

      if (tokens.length === 0) return;

      if (tokens.length === 1 && !endsWithSpace) {
        const prefix = tokens[0].toLowerCase();
        const cmdMatch = KNOWN_COMMANDS.find((c) => c.startsWith(prefix));
        if (cmdMatch) {
          setInputVal(`${cmdMatch} `);
        }
      } else {
        const lastToken = endsWithSpace ? '' : tokens[tokens.length - 1].toLowerCase();
        const pathMatch = autocompleteCandidates.find((candidate) =>
          candidate.toLowerCase().startsWith(lastToken)
        );
        if (pathMatch) {
          const prefixTokens = endsWithSpace ? tokens : tokens.slice(0, -1);
          setInputVal(`${[...prefixTokens, pathMatch].join(' ')}`);
        }
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const nextPointer =
          historyPointer === -1
            ? commandHistory.length - 1
            : Math.max(0, historyPointer - 1);
        setHistoryPointer(nextPointer);
        setInputVal(commandHistory[nextPointer] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyPointer !== -1) {
        const nextPointer = historyPointer + 1;
        if (nextPointer < commandHistory.length) {
          setHistoryPointer(nextPointer);
          setInputVal(commandHistory[nextPointer]);
        } else {
          setHistoryPointer(-1);
          setInputVal('');
        }
      }
    }
  };

  const featuredProjectCmd = projects[0]
    ? `cat /projects/${getProjectSlug(projects[0])}.md`
    : 'cat /projects/java-packet-analyzer.md';

  const quickCommands = [
    'sudo help',
    isRootShell ? 'exit' : 'sudo su',
    'ls /projects',
    featuredProjectCmd,
    'ping sec-ops.local',
    'labs',
    'sudo lab syn-flood-ids',
    'sudo nmap 10.10.14.22',
    'sudo hire',
    'clear',
  ];

  return (
    <section id="terminal" className="fx-section py-20 relative bg-[#080E19] border-t border-slate-800/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col items-center text-center mb-10"
        >
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#22D3EE] mb-2">
            Interactive Shell
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight mb-3">
            Security Operations <span className="text-[#A3E635]">Terminal</span>
          </h2>
          <p className="text-[#94A3B8] max-w-xl text-sm sm:text-base">
            Inspect projects, security labs, and capabilities with familiar Linux commands (<code className="text-[#22D3EE] font-mono">cat</code>, <code className="text-[#22D3EE] font-mono">ping</code>, <code className="text-[#22D3EE] font-mono">grep</code>, <code className="text-[#22D3EE] font-mono">ls</code>) and <code className="text-[#A3E635] font-mono">sudo</code> tools.
          </p>
        </motion.div>

        {/* Terminal Window Container */}
        <motion.div 
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className={`fx-card rounded-2xl border ${
            isMatrixMode
              ? 'border-[#A3E635]/60 shadow-[0_12px_40px_rgba(163,230,53,0.12)]'
              : 'border-slate-800 shadow-[0_16px_44px_rgba(4,9,18,0.65)]'
          } bg-[#0D1728] overflow-hidden flex flex-col`}
        >
          {/* Terminal Window Header Bar */}
          <div className="px-4 py-3 bg-[#080E19] border-b border-slate-800 flex items-center justify-between select-none">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#A3E635]/80 inline-block" />
              <span className="ml-2 text-xs font-mono text-[#94A3B8] hidden sm:inline">
                zsh — {shellPrompt}
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#111F33] border border-slate-700/80 text-[#22D3EE]"
                title="Press Ctrl+K anywhere to jump & focus terminal"
              >
                Ctrl+K
              </span>
              <button
                onClick={() => {
                  clearScheduledTimers();
                  setHistory([]);
                }}
                title="Clear terminal output"
                aria-label="Clear terminal output"
                className="p-1.5 rounded text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#111F33] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <span
                className={`px-2 py-0.5 rounded text-[11px] bg-[#111F33] border ${
                  isRootShell
                    ? 'border-rose-500/40 text-rose-400'
                    : 'border-[#A3E635]/25 text-[#A3E635]'
                }`}
              >
                {isRootShell ? 'root@kali' : 'Kali Sandbox'}
              </span>
            </div>
          </div>

          {/* Terminal Output Body */}
          <div 
            ref={terminalBodyRef}
            onClick={() => inputRef.current?.focus()}
            className={`p-4 sm:p-5 font-mono text-xs sm:text-sm h-80 sm:h-96 overflow-y-auto cursor-text bg-[#09101D] ${
              isMatrixMode ? 'text-[#A3E635]' : 'text-slate-200'
            }`}
          >
            <div className="space-y-3">
              {history.map((entry) => {
                const entryPrompt = entry.prompt ?? shellPrompt;
                const isRootPrompt = entryPrompt.startsWith('root@');
                return (
                  <div key={entry.id} className="space-y-1">
                    {entry.type !== 'system' && (
                      <div className="flex items-center gap-2 text-[#22D3EE] font-semibold">
                        <span className={isRootPrompt ? 'text-rose-400' : 'text-[#A3E635]'}>
                          {entryPrompt}
                        </span>
                        <span className="break-all">{entry.command}</span>
                      </div>
                    )}

                    <div className={`leading-relaxed ${
                      entry.type === 'error' ? 'text-rose-400' :
                      entry.type === 'success' ? 'text-[#A3E635]' :
                      entry.type === 'system' ? 'text-[#22D3EE]/90' :
                      'text-[#94A3B8]'
                    }`}>
                      {Array.isArray(entry.output) ? (
                        entry.output.map((line, idx) => (
                          <div key={idx} className="whitespace-pre-wrap">
                            {line}
                          </div>
                        ))
                      ) : (
                        <div className="whitespace-pre-wrap">{entry.output}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Prompt Input */}
            <div className="flex items-center gap-2 mt-4 pt-2.5 border-t border-slate-800/80">
              <span
                className={`${
                  isRootShell ? 'text-rose-400' : 'text-[#A3E635]'
                } font-semibold shrink-0 font-mono text-xs sm:text-sm`}
              >
                {shellPrompt}
              </span>
              <input
                ref={inputRef}
                id="terminal-cli-input"
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type command ('sudo help', 'cat /projects/...', 'ping sec-ops.local', 'grep Python')..."
                className="w-full bg-transparent text-[#F8FAFC] font-mono text-xs sm:text-sm focus:outline-none placeholder:text-slate-600"
                autoComplete="off"
                spellCheck="false"
              />
              <button
                onClick={() => executeCommand(inputVal)}
                className="shrink-0 p-1.5 rounded-md bg-[#A3E635]/15 text-[#A3E635] hover:bg-[#A3E635] hover:text-[#080E19] transition-colors cursor-pointer"
                title="Execute command"
                aria-label="Execute command"
              >
                <CornerDownLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick-Command Suggestion Chips Bar */}
          <div className="px-4 py-2.5 bg-[#080E19] border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-[#94A3B8] text-[11px]">Quick commands:</span>
            {quickCommands.map((qCmd, idx) => (
              <button
                key={`${qCmd}-${idx}`}
                onClick={() => executeCommand(qCmd)}
                className="px-2.5 py-1 rounded-md bg-[#111F33] border border-slate-700/80 text-[#94A3B8] hover:text-[#A3E635] hover:border-[#A3E635]/50 transition-colors text-[11px] whitespace-nowrap cursor-pointer"
              >
                {qCmd}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Modal for `sudo hire` */}
        {showHiredModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080E19]/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#111F33] border border-[#A3E635]/40 rounded-2xl max-w-md w-full p-6 shadow-2xl relative text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-[#A3E635]/15 border border-[#A3E635]/40 mx-auto flex items-center justify-center text-[#A3E635] mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <h3 className="text-xl font-bold text-[#F8FAFC] mb-1">
                Direct Contact Unlocked
              </h3>
              <p className="text-xs text-[#A3E635] font-mono mb-4">
                Priority Recruiter & Collaboration Info
              </p>

              <p className="text-sm text-[#94A3B8] leading-relaxed mb-6">
                Brian Semakula Magala is open to cybersecurity internships, security laboratory collaborations, and entry-level engineering opportunities.
              </p>

              <div className="bg-[#0D1728] p-3.5 rounded-xl border border-slate-800 text-left text-xs mb-6 space-y-2.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Direct Email:</span>
                  <a href={`mailto:${siteConfig.contactEmail}`} className="text-[#22D3EE] font-semibold hover:underline break-all">
                    {siteConfig.contactEmail}
                  </a>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Availability:</span>
                  <span className="text-[#A3E635] font-semibold text-right">{siteConfig.availability}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#94A3B8]">Focus:</span>
                  <span className="text-[#F8FAFC] text-right">CS Student & Ethical Hacking</span>
                </div>
              </div>

              <div className="flex gap-3">
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Opportunity%20-%20Brian%20Semakula%20Magala`}
                  className="flex-1 py-2.5 rounded-lg bg-[#A3E635] text-[#080E19] font-semibold text-xs hover:bg-[#84CC16] transition-colors flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Email</span>
                </a>
                <button
                  onClick={() => setShowHiredModal(false)}
                  className="px-4 py-2.5 rounded-lg bg-[#0D1728] border border-slate-700 text-[#94A3B8] hover:text-[#F8FAFC] font-semibold text-xs transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}

      </div>
    </section>
  );
};
