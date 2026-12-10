import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Terminal as TerminalIcon,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';

type PracticeTab = 'quiz' | 'typing' | 'tips';

interface QuizQuestion {
  category: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

interface TypingPrompt {
  category: string;
  description: string;
  command: string;
}

interface FieldTip {
  id: string;
  topic: string;
  title: string;
  summary: string;
  snippet: string;
  terminalCommand?: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    category: 'Scanning & Nmap',
    question: 'Which Nmap flag performs a stealth TCP SYN scan without completing the full three-way handshake?',
    options: ['-sT', '-sS', '-sU', '-sn'],
    answerIndex: 1,
    explanation: '`-sS` sends only a SYN packet and resets after receiving SYN/ACK, making it faster and quieter than full `-sT` connect scans.',
  },
  {
    category: 'Packet Forensics',
    question: 'In Wireshark or TShark, which display filter isolates DNS TXT queries often inspected for covert tunneling?',
    options: ['dns.qry.type == 1', 'tcp.port == 53', 'dns.qry.type == 16', 'udp.length > 64'],
    answerIndex: 2,
    explanation: 'DNS resource record type 16 corresponds to TXT records, frequently monitored for high-entropy covert data exfiltration.',
  },
  {
    category: 'Linux Privilege Escalation',
    question: 'Which command safely locates files with the SUID permission bit set for least-privilege auditing?',
    options: [
      'chmod +s /usr/bin/*',
      'find / -perm -4000 2>/dev/null',
      'grep -rn suid /etc/passwd',
      'ls -la /var/log/auth.log',
    ],
    answerIndex: 1,
    explanation: 'Permission mode `4000` represents the SUID bit; redirecting stderr (`2>/dev/null`) suppresses unreadable directory noise.',
  },
  {
    category: 'Web Security & OWASP',
    question: 'Why does constant-time comparison (`hash_equals()`) matter when verifying CSRF or HMAC tokens?',
    options: [
      'It compresses session payload size in cookies',
      'It prevents attackers from measuring byte-by-byte timing side-channel leaks',
      'It automatically encrypts MySQL tables',
      'It replaces HTTPS certificates',
    ],
    answerIndex: 1,
    explanation: 'Standard string comparison stops at the first mismatched byte, leaking timing differences; constant-time checks inspect every byte equally.',
  },
  {
    category: 'Network Defense',
    question: 'What Linux kernel defense helps prevent SYN flood exhaustion without dropping legitimate TCP clients?',
    options: [
      'Disabling loopback interfaces',
      'Enabling net.ipv4.tcp_syncookies = 1 and stateful conntrack rules',
      'Opening all ephemeral UDP ports',
      'Turning off ARP resolution',
    ],
    answerIndex: 1,
    explanation: 'SYN cookies encode connection state inside the initial sequence number so half-open queues do not overflow under spoofed SYN floods.',
  },
  {
    category: 'Hardware & ICS',
    question: 'Which port is most commonly associated with unencrypted RTSP camera video streams on poorly segmented IP camera networks?',
    options: ['Port 22', 'Port 443', 'Port 554', 'Port 3306'],
    answerIndex: 2,
    explanation: 'Real Time Streaming Protocol (RTSP) defaults to TCP/UDP port 554 and should be isolated on dedicated surveillance VLANs.',
  },
  {
    category: 'Web Reconnaissance',
    question: 'Why do ethical hackers inspect `robots.txt` and `sitemap.xml` during passive reconnaissance?',
    options: [
      'They brute-force admin passwords automatically',
      'They reveal intentionally hidden or indexed application endpoints cleanly',
      'They bypass TLS 1.3 encryption',
      'They patch SQL injection vulnerabilities',
    ],
    answerIndex: 1,
    explanation: 'Reviewing public `robots.txt` and `sitemap.xml` maps application paths ethically without sending intrusive payloads.',
  },
  {
    category: 'Password Hashing',
    question: 'Which password hashing family is memory-hard and recommended by OWASP to resist GPU/ASIC brute-forcing?',
    options: ['MD5 with static salt', 'SHA-1', 'Argon2id', 'Base64 encoding'],
    answerIndex: 2,
    explanation: 'Argon2id combines memory-hardness and side-channel resistance, making large-scale parallel cracking dramatically more expensive.',
  },
];

const TYPING_PROMPTS: TypingPrompt[] = [
  {
    category: 'Recon & Scanning',
    description: 'Stealth SYN & service banner scan on isolated lab target',
    command: 'sudo nmap -sS -sV -p 1-1024 10.10.14.22',
  },
  {
    category: 'Packet Forensics',
    description: 'Filter DNS TXT queries inside a captured PCAP trace',
    command: 'tshark -r capture.pcap -Y "dns.qry.type == 16"',
  },
  {
    category: 'Host Firewalling',
    description: 'Inspect active Linux netfilter INPUT counters and rules',
    command: 'sudo iptables -L INPUT -n -v --line-numbers',
  },
  {
    category: 'Header Hardening',
    description: 'Audit strict HTTP transport and framing response headers',
    command: 'curl -I -s https://auth.sec-ops.local',
  },
  {
    category: 'Linux Audit',
    description: 'Check setuid binaries cleanly during host hardening review',
    command: 'find / -perm -4000 -type f 2>/dev/null',
  },
];

const FIELD_TIPS: FieldTip[] = [
  {
    id: 'tip-ctf-strings',
    topic: 'CTF Binary Triage',
    title: 'Inspect printable strings before opening heavy disassemblers',
    summary:
      'In introductory reverse-engineering challenges or firmware images, hardcoded endpoints, debug flags, and configuration paths frequently appear in plain ASCII.',
    snippet: 'strings -n 8 firmware_dump.bin | grep -iE "rtsp|admin|token|config"',
  },
  {
    id: 'tip-passive-recon',
    topic: 'Passive Recon',
    title: 'Check security headers & DNS records before running active scanners',
    summary:
      'Start every authorized web assessment by reading TLS headers, CSP policies, and TXT records so you map trust boundaries passively.',
    snippet: 'curl -I https://auth.sec-ops.local',
    terminalCommand: 'curl -I https://auth.sec-ops.local',
  },
  {
    id: 'tip-tcpdump-syn',
    topic: 'Packet Analysis',
    title: 'Filter pure TCP SYN frames with bitwise flags',
    summary:
      'When diagnosing port sweeps or SYN floods, matching `tcp[tcpflags] & tcp-syn != 0` surfaces connection initiation bursts without payload noise.',
    snippet: 'sudo tcpdump -i eth0 "tcp[tcpflags] & tcp-syn != 0" -nn',
    terminalCommand: 'sudo tcpdump',
  },
  {
    id: 'tip-iot-isolation',
    topic: 'Hardware & IP Cameras',
    title: 'Segment RTSP cameras and PLCs away from corporate workstations',
    summary:
      'Never expose ONVIF/RTSP streams or Modbus/TCP controllers directly to general office or public subnets; enforce dedicated VLANs and bastion ACLs.',
    snippet: 'sudo iptables -A FORWARD -s 192.168.50.0/24 -d 10.10.14.0/24 -j DROP',
    terminalCommand: 'sudo iptables -L',
  },
];

export const CyberPracticeHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PracticeTab>('quiz');

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Typing drill state
  const [promptIndex, setPromptIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [completedDrills, setCompletedDrills] = useState(0);
  const [lastWpm, setLastWpm] = useState<number | null>(null);
  const typingInputRef = useRef<HTMLInputElement>(null);

  // Field tip index
  const [tipIndex, setTipIndex] = useState(0);

  const currentQuestion = QUIZ_QUESTIONS[qIndex];
  const currentPrompt = TYPING_PROMPTS[promptIndex];
  const currentTip = FIELD_TIPS[tipIndex];

  const handleChooseOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    setAnsweredCount((c) => c + 1);
    if (idx === currentQuestion.answerIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= QUIZ_QUESTIONS.length) {
      setQuizFinished(true);
      return;
    }
    setQIndex((i) => i + 1);
    setSelectedOption(null);
  };

  const handleRestartQuiz = () => {
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnsweredCount(0);
    setQuizFinished(false);
  };

  // Live typing accuracy & WPM calculation
  const typingMetrics = useMemo(() => {
    const target = currentPrompt.command;
    if (!typedText.length) {
      return { accuracy: 100, wpm: lastWpm ?? 0, matchedChars: 0 };
    }
    let correct = 0;
    for (let i = 0; i < typedText.length; i += 1) {
      if (typedText[i] === target[i]) correct += 1;
    }
    const accuracy = Math.round((correct / typedText.length) * 100);
    const elapsedMin = startedAt
      ? Math.max(0.03, (Date.now() - startedAt) / 60000)
      : 0.05;
    const wpm = Math.round(correct / 5 / elapsedMin);
    return { accuracy, wpm, matchedChars: correct };
  }, [currentPrompt.command, lastWpm, startedAt, typedText]);

  useEffect(() => {
    if (typedText === currentPrompt.command) {
      const elapsedMin = startedAt
        ? Math.max(0.03, (Date.now() - startedAt) / 60000)
        : 0.05;
      const finalWpm = Math.round(currentPrompt.command.length / 5 / elapsedMin);
      setLastWpm(finalWpm);
      setCompletedDrills((c) => c + 1);
    }
  }, [currentPrompt.command, startedAt, typedText]);

  const handleTypingChange = (val: string) => {
    if (!startedAt && val.length > 0) {
      setStartedAt(Date.now());
    }
    setTypedText(val.slice(0, currentPrompt.command.length));
  };

  const handleNextDrill = () => {
    setPromptIndex((i) => (i + 1) % TYPING_PROMPTS.length);
    setTypedText('');
    setStartedAt(null);
    typingInputRef.current?.focus();
  };

  const handleResetDrill = () => {
    setTypedText('');
    setStartedAt(null);
    typingInputRef.current?.focus();
  };

  const handleRunTipCommand = (cmd: string) => {
    window.dispatchEvent(
      new CustomEvent('kali-run-command', { detail: { command: cmd } })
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
      id="practice"
      className="fx-section py-20 sm:py-24 bg-[#080E19] border-t border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-5"
        >
          <div className="max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#22D3EE]">
              Interactive Ethical Hacking Workbench
            </span>
            <h2 className="font-hud mt-2 text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
              Cyber Practice Hub
            </h2>
            <p className="mt-3 text-base text-[#94A3B8]">
              Test core security knowledge, sharpen Linux/Nmap command speed, or browse daily CTF and defensive field notes.
            </p>
          </div>

          {/* Interactive Mode Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B1322] border border-slate-800 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'quiz'
                  ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Security Quiz</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('typing')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'typing'
                  ? 'bg-[#22D3EE] text-[#080E19] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Command Speed Drill</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tips')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'tips'
                  ? 'bg-[#A3E635] text-[#080E19] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              <span>CTF &amp; Recon Tips</span>
            </button>
          </div>
        </motion.div>

        {/* TAB 1: CYBERSECURITY QUIZ */}
        {activeTab === 'quiz' && (
          <div className="rounded-2xl bg-[#0B1322] border border-slate-800 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80 text-xs font-mono">
              <span className="text-[#22D3EE]">
                {quizFinished
                  ? 'Assessment Complete'
                  : `Question ${qIndex + 1} of ${QUIZ_QUESTIONS.length} · ${currentQuestion.category}`}
              </span>
              <span className="text-[#A3E635] tabular-nums">
                Score: {score} / {answeredCount || QUIZ_QUESTIONS.length}
              </span>
            </div>

            {quizFinished ? (
              <div className="py-6 text-center space-y-4 max-w-lg mx-auto">
                <div className="font-hud text-4xl font-bold text-[#A3E635] tabular-nums">
                  {score} / {QUIZ_QUESTIONS.length}
                </div>
                <p className="text-sm text-[#94A3B8] leading-relaxed">
                  {score >= 7
                    ? 'Strong security foundations across packet forensics, scanning, and OWASP defense.'
                    : 'Good review session. Re-check the explanations or run the commands in the Kali terminal below.'}
                </p>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart Quiz</span>
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <h3 className="text-lg sm:text-xl font-bold text-[#F8FAFC] leading-snug">
                  {currentQuestion.question}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isRight = idx === currentQuestion.answerIndex;
                    const showResult = selectedOption !== null;

                    let styleClass =
                      'bg-[#070D17] border-slate-800 hover:border-[#22D3EE]/50 text-slate-200';
                    if (showResult && isRight) {
                      styleClass =
                        'bg-[#A3E635]/15 border-[#A3E635] text-[#A3E635]';
                    } else if (showResult && isPicked && !isRight) {
                      styleClass =
                        'bg-rose-950/50 border-rose-500 text-rose-200';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={showResult}
                        onClick={() => handleChooseOption(idx)}
                        className={`p-4 rounded-xl border text-left text-xs sm:text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                      >
                        <span className="font-mono leading-relaxed">{opt}</span>
                        {showResult && isRight && (
                          <CheckCircle2 className="w-4 h-4 text-[#A3E635] shrink-0" />
                        )}
                        {showResult && isPicked && !isRight && (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="p-4 rounded-xl bg-[#070D17] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      <strong className="text-[#22D3EE] font-mono mr-1.5">Note:</strong>
                      {currentQuestion.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <span>
                        {qIndex + 1 >= QUIZ_QUESTIONS.length ? 'Finish Quiz' : 'Next Question'}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: HACKING COMMAND TYPING DRILL */}
        {activeTab === 'typing' && (
          <div className="rounded-2xl bg-[#0B1322] border border-slate-800 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div>
                <div className="text-xs font-mono text-[#22D3EE]">
                  {currentPrompt.category} · Drill {promptIndex + 1} of {TYPING_PROMPTS.length}
                </div>
                <p className="text-sm text-[#94A3B8] mt-0.5">
                  {currentPrompt.description}
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-[#94A3B8] mr-1.5">WPM</span>
                  <span className="font-hud text-base font-bold text-[#A3E635]">
                    {typingMetrics.wpm}
                  </span>
                </div>
                <div>
                  <span className="text-[#94A3B8] mr-1.5">Accuracy</span>
                  <span className="font-hud text-base font-bold text-[#22D3EE]">
                    {typingMetrics.accuracy}%
                  </span>
                </div>
                <div>
                  <span className="text-[#94A3B8] mr-1.5">Cleared</span>
                  <span className="font-hud text-base font-bold text-[#F8FAFC]">
                    {completedDrills}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Diff Highlighted Target Command */}
            <div className="p-4 rounded-xl bg-[#070D17] border border-slate-800 font-mono text-sm sm:text-base tracking-wide break-all">
              <span className="text-slate-500 mr-2">$</span>
              {currentPrompt.command.split('').map((ch, i) => {
                let cls = 'text-slate-500';
                if (i < typedText.length) {
                  cls = typedText[i] === ch ? 'text-[#A3E635]' : 'text-rose-400 underline';
                } else if (i === typedText.length) {
                  cls = 'text-[#22D3EE] bg-[#22D3EE]/15 px-[1px] rounded';
                }
                return (
                  <span key={i} className={cls}>
                    {ch}
                  </span>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                ref={typingInputRef}
                type="text"
                value={typedText}
                onChange={(e) => handleTypingChange(e.target.value)}
                placeholder="Type the exact security command above..."
                spellCheck={false}
                autoComplete="off"
                className="flex-1 px-4 py-3 rounded-xl bg-[#070D17] border border-slate-700 focus:border-[#22D3EE] focus:outline-none font-mono text-sm text-[#F8FAFC]"
              />
              <button
                type="button"
                onClick={handleResetDrill}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#070D17] border border-slate-700 hover:border-slate-500 text-xs font-mono text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleNextDrill}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#22D3EE] hover:bg-[#06B6D4] text-[#080E19] text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <span>Next Command</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {typedText === currentPrompt.command && (
              <div className="p-3 rounded-xl bg-[#A3E635]/10 border border-[#A3E635]/40 text-xs font-mono text-[#A3E635]">
                Exact command matched cleanly ({lastWpm ?? typingMetrics.wpm} WPM · {typingMetrics.accuracy}% accuracy). Advance to the next command when ready.
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DAILY CTF & RECON FIELD NOTES */}
        {activeTab === 'tips' && (
          <div className="rounded-2xl bg-[#0B1322] border border-slate-800 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div className="text-xs font-mono text-[#A3E635]">
                Field Note {tipIndex + 1} of {FIELD_TIPS.length} · {currentTip.topic}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setTipIndex((i) => (i - 1 + FIELD_TIPS.length) % FIELD_TIPS.length)
                  }
                  aria-label="Previous field tip"
                  className="p-2 rounded-lg bg-[#070D17] border border-slate-800 hover:border-[#22D3EE]/50 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTipIndex((i) => (i + 1) % FIELD_TIPS.length)}
                  aria-label="Next field tip"
                  className="p-2 rounded-lg bg-[#070D17] border border-slate-800 hover:border-[#22D3EE]/50 text-[#94A3B8] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg sm:text-xl font-bold text-[#F8FAFC]">
                {currentTip.title}
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-3xl">
                {currentTip.summary}
              </p>

              <div className="p-4 rounded-xl bg-[#070D17] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <code className="text-xs sm:text-sm font-mono text-[#A3E635] break-all">
                  $ {currentTip.snippet}
                </code>
                {currentTip.terminalCommand && (
                  <button
                    type="button"
                    onClick={() => handleRunTipCommand(currentTip.terminalCommand!)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#A3E635] hover:bg-[#84CC16] text-[#080E19] text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <TerminalIcon className="w-3.5 h-3.5" />
                    <span>Run in Terminal</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
