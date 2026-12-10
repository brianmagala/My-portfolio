import { SkillCategory, ProjectItem, LabItem, CertificateItem, LabCategory } from '../types';
import packetAnalyzerImg from '../assets/images/project_packet_analyzer_1796304319594.jpg';
import portScannerImg from '../assets/images/project_port_scanner_1796304319873.jpg';
import secureAuthImg from '../assets/images/project_secure_auth_1796304322266.jpg';
import idsDefenseImg from '../assets/images/project_ids_defense_1796304322178.jpg';

export const DEVELOPER_INFO = {
  name: 'BRIAN SEMAKULA MAGALA',
  shortName: 'Brian Magala',
  handle: 'brian@sec-ops',
  title: 'Cybersecurity Enthusiast | Future Security Professional',
  email: 'brianmagala80@gmail.com',
  location: 'Kabale / Kampala, Uganda',
  availability: 'Open to internships & security collaborations',
  pgpFingerprint: 'Not published yet (PGP key planned)',
  systemStatus: 'Learning in Public',
  avatar: '/brian_profile.jpg',
  roles: [
    'Computer Science Student',
    'Ethical Hacking Learner',
    'Java & Python Developer',
    'Hardware & ICS Explorer',
  ],
  specializations: [
    'Cybersecurity',
    'Ethical Hacking',
    'Penetration Testing',
    'Networking',
    'Linux',
    'Hardware Security',
    'Embedded Systems',
    'IP Camera Security',
    'Industrial Control Systems Security',
  ],
  bio: 'I am a Computer Science student at Kabale University passionate about cybersecurity, ethical hacking, networking and exploring how technology can be secured. I document my learning journey through practical projects, cybersecurity laboratories and continuous experimentation, with long-term ambitions in hardware, IP camera, and industrial control systems (PLC/ICS) security.',
  philosophy: 'Security is an intrinsic architectural property of robust software and hardware engineering.',
  stats: [
    { label: 'Institution', value: 'Kabale University (BSc CS)' },
    { label: 'Core Stack', value: 'Java • Python • PHP • Linux' },
    { label: 'Security Focus', value: 'Ethical Hacking & Networking' },
    { label: 'Long-Term Track', value: 'Hardware, Embedded & ICS' },
  ],
  socials: {
    github: 'https://github.com/brianmagala',
    linkedin: 'https://linkedin.com/in/semakula-brian-magala',
    twitter: 'https://x.com/semakula_brian',
    tryhackme: 'https://tryhackme.com/p/brianmagala',
    hackthebox: 'https://app.hackthebox.com/profile/brianmagala',
    email: 'mailto:brianmagala80@gmail.com',
  },
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: 'Networking and Infrastructure',
    categoryKey: 'networking',
    icon: 'Network',
    description: 'Packet inspection, protocol mechanics, subnetting, and stateful host firewalling.',
    skills: [
      {
        name: 'TCP/IP & Subnetting',
        level: 'Practicing',
        description: 'Three-way handshakes, socket lifecycles, CIDR subnetting, DNS resolution, and packet routing.',
        tags: ['TCP/IP', 'CIDR', 'DNS', 'Routing'],
      },
      {
        name: 'Firewalls & iptables',
        level: 'Practicing',
        description: 'Kernel netfilter chains, stateful conntrack policies, UFW rules, and automated IP quarantine.',
        tags: ['iptables', 'nftables', 'UFW', 'Conntrack'],
      },
      {
        name: 'Network Architecture & Protocols',
        level: 'Developing',
        description: 'Understanding OSI/TCP layers, HTTP/HTTPS, TLS handshakes, SSH tunneling, and Cisco/Huawei datacom basics.',
        tags: ['TLS/SSL', 'SSH', 'HTTP', 'Datacom'],
      },
    ],
  },
  {
    title: 'Linux and Operating Systems',
    categoryKey: 'linux',
    icon: 'Terminal',
    description: 'Daily Linux lab workflows, shell automation, permissions, and system hardening.',
    skills: [
      {
        name: 'Linux CLI & Kali Environment',
        level: 'Practicing',
        description: 'Kali Linux and Ubuntu VM administration, file permissions, service management, and syslog inspection.',
        tags: ['Kali Linux', 'Ubuntu', 'systemd', 'Permissions'],
      },
      {
        name: 'Bash Scripting & Shell Tooling',
        level: 'Developing',
        description: 'Writing POSIX shell utilities, log parsers, process pipelines, and OverTheWire Bandit exercises.',
        tags: ['Bash', 'CLI Pipelines', 'Cron', 'Text Processing'],
      },
      {
        name: 'Windows & Active Directory Basics',
        level: 'Learning',
        description: 'Studying Windows authentication flows, privilege boundaries, and domain architecture fundamentals.',
        tags: ['Active Directory', 'PowerShell', 'RBAC'],
      },
    ],
  },
  {
    title: 'Programming and Automation',
    categoryKey: 'programming',
    icon: 'Code2',
    description: 'Building concurrent network tools, security scripts, and hardened web applications.',
    skills: [
      {
        name: 'Java & Concurrent Sockets',
        level: 'Demonstrated',
        description: 'Multithreaded producer-consumer pipelines, raw socket capture, and thread-safe ring buffers.',
        tags: ['Java 17', 'Multithreading', 'Sockets', 'JVM'],
      },
      {
        name: 'Python Security Automation',
        level: 'Practicing',
        description: 'AsyncIO reconnaissance utilities, Scapy raw packet parsing, and automated host defense scripts.',
        tags: ['Python 3.11', 'Scapy', 'AsyncIO', 'Automation'],
      },
      {
        name: 'PHP & Relational Databases',
        level: 'Demonstrated',
        description: 'Hardened PHP 8.2 backends, MySQL prepared statements, Argon2id hashing, and MVC REST endpoints.',
        tags: ['PHP 8.2', 'MySQL', 'REST APIs', 'Git'],
      },
    ],
  },
  {
    title: 'Ethical Hacking',
    categoryKey: 'ethical_hacking',
    icon: 'Crosshair',
    description: 'Structured reconnaissance, enumeration, vulnerability discovery, and lab write-ups.',
    skills: [
      {
        name: 'Nmap & Service Enumeration',
        level: 'Practicing',
        description: 'SYN stealth scans, service version detection, NSE scripts, and banner grabbing on authorized lab ranges.',
        tags: ['Nmap', 'Banner Grabbing', 'Port Recon', 'NSE'],
      },
      {
        name: 'Penetration Testing Methodology',
        level: 'Learning',
        description: 'Practicing structured scoping, enumeration, exploitation workflows, and documented remediation notes.',
        tags: ['TryHackMe', 'HTB Starting Point', 'Recon', 'Reporting'],
      },
      {
        name: 'Privilege Escalation & Post-Exploitation',
        level: 'Learning',
        description: 'Exploring Linux SUID/capability misconfigurations, weak permissions, and defensive hardening checks.',
        tags: ['Linux PrivEsc', 'Enumeration', 'Hardening'],
      },
    ],
  },
  {
    title: 'Web Application Security',
    categoryKey: 'web_security',
    icon: 'Globe',
    description: 'Securing authentication flows, session integrity, and OWASP Top 10 attack surfaces.',
    skills: [
      {
        name: 'Authentication & Session Security',
        level: 'Demonstrated',
        description: 'Argon2id credential storage, constant-time HMAC verification, anti-CSRF tokens, and OAuth 2.0 flows.',
        tags: ['Argon2id', 'CSRF Defense', 'OAuth 2.0', 'Rate Limiting'],
      },
      {
        name: 'OWASP Top 10 & Header Hardening',
        level: 'Practicing',
        description: 'Auditing CSP, HSTS, X-Frame-Options, SQL injection prevention, and XSS output encoding.',
        tags: ['OWASP Top 10', 'CSP', 'HSTS', 'Input Validation'],
      },
      {
        name: 'Burp Suite & HTTP Interception',
        level: 'Learning',
        description: 'Inspecting request/response pairs, testing session cookies, and learning PortSwigger Web Security Academy.',
        tags: ['Burp Suite', 'HTTP Proxy', 'PortSwigger'],
      },
    ],
  },
  {
    title: 'Digital Forensics',
    categoryKey: 'forensics',
    icon: 'Search',
    description: 'Packet capture analysis, traffic anomaly detection, and host log investigation.',
    skills: [
      {
        name: 'Wireshark & PCAP Dissection',
        level: 'Developing',
        description: 'Filtering suspicious TCP/DNS flows, inspecting malformed headers, and exporting packet captures.',
        tags: ['Wireshark', 'TShark', 'tcpdump', 'PCAP'],
      },
      {
        name: 'Intrusion & Anomaly Analysis',
        level: 'Practicing',
        description: 'Identifying SYN floods, stealth Xmas scans, DNS tunneling entropy, and structuring SIEM event logs.',
        tags: ['IDS Rules', 'Syslog', 'Anomaly Detection', 'Traffic Triage'],
      },
    ],
  },
  {
    title: 'Hardware and Embedded Security',
    categoryKey: 'hardware_embedded',
    icon: 'Cpu',
    description: 'Long-term specialization in IoT firmware, IP cameras, and industrial control systems.',
    skills: [
      {
        name: 'Embedded Systems & IP Camera Security',
        level: 'Learning',
        description: 'Studying embedded Linux attack surfaces, UART/SPI debug interfaces, and own-device camera hardening.',
        tags: ['Embedded Linux', 'IP Cameras', 'UART/SPI', 'Own-Lab Bench'],
      },
      {
        name: 'Industrial Control Systems (PLC / ICS)',
        level: 'Learning',
        description: 'Exploring Modbus, S7, OPC UA, and OpenPLC simulator topologies for future critical-infrastructure defense.',
        tags: ['PLC Security', 'Modbus', 'OpenPLC', 'OT Defense'],
      },
      {
        name: 'Firmware Inspection Fundamentals',
        level: 'Learning',
        description: 'Building foundational familiarity with binwalk firmware extraction and Ghidra static analysis workflows.',
        tags: ['binwalk', 'Ghidra', 'Firmware'],
      },
    ],
  },
];

export const PROJECT_MEDIA_AND_LESSONS: Record<
  string,
  { imageUrl: string; lessonsLearned: string }
> = {
  'java-packet-analyzer': {
    imageUrl: packetAnalyzerImg,
    lessonsLearned:
      'Gained deep practical mastery of producer-consumer lock contention, Ethernet/IP/TCP byte-offset parsing, and preventing packet drops under sustained burst traffic.',
  },
  'packet-analyzer': {
    imageUrl: packetAnalyzerImg,
    lessonsLearned:
      'Gained deep practical mastery of producer-consumer lock contention, Ethernet/IP/TCP byte-offset parsing, and preventing packet drops under sustained burst traffic.',
  },
  'python-vulnerability-scanner': {
    imageUrl: portScannerImg,
    lessonsLearned:
      'Learned how AsyncIO coroutine semaphores balance scan throughput against socket exhaustion, and why graceful TLS verification prevents false positives.',
  },
  'port-scanner': {
    imageUrl: portScannerImg,
    lessonsLearned:
      'Learned how AsyncIO coroutine semaphores balance scan throughput against socket exhaustion, and why graceful TLS verification prevents false positives.',
  },
  'php-secure-auth': {
    imageUrl: secureAuthImg,
    lessonsLearned:
      'Reinforced that authentication resilience relies on defense in depth: Argon2id cost tuning, constant-time token checks, and strict sliding-window throttling.',
  },
  'auth-system': {
    imageUrl: secureAuthImg,
    lessonsLearned:
      'Reinforced that authentication resilience relies on defense in depth: Argon2id cost tuning, constant-time token checks, and strict sliding-window throttling.',
  },
  'cyber-intrusion-detection': {
    imageUrl: idsDefenseImg,
    lessonsLearned:
      'Learned how raw socket heuristics interact with Linux netfilter states and why whitelisting established sessions avoids self-inflicted service lockouts.',
  },
  'intrusion-detection': {
    imageUrl: idsDefenseImg,
    lessonsLearned:
      'Learned how raw socket heuristics interact with Linux netfilter states and why whitelisting established sessions avoids self-inflicted service lockouts.',
  },
};

export interface LabStructuredMeta {
  methodology: string;
  remediation: string;
  snapshotOutput: string[];
}

export const LAB_STRUCTURED_META: Record<string, LabStructuredMeta> = {
  'builtin-syn-flood-ids': {
    methodology:
      '1. Replayed controlled half-open TCP SYN bursts in an isolated VM bridge.\n2. Sampled per-source SYN packets over 1-second sliding windows via Scapy.\n3. Triggered dynamic netfilter DROP rules once rate thresholds crossed 120 pps.',
    remediation:
      'Enable kernel SYN cookies (net.ipv4.tcp_syncookies=1), enforce stateful conntrack limits, and bind rate-limited iptables chains before application sockets saturate.',
    snapshotOutput: [
      '[+] Interface eth0 promiscuous capture active',
      '[!] Alert: 10.10.14.99 exceeded 120 SYN/s (148 pkt/s)',
      '[+] Exec: iptables -I INPUT 1 -s 10.10.14.99 -j DROP',
      '[OK] Legitimate established TCP sessions preserved (0 drops)',
    ],
  },
  'builtin-nmap-banner-recon': {
    methodology:
      '1. Executed host discovery and stealth SYN port enumeration across ports 1–1024.\n2. Inspected SSH/HTTP banners and enumerated supported TLS cipher suites.\n3. Audited HTTP response headers against baseline security hardening policies.',
    remediation:
      'Disable unauthenticated debug interfaces on port 8080, deprecate TLS 1.0/1.1 CBC ciphers, and enforce TLS 1.3 with HSTS and strict Content-Security-Policy.',
    snapshotOutput: [
      'PORT     STATE SERVICE VERSION',
      '22/tcp   open  ssh     OpenSSH 9.2p1 Debian',
      '443/tcp  open  https   nginx (TLSv1.3 verified)',
      '8080/tcp open  http    WARN: Exposed debug header detected',
    ],
  },
  'builtin-pcap-dns-exfil': {
    methodology:
      '1. Loaded 45,000+ pps PCAP stream into TShark and Java Raw Socket Dissector.\n2. Grouped DNS TXT queries by domain entropy and query interval periodicity.\n3. Decoded base64-like subdomain chunks to confirm covert beacon payloads.',
    remediation:
      'Restrict outbound port 53 strictly to authorized internal resolvers, inspect TXT record length/entropy at DNS firewalls, and block anomalous external domains.',
    snapshotOutput: [
      '[tshark] DNS TXT frames inspected: 12,480',
      '[!] High-entropy subdomain beacon: 74657374.exfil.lab.local',
      '[+] Periodicity lock: 60.0s beacon cadence confirmed',
      '[OK] Alert rule exported to SIEM telemetry feed',
    ],
  },
  'builtin-argon2-csrf-audit': {
    methodology:
      '1. Audited login and session refresh requests for CSRF token binding and replay reuse.\n2. Tested timing variance across authentication comparison paths.\n3. Validated Argon2id work factors and per-IP sliding-window lockout behavior.',
    remediation:
      'Enforce SameSite=Lax/Strict cookies, validate cryptographic CSRF tokens with hash_equals(), regenerate session IDs after privilege transitions, and enforce Argon2id.',
    snapshotOutput: [
      '[audit] Password algorithm: Argon2id (64 MiB / t=4 / p=2)',
      '[audit] CSRF check: hash_equals() constant-time PASS',
      '[audit] Replay test: 403 Forbidden (token invalidated)',
      '[OK] Zero timing side-channel variance observed',
    ],
  },
  'builtin-linux-privesc-suid': {
    methodology:
      '1. Enumerated SUID binaries and sudoers rules inside an isolated Ubuntu practice VM.\n2. Audited writable systemd unit paths and cron job file ownership.\n3. Stripped unnecessary SUID flags and locked systemd unit permissions to root-only.',
    remediation:
      'Enforce least-privilege sudo policies without wildcard binary flags, audit `find / -perm -4000` regularly, and restrict `/etc/systemd/system` ownership.',
    snapshotOutput: [
      '[linux] find / -perm -4000 -type f 2>/dev/null',
      '[!] Flagged custom backup helper with group write permission',
      '[+] Exec: chmod 0750 /opt/lab-scripts/backup.sh && chmod u-s',
      '[OK] Privilege escalation vector closed and verified',
    ],
  },
  'builtin-ip-camera-rtsp-audit': {
    methodology:
      '1. Placed a dedicated bench IP camera on an isolated lab VLAN (no WAN egress).\n2. Scanned exposed TCP 554 (RTSP), HTTP admin UI, and ONVIF discovery ports.\n3. Inspected authentication headers and disabled unauthenticated stream endpoints.',
    remediation:
      'Move surveillance cameras onto a dedicated isolated VLAN, disable UPnP/telnet, require RTSP Digest/TLS auth, and restrict NVR ingress via firewall ACLs.',
    snapshotOutput: [
      '[lab-bench] Isolated VLAN 192.168.50.0/24 active',
      '[nmap] 554/tcp open rtsp · 80/tcp open http (ONVIF)',
      '[!] Alert: Unauthenticated RTSP snapshot URI accessible on local bench',
      '[OK] Digest authentication + VLAN DROP boundary verified',
    ],
  },
};

export const LAB_CATEGORY_DEFAULTS: Record<LabCategory, LabStructuredMeta> = {
  'Network Forensics': {
    methodology: 'Captured raw traffic in an isolated virtual switch, filtered anomalous protocol flags, and correlated packet timestamps with host firewall logs.',
    remediation: 'Apply stateful packet filtering, restrict unnecessary ingress ports, and monitor anomalous connection bursts via syslog alerts.',
    snapshotOutput: ['[pcap] Capture filter applied cleanly', '[+] Anomaly flow isolated and verified'],
  },
  'Web Security': {
    methodology: 'Enumerated HTTP endpoints, analyzed request parameters and headers, and verified server-side sanitization and session controls.',
    remediation: 'Enforce strict input validation, parameterized database queries, CSRF protection, and hardened HTTP security headers.',
    snapshotOutput: ['[http] Security headers verified', '[+] Parameter validation passed'],
  },
  'Linux & PrivEsc': {
    methodology: 'Audited local permissions, SUID binaries, systemd unit files, and sudoers policy inside a controlled lab VM.',
    remediation: 'Follow principle of least privilege, remove unnecessary SUID bits, and restrict writable service paths.',
    snapshotOutput: ['[linux] Audit scan complete', '[+] Least-privilege permissions enforced'],
  },
  'Penetration Testing': {
    methodology: 'Conducted scoped discovery, port/service enumeration, vulnerability validation, and structured remediation reporting.',
    remediation: 'Patch exposed services, disable unused debug ports, and enforce strong authentication controls.',
    snapshotOutput: ['[recon] Service map completed', '[+] Remediation steps verified'],
  },
  'Packet Analysis': {
    methodology: 'Dissected multi-layer frames using Wireshark/TShark filters and inspected payload entropy and protocol anomalies.',
    remediation: 'Monitor egress DNS/ICMP channels and configure signature/heuristic alerts for covert traffic patterns.',
    snapshotOutput: ['[wireshark] Dissector pipeline OK', '[+] Packet inspection logged'],
  },
  'Scripting & Automation': {
    methodology: 'Designed modular Python/Bash tooling with deterministic error handling and structured telemetry output.',
    remediation: 'Validate script inputs, avoid shell injection primitives, and run automation with minimal required privileges.',
    snapshotOutput: ['[script] Dry-run verification passed', '[+] Structured output generated'],
  },
  'Hardware & ICS': {
    methodology: 'Evaluated local bench simulator/device interfaces in an isolated non-production lab without external network exposure.',
    remediation: 'Segment OT/ICS networks behind strict firewall boundaries, disable default credentials, and audit serial/debug access.',
    snapshotOutput: ['[lab-bench] Isolated ICS simulator active', '[+] Telemetry verified'],
  },
};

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
      'Export captures to Wireshark-compatible PCAP and JSON files',
    ],
    metrics: '45,000 pps throughput • <2ms latency • 0% drops',
    githubUrl: 'https://github.com/brianmagala/java-network-packet-analyzer',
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
      'Automated remediation report generation with severity grading',
    ],
    metrics: '1,000 ports in 3.2s • OWASP Header Checks • Auto-Reports',
    githubUrl: 'https://github.com/brianmagala/python-vuln-port-scanner',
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
      'OAuth 2.0 integration for GitHub and Google authentication',
    ],
    metrics: 'OWASP ASVS Compliant • 0 Timing Leaks • Argon2id Hardened',
    githubUrl: 'https://github.com/brianmagala/php-secure-enterprise-auth',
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
      'Sub-50ms threat isolation preventing denial-of-service escalation',
    ],
    metrics: 'Sub-50ms Isolation • Auto-iptables • SIEM-Ready Logs',
    githubUrl: 'https://github.com/brianmagala/custom-intrusion-detection-ids',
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
  'TCP/IP & Subnetting': [
    { projectId: 'java-packet-analyzer', roleLabel: 'Ethernet / IPv4 / TCP Frame Parser' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'Concurrent TCP Handshake Probe' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'SYN Flood & Xmas Flag Analysis' },
  ],
  'Firewalls & iptables': [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Automated iptables DROP Rules' },
  ],
  'Network Architecture & Protocols': [
    { projectId: 'java-packet-analyzer', roleLabel: 'Multi-Layer Protocol Dissection' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'TLS/SSL & Service Banner Checks' },
  ],
  'Linux CLI & Kali Environment': [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Netfilter & Syslog Quarantine' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'CLI Security Audit Automation' },
  ],
  'Bash Scripting & Shell Tooling': [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Host Firewall Rule Automation' },
  ],
  'Windows & Active Directory Basics': [
    { projectId: 'php-secure-auth', roleLabel: 'Identity & Access Control Concepts' },
  ],
  'Java & Concurrent Sockets': [
    { projectId: 'java-packet-analyzer', roleLabel: 'Concurrency Pool & Socket Dissection' },
  ],
  'Python Security Automation': [
    { projectId: 'python-vulnerability-scanner', roleLabel: 'AsyncIO Port & Banner Scanner' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Scapy Packet Heuristic IDS' },
  ],
  'PHP & Relational Databases': [
    { projectId: 'php-secure-auth', roleLabel: 'Argon2id Auth, CSRF & MySQL Store' },
  ],
  'Nmap & Service Enumeration': [
    { projectId: 'python-vulnerability-scanner', roleLabel: 'Automated Recon & Port Enumeration' },
  ],
  'Penetration Testing Methodology': [
    { projectId: 'python-vulnerability-scanner', roleLabel: 'Vulnerability Discovery & Reporting' },
    { projectId: 'php-secure-auth', roleLabel: 'OWASP ASVS Hardening Validation' },
  ],
  'Privilege Escalation & Post-Exploitation': [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Least-Privilege Host Hardening' },
  ],
  'Authentication & Session Security': [
    { projectId: 'php-secure-auth', roleLabel: 'Zero-Trust Auth & OAuth 2.0 Flows' },
  ],
  'OWASP Top 10 & Header Hardening': [
    { projectId: 'php-secure-auth', roleLabel: 'Anti-CSRF & Credential Hardening' },
    { projectId: 'python-vulnerability-scanner', roleLabel: 'CSP / HSTS Header Verification' },
  ],
  'Burp Suite & HTTP Interception': [
    { projectId: 'php-secure-auth', roleLabel: 'Session Cookie & Replay Testing' },
  ],
  'Wireshark & PCAP Dissection': [
    { projectId: 'java-packet-analyzer', roleLabel: 'Wireshark PCAP Export & Dissection' },
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Deep Packet Anomaly Forensics' },
  ],
  'Intrusion & Anomaly Analysis': [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Real-Time Threat Isolation' },
  ],
  'Embedded Systems & IP Camera Security': [
    { projectId: 'cyber-intrusion-detection', roleLabel: 'Network Edge Traffic Hardening' },
  ],
  'Industrial Control Systems (PLC / ICS)': [
    { projectId: 'java-packet-analyzer', roleLabel: 'Deterministic Packet Timing Foundations' },
  ],
  'Firmware Inspection Fundamentals': [
    { projectId: 'python-vulnerability-scanner', roleLabel: 'Automated Binary & Service Triage' },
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
  {
    id: 'builtin-linux-privesc-suid',
    title: 'Linux SUID & Systemd Service Privilege Audit',
    slug: 'linux-privesc-suid',
    category: 'Linux & PrivEsc',
    difficulty: 'Intermediate',
    environment: 'Kali Linux • Ubuntu Lab VM • systemd',
    objective:
      'Audit SUID/SGID binaries, sudoers misconfigurations, and writable cron or systemd service paths in an isolated Linux lab environment.',
    findings:
      'Identified an overly permissive group-writable backup script triggered by systemd; resolved by enforcing root ownership and stripping unnecessary SUID bits.',
    tools: ['find', 'sudo', 'systemctl', 'chmod', 'linpeas-notes'],
    commands: [
      'find / -perm -4000 -type f 2>/dev/null',
      'sudo -l',
      'ls -la /etc/systemd/system/',
    ],
    status: 'Completed',
    isBuiltIn: true,
  },
  {
    id: 'builtin-ip-camera-rtsp-audit',
    title: 'IP Camera RTSP Exposure & VLAN Segmentation Lab',
    slug: 'ip-camera-rtsp-audit',
    category: 'Hardware & ICS',
    difficulty: 'Intermediate',
    environment: 'Isolated Lab Bench VLAN • Nmap • Wireshark • RTSP',
    objective:
      'Inspect a non-production IP camera subnet for exposed RTSP streams, ONVIF endpoints, default credentials, and missing VLAN boundaries.',
    findings:
      'Confirmed unencrypted RTSP port 554 enumeration within the isolated lab; verified defense by enforcing Digest auth and inter-VLAN iptables ACLs.',
    tools: ['nmap', 'wireshark', 'tcpdump', 'iptables'],
    commands: [
      'sudo nmap -sV -p 80,554,8000,8080 192.168.50.10',
      'sudo tcpdump -i eth0 port 554 -nn',
      'sudo iptables -L INPUT -n -v --line-numbers',
    ],
    status: 'Active',
    isBuiltIn: true,
  },
];

export const DEFAULT_CERTIFICATES: CertificateItem[] = [
  {
    id: 'builtin-thm-soc',
    title: 'TryHackMe Pre Security + Cyber Security 101',
    issuer: 'TryHackMe',
    credentialId: '',
    issuedDate: 'Starting Dec 2026 • In Progress',
    verifyUrl: 'https://tryhackme.com/p/brianmagala',
    notes:
      'First learning paths of Phase 1: networking, Linux, web basics and security fundamentals. Verified completion badges will be linked here.',
    imageDataUrl: '',
    borderColor: '#A3E635',
    overlayType: 'border-shadow',
    lightningColor: '#A3E635',
    lightningStyle: 'perimeter',
    lightningSpeed: 'subtle',
    screenTheme: 'matrix-green',
    effects: ['green-scanlines', 'phosphor-glow', 'holo-seal', 'spark-corners'],
    status: 'Published',
    featured: true,
    isBuiltIn: true,
  },
  {
    id: 'builtin-portswigger-bsw',
    title: 'PortSwigger Web Security Academy',
    issuer: 'PortSwigger',
    credentialId: '',
    issuedDate: 'Planned • Phase 3 (2027) • Free labs',
    verifyUrl: 'https://portswigger.net/web-security',
    notes:
      'Planned learning path: SQL injection, XSS, CSRF, authentication and access-control labs. Progress will be logged in the Labs section.',
    imageDataUrl: '',
    borderColor: '#22D3EE',
    overlayType: 'border-shadow',
    lightningColor: '#22D3EE',
    lightningStyle: 'corner-arcs',
    lightningSpeed: 'subtle',
    screenTheme: 'cyber-cyan',
    effects: ['hud-brackets', 'hover-levitate'],
    status: 'Published',
    featured: true,
    isBuiltIn: true,
  },
  {
    id: 'builtin-htb-cpts',
    title: 'Hack The Box CPTS: Planned Goal',
    issuer: 'Hack The Box',
    credentialId: '',
    issuedDate: 'Planned • Phase 3 (2028)',
    verifyUrl: 'https://academy.hackthebox.com',
    notes:
      'Not earned yet. A target on my roadmap after the TryHackMe and PortSwigger foundations. This card will be replaced by the real credential when earned.',
    imageDataUrl: '',
    borderColor: '#84CC16',
    overlayType: 'border-shadow',
    lightningColor: '#A3E635',
    lightningStyle: 'storm-bolts',
    lightningSpeed: 'subtle',
    screenTheme: 'matrix-green',
    effects: ['hud-brackets', 'hover-levitate'],
    status: 'Published',
    featured: false,
    isBuiltIn: true,
  },
];

export const TERMINAL_WELCOME_MESSAGE = [
  'KALI LINUX SEC-OPS TERMINAL v4.2 [Linux kali-sec-ops 6.8.0-kali3-amd64]',
  'Type "sudo help" or "help" for commands, or "labs" to inspect security labs.',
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
  '  certs / sudo certs  Inspect earned credentials & planned training objectives',
  '  sudo nmap <ip>      Run simulated SYN & service version port scan',
  '  sudo tcpdump        Capture and dissect simulated live TCP/DNS frames',
  '  sudo iptables -L    Inspect active kernel firewall & IDS quarantine chains',
  '  sudo nikto          Run simulated web security header & vulnerability check',
  '  ps / uptime / free  Inspect active security daemons, uptime, and memory usage',
  '  uname -a / id / ip  Display Kali kernel, active identity, and lab interfaces',
  '  skills / projects   View portfolio technical stack and implemented systems',
  '  about / contact     Display Brian Magala profile and contact details',
  '  sudo hire           Initiate fast-track hiring sequence [CONFIDENTIAL]',
  '  sudo su / exit      Elevate to simulated root shell (root@kali-sec-ops) or exit back',
  '  history / sudo -l   View executed shell history or check sudo sandbox privileges',
  '  matrix / clear      Toggle theme accent or clear terminal buffer (Tab: autocomplete)',
];
