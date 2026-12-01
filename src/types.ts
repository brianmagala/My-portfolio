export type ProjectCategory = 'All' | 'Java' | 'Python' | 'PHP/Web' | 'Cyber/Networking';

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Java' | 'Python' | 'PHP/Web' | 'Cyber/Networking';
  techStack: string[];
  description: string;
  architectureDetails: string;
  keyFeatures: string[];
  metrics: string;
  githubUrl: string;
  liveDemoUrl: string;
  statusBadge: string;
  codeSnippet?: string;
  demoType: 'packet-analyzer' | 'port-scanner' | 'auth-system' | 'intrusion-detection';
  featured?: boolean;
  archived?: boolean;
  isBuiltIn?: boolean;
  authorUid?: string;
}

export interface SiteConfigSettings {
  operatorTitle: string;
  location: string;
  availability: string;
  systemStatus: string;
  bio: string;
  philosophy: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  tryhackmeUrl: string;
  specializations: string[];
  roles: string[];
  maintenanceBanner: string;
  showLabsSection: boolean;
  showDefenseGrid: boolean;
}

export interface SkillItem {
  name: string;
  proficiency: number; // 0 to 100
  level: string; // e.g., 'Advanced', 'Proficient', 'Core Specialty'
  description: string;
  tags: string[];
}

export interface SkillCategory {
  title: string;
  categoryKey: 'languages' | 'cybersecurity' | 'web_databases';
  icon: string;
  description: string;
  skills: SkillItem[];
}

export interface TerminalEntry {
  id: string;
  command: string;
  output: string | string[];
  type: 'command' | 'output' | 'error' | 'success' | 'system';
  timestamp: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type LabCategory =
  | 'Network Forensics'
  | 'Web Security'
  | 'Linux & PrivEsc'
  | 'Penetration Testing'
  | 'Packet Analysis'
  | 'Scripting & Automation'
  | 'Hardware & ICS';

export type LabDifficulty = 'Apprentice' | 'Intermediate' | 'Advanced' | 'Insane';

export type LabStatus = 'Active' | 'Completed' | 'Archived';

export interface LabItem {
  id: string;
  title: string;
  slug: string;
  category: LabCategory;
  difficulty: LabDifficulty;
  environment: string;
  objective: string;
  findings: string;
  tools: string[];
  commands: string[];
  status: LabStatus;
  authorUid?: string;
  isBuiltIn?: boolean;
}

export type CertificateOverlayType = 'lightning' | 'border-shadow' | 'holo-shimmer' | 'none';
export type CertificateLightningStyle = 'storm-bolts' | 'perimeter' | 'corner-arcs';
export type CertificateLightningSpeed = 'subtle' | 'medium' | 'high-voltage';
export type CertificateScreenTheme = 'matrix-green' | 'cyber-cyan' | 'gold-obsidian' | 'stealth-dark';
export type CertificateStatus = 'Published' | 'Draft' | 'Archived';
export type CertificateEffect =
  | 'green-scanlines'
  | 'phosphor-glow'
  | 'hud-brackets'
  | 'holo-seal'
  | 'hover-levitate'
  | 'spark-corners';

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  credentialId: string;
  issuedDate: string;
  verifyUrl: string;
  notes: string;
  imageDataUrl: string;
  borderColor: string;
  overlayType: CertificateOverlayType;
  lightningColor: string;
  lightningStyle: CertificateLightningStyle;
  lightningSpeed: CertificateLightningSpeed;
  screenTheme: CertificateScreenTheme;
  effects: CertificateEffect[];
  status: CertificateStatus;
  featured: boolean;
  authorUid?: string;
  isBuiltIn?: boolean;
}

