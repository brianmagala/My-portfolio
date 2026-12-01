export type StepStatus = 'done' | 'active' | 'next';

export interface RoadmapStep {
  label: string;
  done?: boolean;
}

export interface RoadmapPhase {
  id: string;
  phase: string;
  title: string;
  period: string;
  status: StepStatus;
  icon: 'Terminal' | 'Globe' | 'Rocket' | 'Cpu' | 'Flag';
  summary: string;
  steps: RoadmapStep[];
  gate: string;
}

/**
 * Single source of truth for the public "Journey" section.
 * Update `done` flags and `status` as you progress, commit, and the site follows.
 */
export const ROADMAP_START = '2026-11-30';

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'p1',
    phase: 'Phase 1',
    title: 'Foundations',
    period: 'Dec 2026 – Mar 2027',
    status: 'active',
    icon: 'Terminal',
    summary: 'Linux, Bash, networking, Python and JavaScript basics. Build the base every hacker stands on.',
    steps: [
      { label: 'Lab set up: Kali + Ubuntu VMs, GitHub notes repo' },
      { label: 'Linux CLI + Bash scripting (OverTheWire Bandit)' },
      { label: 'Networking: Cisco NetAcad + Huawei HCIA-Datacom' },
      { label: 'Python + JavaScript fundamentals' },
      { label: 'TryHackMe Pre Security + Cyber Security 101' },
    ],
    gate: 'Explain a TCP handshake and DNS, 3 scripts on GitHub, subnetting without a calculator.',
  },
  {
    id: 'p2',
    phase: 'Phase 2',
    title: 'First Hacks',
    period: 'Mar – Jul 2027',
    status: 'next',
    icon: 'Globe',
    summary: 'Beginner pentesting: recon, web vulnerabilities, first boxes and first write-ups.',
    steps: [
      { label: 'TryHackMe Jr Penetration Tester path' },
      { label: 'Burp Suite, Nmap, OWASP Top 10' },
      { label: 'HTB Starting Point + first easy boxes' },
      { label: 'Cisco Ethical Hacker badge (free)' },
      { label: '5 public write-ups' },
    ],
    gate: 'Root 10+ easy boxes, 5 public write-ups, first entry-level certification.',
  },
  {
    id: 'p3',
    phase: 'Phase 3',
    title: 'Web Mastery & Bug Bounty',
    period: 'Aug 2027 – Nov 2028',
    status: 'next',
    icon: 'Rocket',
    summary: 'Deep web security with PortSwigger, Hacker101 and real, authorised bug bounty programs.',
    steps: [
      { label: 'PortSwigger Web Security Academy labs' },
      { label: 'Hacker101 CTF + recon automation' },
      { label: 'First valid bug-bounty / VDP report' },
      { label: 'BSCP or PNPT / CPTS' },
    ],
    gate: 'All Apprentice + 60% Practitioner labs, 3 valid reports or BSCP passed.',
  },
  {
    id: 'p4',
    phase: 'Phase 4–5',
    title: 'Advanced Pentest & Red Team',
    period: 'Dec 2028 onward',
    status: 'next',
    icon: 'Flag',
    summary: 'Active Directory, exploit basics, OSCP-level machines, research and responsible disclosure.',
    steps: [
      { label: 'Active Directory + privilege escalation' },
      { label: 'OSCP-style machines and mock exams' },
      { label: 'Red-team methodology' },
      { label: 'First CVE / coordinated disclosure' },
    ],
    gate: 'OSCP-level skill proven (certificate or 40+ OSCP-like machines).',
  },
  {
    id: 'hw',
    phase: 'Specialisation',
    title: 'Hardware & PLC / ICS Security',
    period: 'From Year 1.5, own lab only',
    status: 'next',
    icon: 'Cpu',
    summary: 'The main ambition: PLCs, IP cameras and embedded devices, on my own gear and simulators.',
    steps: [
      { label: 'Electronics basics + UART / SPI / I²C' },
      { label: 'Firmware analysis (binwalk, Ghidra)' },
      { label: 'ICS basics: Modbus, S7, OPC UA, OpenPLC lab' },
      { label: 'Own-device camera & PLC bench research' },
    ],
    gate: 'A full written assessment of my own lab, disclosed responsibly.',
  },
];
