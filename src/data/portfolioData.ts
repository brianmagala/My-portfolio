import { SkillCategory, ProjectItem, LabItem, CertificateItem } from '../types';

export const DEVELOPER_INFO = {
  name: 'SEMAKULA BRIAN MAGALA',
  shortName: 'Brian Magala',
  handle: 'brian@sec-ops',
  title: 'Software Developer & Cybersecurity Specialist',
  email: 'brianmagala80@gmail.com',
  location: 'Kampala, UG / Remote Global',
  availability: 'Open for Roles & Security Audits',
  pgpFingerprint: '4A7B 89F1 20C4 E590 B6A3 78D2 931C F820 E194 B58A',
  systemStatus: 'Available for Hire 🟢',
  avatar: '/brian_profile.jpg',
  roles: [
    'Java Developer',
    'Python Automation',
    'PHP Web Dev',
    'Cybersecurity & Networking',
  ],
  specializations: [
    'Java',
    'Python',
    'Cybersecurity',
    'PHP',
    'Network Security',
    'Linux Hardening',
    'Penetration Testing',
  ],
  bio: 'Systems developer & cybersecurity specialist building high-throughput backends and resilient network defenses in Java, Python, and PHP.',
  philosophy: 'Security is an intrinsic architectural property of robust software engineering.',
  stats: [
    { label: 'Core Languages', value: 'Java • Python • PHP' },
    { label: 'Security Focus', value: 'Defense & Offense' },
    { label: 'Protocols', value: 'TCP/IP, UDP, DNS, TLS' },
    { label: 'Status', value: 'Available for Hire' },
  ],
  socials: {
    github: 'https://github.com/semakulabrian',
    linkedin: 'https://linkedin.com/in/semakula-brian-magala',
    twitter: 'https://x.com/semakula_brian',
    tryhackme: 'https://tryhackme.com/p/brianmagala',
    hackthebox: 'https://app.hackthebox.com/profile/brianmagala',
    email: 'mailto:brianmagala80@gmail.com',
  },
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Languages',
    categoryKey: 'languages',
    icon: 'Code2',
    description: 'Core languages for concurrent systems, automation, and backend architectures.',
    skills: [
      {
        name: 'Java',
        proficiency: 92,
        level: 'Advanced',
        description: 'Concurrency, socket programming, multithreading & JVM optimization.',
        tags: ['Multithreading', 'Sockets', 'OOP', 'JVM'],
      },
      {
        name: 'Python',
        proficiency: 90,
        level: 'Advanced',
        description: 'Security automation, Scapy packet manipulation & AsyncIO scanners.',
        tags: ['Scapy', 'AsyncIO', 'Automation', 'Penetration Testing'],
      },
      {
        name: 'PHP',
        proficiency: 86,
        level: 'Proficient',
        description: 'Hardened MVC backends, OAuth 2.0 & Argon2id authentication.',
        tags: ['Secure Auth', 'OAuth 2.0', 'CSRF Defense', 'Argon2id'],
      },
    ],
  },
  {
    title: 'Cybersecurity & Networking',
    categoryKey: 'cybersecurity',
    icon: 'ShieldCheck',
    description: 'Packet inspection, network architecture, and host defense.',
    skills: [
      {
        name: 'TCP/IP',
        proficiency: 94,
        level: 'Core Specialty',
        description: 'Handshakes, socket lifecycles, window sizing & subnet routing.',
        tags: ['Packet Analysis', 'Subnetting', 'Routing'],
      },
      {
        name: 'Wireshark',
        proficiency: 88,
        level: 'Advanced',
        description: 'Deep packet inspection, pcap dissections & anomaly detection.',
        tags: ['PCAP Analysis', 'Display Filters', 'Packet Forensics'],
      },
      {
        name: 'Penetration Testing Basics',
        proficiency: 85,
        level: 'Proficient',
        description: 'Port scanning, reconnaissance & OWASP Top 10 mitigation.',
        tags: ['OWASP Top 10', 'Nmap', 'Recon', 'Burp Suite'],
      },
      {
        name: 'Linux',
        proficiency: 90,
        level: 'Advanced',
        description: 'Administration, bash scripting, access controls & systemd hardening.',
        tags: ['Debian/Kali', 'Bash/Zsh', 'systemd Hardening'],
      },
      {
        name: 'Firewalls',
        proficiency: 87,
        level: 'Proficient',
        description: 'iptables, nftables, UFW & stateful packet filtering.',
        tags: ['iptables', 'UFW', 'Stateful Filtering'],
      },
    ],
  },
  {
    title: 'Web & Databases',
    categoryKey: 'web_databases',
    icon: 'Database',
    description: 'Relational data modeling, secure databases, and modern interfaces.',
    skills: [
      {
        name: 'MySQL',
        proficiency: 89,
        level: 'Advanced',
        description: 'Relational schema design, ACID transactions & prepared queries.',
        tags: ['Prepared Statements', 'Indexing', 'Transactions'],
      },
      {
        name: 'HTML/CSS',
        proficiency: 92,
        level: 'Advanced',
        description: 'Semantic, accessible HTML5 and responsive CSS architectures.',
        tags: ['Semantic HTML', 'Flexbox/Grid', 'Accessibility'],
      },
      {
        name: 'Tailwind CSS',
        proficiency: 91,
        level: 'Advanced',
        description: 'Utility-first styling, design tokens & responsive UI.',
        tags: ['Design Systems', 'Dark Mode', 'Responsive UI'],
      },
      {
        name: 'REST APIs',
        proficiency: 90,
        level: 'Advanced',
        description: 'RESTful architecture, JSON payloads, rate limiting & token auth.',
        tags: ['API Design', 'JSON', 'Bearer Auth'],
      },
      {
        name: 'Git',
        proficiency: 88,
        level: 'Advanced',
        description: 'Branching workflows, commit integrity & cryptographically signed commits.',
        tags: ['Version Control', 'GPG Signing', 'Branching'],
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'java-packet-analyzer',
    title: 'Multithreaded Network Packet Analyzer',
    category: 'Java',
    techStack: ['Java 17', 'Raw Sockets', 'Concurrency API', 'TCP/IP', 'PCAP'],
    description: 'Multithreaded packet sniffer ingesting and categorizing live TCP, UDP, and ICMP frames at 45,000+ pps with zero drops.',
    architectureDetails: 'Producer-Consumer pipeline with a thread-safe ring buffer and dynamic worker threads for checksum verification and traffic metrics.',
    keyFeatures: [
      'Concurrent worker pool processing 45,000+ packets/sec with zero drops',
      'Protocol dissection: Ethernet II, IPv4/IPv6, TCP, UDP, ICMP, and DNS',
      'Real-time anomaly detection and malformed header flagging',
      'Export captures to Wireshark-compatible PCAP and JSON files'
    ],
    metrics: '45,000 pps throughput • <2ms latency • 0% drops',
    githubUrl: 'https://github.com/semakulabrian/java-network-packet-analyzer',
    liveDemoUrl: '#',
    statusBadge: 'v2.4 Stable',
    demoType: 'packet-analyzer',
    codeSnippet: `// PacketProcessorPool.java
ExecutorService workerPool = Executors.newFixedThreadPool(
    Runtime.getRuntime().availableProcessors() * 2
);
while (isCapturing) {
    RawPacket packet = socketListener.receive();
    workerPool.submit(new PacketDissector(packet, statsCollector));
}`,
  },
  {
    id: 'python-vulnerability-scanner',
    title: 'Automated Web Vulnerability & Port Scanner',
    category: 'Python',
    techStack: ['Python 3.11', 'AsyncIO', 'Scapy', 'Socket', 'SSL/TLS'],
    description: 'Asynchronous port scanner and security auditor for reconnaissance, service banner grabbing, and HTTP header checks.',
    architectureDetails: 'AsyncIO engine scanning 65,535 TCP ports concurrently with automated CSP, HSTS, and SSL/TLS validation.',
    keyFeatures: [
      'Asynchronous port scanner auditing 1,000 ports in 3.2 seconds',
      'Service detection & banner grabbing for SSH, FTP, HTTP, and SMTP',
      'TLS/SSL cipher analysis and certificate expiration alerts',
      'Automated remediation report generation with severity grading'
    ],
    metrics: '1,000 ports in 3.2s • OWASP Header Checks • Auto-Reports',
    githubUrl: 'https://github.com/semakulabrian/python-vuln-port-scanner',
    liveDemoUrl: '#',
    statusBadge: 'Production Ready',
    demoType: 'port-scanner',
    codeSnippet: `# scanner.py
async def scan_port(ip: str, port: int, timeout: float = 0.5) -> Optional[PortResult]:
    try:
        conn = asyncio.open_connection(ip, port)
        reader, writer = await asyncio.wait_for(conn, timeout=timeout)
        banner = await grab_banner(reader, writer)
        writer.close()
        await writer.wait_closed()
        return PortResult(port=port, status="OPEN", service=banner)
    except (asyncio.TimeoutError, ConnectionRefusedError):
        return None`,
  },
  {
    id: 'php-secure-auth',
    title: 'Secure Enterprise Authentication System',
    category: 'PHP/Web',
    techStack: ['PHP 8.2', 'MySQL', 'OAuth 2.0', 'Argon2id', 'CSRF Defense'],
    description: 'Zero-trust enterprise authentication with Argon2id password hashing, anti-CSRF token lifecycle, and OAuth 2.0 authorization.',
    architectureDetails: 'OWASP ASVS compliant architecture with IP/user-agent session binding, rate limiting, and signed JWT session claims.',
    keyFeatures: [
      'Argon2id password hashing with dynamically calibrated memory cost',
      'Cryptographically secure random per-form & per-session anti-CSRF tokens',
      'Sliding window IP rate limiting to mitigate brute-force attacks',
      'OAuth 2.0 integration for GitHub and Google authentication'
    ],
    metrics: 'OWASP ASVS Compliant • 0 Timing Leaks • Argon2id Hardened',
    githubUrl: 'https://github.com/semakulabrian/php-secure-enterprise-auth',
    liveDemoUrl: '#',
    statusBadge: 'Security Audited',
    demoType: 'auth-system',
    codeSnippet: `<?php
// SecurityTokenManager.php
public function verifyCsrfToken(string $token): bool {
    if (empty($_SESSION['csrf_token']) || empty($token)) {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

public function hashPassword(string $secret): string {
    return password_hash($secret, PASSWORD_ARGON2ID, [
        'memory_cost' => 65536,
        'time_cost'   => 4,
        'threads'     => 2
    ]);
}`,
  },
  {
    id: 'cyber-intrusion-detection',
    title: 'Custom Intrusion Detection Script',
    category: 'Cyber/Networking',
    techStack: ['Python', 'Linux iptables', 'Scapy', 'Syslog'],
    description: 'Host and network IDS monitoring interfaces for anomalous packet floods, port scans, and automated iptables quarantine.',
    architectureDetails: 'Raw socket listener evaluating traffic heuristics to trigger automated iptables DROP rules and syslog alerts.',
    keyFeatures: [
      'Real-time detection of SYN floods, ICMP smurf attacks, and Xmas scans',
      'Automated quarantine executing instant Linux iptables DROP rules',
      'Structured incident event logging formatted for SIEM platforms',
      'Sub-50ms threat isolation preventing denial-of-service escalation'
    ],
    metrics: 'Sub-50ms Isolation • Auto-iptables • SIEM-Ready Logs',
    githubUrl: 'https://github.com/semakulabrian/custom-intrusion-detection-ids',
    liveDemoUrl: '#',
    statusBadge: 'Active Defense',
    demoType: 'intrusion-detection',
    codeSnippet: `# ids_engine.py
def inspect_packet(packet):
    if packet.haslayer(TCP):
        flags = packet[TCP].flags
        src_ip = packet[IP].src
        if flags == 'FPU': # Xmas scan
            trigger_quarantine(src_ip, "Stealth Xmas Scan Detected")
        elif flags == 'S' and tracker.is_rate_exceeded(src_ip):
            trigger_quarantine(src_ip, "TCP SYN Flood Violation")`,
  },
];

export interface SkillProjectLink {
  projectId: string;
  roleLabel: string;
}

export const SKILL_PROJECT_LINKS: Record<string, SkillProjectLink[]> = {
  Java: [
    { projectId: 'java-packet-analyzer', roleLabel: 'Concurrency Pool & Socket Dissection' },
  ],
  Python: [
    { projectId: 'python-vulnerability-scanner', roleLabel: 'AsyncIO Port & Banner Scanner' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Scapy Packet Heuristic IDS' },
  ],
  PHP: [
    { projectId: 'php-secure-auth', roleLabel: 'Argon2id Auth & CSRF Hardening' },
  ],
  'TCP/IP': [
    { projectId: 'java-packet-analyzer', roleLabel: 'Ethernet / IPv4 / TCP Frame Parser' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'Concurrent TCP Handshake Probe' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'SYN Flood & Xmas Flag Analysis' },
  ],
  Wireshark: [
    { projectId: 'java-packet-analyzer', roleLabel: 'Wireshark PCAP Export & Dissection' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Deep Packet Anomaly Forensics' },
  ],
  'Penetration Testing Basics': [
    { projectId: 'python-vulnerability-scanner', roleLabel: 'Automated Recon & OWASP Audits' },
    { projectId: 'php-secure-auth', roleLabel: 'OWASP ASVS Hardening Validation' },
  ],
  Linux: [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Netfilter & Syslog Quarantine' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'CLI Security Audit Automation' },
  ],
  Firewalls: [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Automated iptables DROP Rules' },
  ],
  MySQL: [
    { projectId: 'php-secure-auth', roleLabel: 'ACID Credential & Session Store' },
  ],
  'HTML/CSS': [
    { projectId: 'php-secure-auth', roleLabel: 'Hardened Auth Interface Markup' },
  ],
  'Tailwind CSS': [
    { projectId: 'php-secure-auth', roleLabel: 'Zero-Trust Auth Dashboard Styling' },
    { projectId: 'java-packet-analyzer', roleLabel: 'Real-Time Telemetry UI Layout' },
  ],
  'REST APIs': [
    { projectId: 'php-secure-auth', roleLabel: 'OAuth 2.0 & JWT Token Endpoints' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'JSON Audit Report Payloads' },
  ],
  Git: [
    { projectId: 'java-packet-analyzer', roleLabel: 'GPG-Signed Release Pipeline' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'GPG-Signed Release Pipeline' },
    { projectId: 'php-secure-auth', roleLabel: 'GPG-Signed Release Pipeline' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'GPG-Signed Release Pipeline' },
  ],
};

export const DEFAULT_LABS: LabItem[] = [
  {
    id: 'builtin-syn-flood-ids',
    title: 'TCP SYN Flood & Automated iptables Quarantine',
    slug: 'syn-flood-ids',
    category: 'Network Forensics',
    difficulty: 'Intermediate',
    environment: 'Kali Linux 2024.4 • Python Scapy • Linux iptables',
    objective:
      'Capture burst TCP SYN probes targeting port 80/443, compute sliding-window packet rate anomalies, and trigger automatic kernel-level DROP quarantine rules in under 50ms.',
    findings:
      'Isolated spoofed SYN sweeps at >120 pkt/sec per source IP without dropping legitimate established TCP handshakes using stateful conntrack rules.',
    tools: ['scapy', 'tcpdump', 'iptables', 'wireshark', 'hping3'],
    commands: [
      'sudo tcpdump -i eth0 "tcp[tcpflags] & tcp-syn != 0" -nn',
      'sudo python3 ids_engine.py --iface eth0 --threshold 120',
      'sudo iptables -L INPUT -n -v --line-numbers',
    ],
    status: 'Completed',
    isBuiltIn: true,
  },
  {
    id: 'builtin-nmap-banner-recon',
    title: 'Stealth Port Enumeration & TLS Cipher Audit',
    slug: 'nmap-recon-01',
    category: 'Penetration Testing',
    difficulty: 'Apprentice',
    environment: 'Kali Linux • Nmap 7.95 • Python AsyncIO',
    objective:
      'Map open TCP services on an internal lab subnet, extract SSH/HTTP/SMTP service banners, and identify deprecated TLS 1.0/1.1 cipher suites.',
    findings:
      'Flagged exposed port 8080 debug interface and weak CBC TLS ciphers; verified remediation after enforcing TLS 1.3 + HSTS headers.',
    tools: ['nmap', 'sslscan', 'python3', 'ncat'],
    commands: [
      'sudo nmap -sS -sV -O -p 1-1024 10.10.14.22',
      'nmap --script ssl-enum-ciphers -p 443 10.10.14.22',
      'python3 scanner.py --target 10.10.14.22 --concurrency 500',
    ],
    status: 'Active',
    isBuiltIn: true,
  },
  {
    id: 'builtin-pcap-dns-exfil',
    title: 'Wireshark PCAP Dissection & DNS Tunneling Hunt',
    slug: 'pcap-dns-exfil',
    category: 'Packet Analysis',
    difficulty: 'Advanced',
    environment: 'Wireshark • TShark • Java Raw Socket Dissector',
    objective:
      'Inspect high-volume PCAP captures (45,000+ pps) to detect covert base64-encoded DNS TXT exfiltration beacons disguised as normal name resolution.',
    findings:
      'Identified abnormal subdomain entropy and 60-second periodic TXT queries to an external C2 domain; built automated Java ring-buffer signature alerts.',
    tools: ['tshark', 'wireshark', 'java17', 'tcpflow'],
    commands: [
      'tshark -r capture.pcap -Y "dns.qry.type == 16" -T fields -e dns.qry.name',
      'java -jar packet-analyzer.jar --pcap capture.pcap --alert-entropy',
      'sudo tcpdump -r capture.pcap -nn port 53',
    ],
    status: 'Completed',
    isBuiltIn: true,
  },
  {
    id: 'builtin-argon2-csrf-audit',
    title: 'Zero-Trust Auth Hardening & CSRF Replay Lab',
    slug: 'argon2-csrf-audit',
    category: 'Web Security',
    difficulty: 'Intermediate',
    environment: 'Kali Linux • Burp Suite • PHP 8.2 • MySQL',
    objective:
      'Test session fixation, timing side-channels, and cross-site request forgery against an enterprise login endpoint, then verify Argon2id & constant-time HMAC defenses.',
    findings:
      'Eliminated timing leaks via hash_equals(), bound sessions to rotating CSRF tokens, and enforced sliding-window IP rate limiting.',
    tools: ['nikto', 'gobuster', 'curl', 'php8.2'],
    commands: [
      'nikto -h https://auth.sec-ops.local -Tuning 123b',
      'gobuster dir -u https://auth.sec-ops.local -w /usr/share/wordlists/dirb/common.txt',
      'curl -I -s https://auth.sec-ops.local | grep -iE "strict-transport|x-frame|csp"',
    ],
    status: 'Active',
    isBuiltIn: true,
  },
];

export const DEFAULT_CERTIFICATES: CertificateItem[] = [
  {
    id: 'builtin-htb-cpts',
    title: 'Certified Penetration Testing Specialist (CPTS) Track',
    issuer: 'Hack The Box',
    credentialId: 'HTB-CPTS-2025-BM',
    issuedDate: '2025 • In Progress / Active Labs',
    verifyUrl: 'https://app.hackthebox.com/profile/brianmagala',
    notes:
      'Currently completing Active Directory enumeration, Kerberoasting, pivoting through multi-homed subnets, and automated Python recon tooling across HTB Academy modules.',
    imageDataUrl: '',
    borderColor: '#FACC15',
    overlayType: 'lightning',
    lightningColor: '#FFD700',
    lightningStyle: 'storm-bolts',
    lightningSpeed: 'medium',
    screenTheme: 'matrix-green',
    effects: ['green-scanlines', 'phosphor-glow', 'hud-brackets', 'holo-seal', 'hover-levitate'],
    status: 'Published',
    featured: true,
    isBuiltIn: true,
  },
  {
    id: 'builtin-portswigger-bsw',
    title: 'Web Security Academy — AppSec Practitioner Labs',
    issuer: 'PortSwigger',
    credentialId: 'PS-WSA-8841',
    issuedDate: '2025 • Verified Path',
    verifyUrl: 'https://portswigger.net/web-security',
    notes:
      'Hands-on Burp Suite exploitation and remediation labs covering SQL injection, authentication bypass, CSRF token defense, SSRF, and OAuth 2.0 hardening.',
    imageDataUrl: '',
    borderColor: '#FACC15',
    overlayType: 'lightning',
    lightningColor: '#FFD700',
    lightningStyle: 'corner-arcs',
    lightningSpeed: 'medium',
    screenTheme: 'matrix-green',
    effects: ['green-scanlines', 'phosphor-glow', 'hud-brackets', 'hover-levitate'],
    status: 'Published',
    featured: true,
    isBuiltIn: true,
  },
  {
    id: 'builtin-thm-soc',
    title: 'SOC Level 1 & Jr Penetration Tester',
    issuer: 'TryHackMe',
    credentialId: 'THM-SEC-9942',
    issuedDate: '2024 • Completed',
    verifyUrl: 'https://tryhackme.com/p/brianmagala',
    notes:
      'Completed Wireshark PCAP traffic forensics, Linux privilege escalation, network defense rules with iptables, and blue-team incident triage.',
    imageDataUrl: '',
    borderColor: '#FACC15',
    overlayType: 'border-shadow',
    lightningColor: '#22C55E',
    lightningStyle: 'perimeter',
    lightningSpeed: 'subtle',
    screenTheme: 'matrix-green',
    effects: ['green-scanlines', 'phosphor-glow', 'holo-seal', 'spark-corners'],
    status: 'Published',
    featured: false,
    isBuiltIn: true,
  },
  {
    id: 'builtin-hackverse-ctf',
    title: 'HackVerse Offensive & Network Defense Challenge',
    issuer: 'HackVerse',
    credentialId: 'HV-CTF-2025-07',
    issuedDate: '2025 • Active',
    verifyUrl: 'https://github.com/semakulabrian',
    notes:
      'Competing in HackVerse CTF challenges focused on raw packet analysis, binary/web exploitation, and rapid defensive firewall scripting.',
    imageDataUrl: '',
    borderColor: '#FACC15',
    overlayType: 'lightning',
    lightningColor: '#22C55E',
    lightningStyle: 'storm-bolts',
    lightningSpeed: 'high-voltage',
    screenTheme: 'matrix-green',
    effects: ['green-scanlines', 'phosphor-glow', 'hud-brackets', 'spark-corners'],
    status: 'Published',
    featured: false,
    isBuiltIn: true,
  },
];

export const TERMINAL_WELCOME_MESSAGE = [
  'KALI LINUX SEC-OPS TERMINAL v4.2 [Linux kali-sec-ops 6.8.0-kali3-amd64]',
  'Type "sudo help" or "help" for Kali commands, or "labs" to inspect & interpret security labs.',
  '------------------------------------------------------------------------',
  'Session initialized: visitor sandbox (read-only) • Portfolio Labs loaded.',
];

export const TERMINAL_HELP = [
  'KALI SEC-OPS TERMINAL COMMANDS:',
  '  sudo help           Display this Kali Linux command reference',
  '  ls / ls -la         List workspace files & dirs (try "ls /projects", "ls /labs", "ls /certs")',
  '  cat <file>          Display project descriptions, labs, or files (e.g. "cat /projects/java-packet-analyzer")',
  '  ping [host] [-c N]  Simulate ICMP latency & packet loss to target server (e.g. "ping sec-ops.local")',
  '  traceroute <host>   Trace network hops & RTT latency to server node',
  '  grep <keyword>      Search projects, labs, skills, and certs for a keyword',
  '  head [-n N] <file>  Preview top lines of a project, lab, or text file (also: wc <file>)',
  '  curl -I / dig       Inspect simulated TLS/HTTP security headers or DNS records',
  '  labs / sudo labs    List all published security labs (including custom admin labs)',
  '  lab <slug>          Interpret a specific lab (e.g. "sudo lab syn-flood-ids")',
  '  certs / sudo certs  Inspect verified certificates & live training notes',
  '  sudo nmap <ip>      Run simulated SYN & service version port scan',
  '  sudo tcpdump        Capture and dissect simulated live TCP/DNS frames',
  '  sudo iptables -L    Inspect active kernel firewall & IDS quarantine chains',
  '  sudo nikto          Run simulated web security header & vulnerability check',
  '  ps / uptime / free  Inspect active security daemons, uptime, and memory usage',
  '  uname -a / id / ip  Display Kali kernel, active identity, and lab interfaces',
  '  skills / projects   View portfolio technical stack and implemented systems',
  '  about / contact     Display Brian Magala dossier and PGP contact details',
  '  sudo hire           Initiate fast-track hiring sequence [CONFIDENTIAL]',
  '  history / sudo -l   View executed shell history or check sudo sandbox privileges',
  '  matrix / clear      Toggle matrix theme or clear terminal buffer (Tab: autocomplete)',
];
