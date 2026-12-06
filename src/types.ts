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

export type BorderTransitionStyle =
  | 'smooth'
  | 'glow-pulse'
  | 'shimmer-sweep'
  | 'lift-glow'
  | 'instant';

export type BorderTransitionSpeed = 'fast' | 'normal' | 'slow';
export type ShimmerSpeed = 'slow' | 'medium' | 'fast';
export type ProfileBorderGlow = 'none' | 'subtle' | 'intense';
export type ProfileFrameStyle = 'rounded' | 'circle' | 'cyber-chamfer';
export type BackgroundPatternStyle = 'grid' | 'dots' | 'clean';

export interface SiteThemeSettings {
  profileHoloShimmer: boolean;
  profileShimmerColor: string;
  profileShimmerSpeed: ShimmerSpeed;
  profileBorderColor: string;
  profileBorderGlow: ProfileBorderGlow;
  profileFrameStyle: ProfileFrameStyle;
  accentPrimaryColor: string;
  accentSecondaryColor: string;
  cardBorderColor: string;
  hoverBorderColor: string;
  borderTransitionStyle: BorderTransitionStyle;
  borderTransitionSpeed: BorderTransitionSpeed;
  cardHoverLift: boolean;
  sectionShimmerOnHover: boolean;
  backgroundPattern: BackgroundPatternStyle;
  heroBgColor: string;
  heroAccentColor: string;
  heroSecondaryColor: string;
  heroGlowIntensity: number;
  heroMatrixSpeed: number;
  heroCharDensity: number;
  heroCircuitOpacity: number;
  heroAnimationIntensity: number;
  heroMatrixEnabled: boolean;
  heroCircuitEnabled: boolean;
  heroNodesEnabled: boolean;
}

export type PortraitPresetId =
  | 'matrix-green'
  | 'htb-green'
  | 'cyber-cyan'
  | 'neon-blue'
  | 'dark-obsidian';

export type PortraitFrameShape = 'card' | 'arch' | 'circle';
export type PortraitDirection = 'clockwise' | 'counterclockwise';
export type PortraitSizeMode = 'compact' | 'standard' | 'large';
export type PortraitAlignMode = 'left' | 'center' | 'right';

export interface PortraitStudioSettings {
  frameShape: PortraitFrameShape;
  portraitZoom: number;
  portraitOffsetX: number;
  portraitOffsetY: number;
  subjectScale: number;
  edgeFeather: number;
  cutoutEnabled: boolean;
  rimLightIntensity: number;
  animationEnabled: boolean;
  ringSpeed: number;
  ringDirection: PortraitDirection;
  glowIntensity: number;
  particleSpeed: number;
  iconAnimationEnabled: boolean;
  bgAnimationIntensity: number;
  primaryNeonColor: string;
  secondaryAccentColor: string;
  bgColor: string;
  ringThickness: number;
  ringCount: number;
  portraitSize: PortraitSizeMode;
  portraitPosition: PortraitAlignMode;
  iconsVisible: boolean;
}

export type SkillExperienceLevel = 'Learning' | 'Developing' | 'Practicing' | 'Demonstrated';

export type SkillCategoryKey =
  | 'networking'
  | 'linux'
  | 'programming'
  | 'ethical_hacking'
  | 'web_security'
  | 'forensics'
  | 'hardware_embedded';

export interface SkillItem {
  name: string;
  level: SkillExperienceLevel;
  description: string;
  tags: string[];
  proficiency?: number;
}

export interface SkillCategory {
  title: string;
  categoryKey: SkillCategoryKey;
  icon: string;
  description: string;
  skills: SkillItem[];
}

export interface TerminalEntry {
  id: string;
  command: string;
  prompt?: string;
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
  screenColor?: string;
  effects: CertificateEffect[];
  status: CertificateStatus;
  featured: boolean;
  authorUid?: string;
  isBuiltIn?: boolean;
}

