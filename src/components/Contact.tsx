import React, { useState } from 'react';
import { 
  Send, 
  Mail, 
  CheckCircle2, 
  Copy, 
  Check, 
  ShieldCheck, 
  Github, 
  Linkedin, 
  Twitter, 
  Terminal, 
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ContactFormData } from '../types';
import { ElectricBorder } from './ElectricBorder';

export const Contact: React.FC = () => {
  const { siteConfig } = useSiteConfig();
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [buttonState, setButtonState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [copiedPgp, setCopiedPgp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please provide your name, valid email, and transmission message.');
      return;
    }

    setButtonState('sending');

    // Simulate secure encrypted dispatch
    setTimeout(() => {
      setButtonState('sent');

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#00F0FF', '#10B981'],
        });
      } catch {
        // Safe fallback
      }

      // Reset form after a few seconds
      setTimeout(() => {
        setButtonState('idle');
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
        });
      }, 4000);
    }, 1200);
  };

  const handleCopyPgp = () => {
    navigator.clipboard.writeText(DEVELOPER_INFO.pgpFingerprint);
    setCopiedPgp(true);
    setTimeout(() => setCopiedPgp(false), 2000);
  };

  return (
    <section id="contact" className="py-24 relative bg-[#0B0F17] cyber-dots">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-xs font-mono text-emerald-400 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>05 // SECURE_TRANSMISSION</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Initialize <span className="text-emerald-400">Communication</span>
          </h2>
          <p className="text-slate-400 max-w-2xl text-base">
            Have a project, security audit, or software development opportunity? Transmit an encrypted message below.
          </p>
        </motion.div>

        {/* Two Column Layout: Form & Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Interactive Contact Form with Dynamic State */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <ElectricBorder color="#10B981" speed={0.95} chaos={0.11} borderRadius={16}>
              <div className="glass-panel p-6 sm:p-8 rounded-2xl relative shadow-2xl">
              {/* Form Window Header */}
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-6 text-xs font-mono">
                <span className="text-cyan-400 flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  DISPATCH_CONSOLE // SSL TLS 1.3
                </span>
                <span className="text-slate-400">ENCRYPTION: 256-BIT</span>
              </div>

              {errorMessage && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-slate-300 mb-1.5 font-medium">
                      Your Name / Handle *
                    </label>
                    <input
                      type="text"
                      id="contact-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Alex Vance"
                      required
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-slate-300 mb-1.5 font-medium">
                      Your Email Address *
                    </label>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. alex@enterprise.com"
                      required
                      className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-slate-300 mb-1.5 font-medium">
                    Subject / Project Scope
                  </label>
                  <input
                    type="text"
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="e.g. Software Developer Opportunity / Cyber Consultation"
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-slate-300 mb-1.5 font-medium">
                    Transmission Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Detail your requirements, project timelines, or tech stack specifications..."
                    required
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors resize-none font-sans text-sm"
                  />
                </div>

                {/* Dynamic Button Feedback State */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span className="text-[11px] text-slate-400">
                    Expected response window: <span className="text-emerald-400 font-bold">&lt; 24 Hours</span>
                  </span>

                  <button
                    type="submit"
                    id="contact-submit-btn"
                    disabled={buttonState === 'sending' || buttonState === 'sent'}
                    className={`w-full sm:w-auto px-6 py-3 rounded-lg font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      buttonState === 'sending'
                        ? 'bg-amber-400 text-slate-950 cursor-wait'
                        : buttonState === 'sent'
                        ? 'bg-emerald-400 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.5)]'
                        : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                    }`}
                  >
                    {buttonState === 'sending' && (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>Sending [Encrypted]...</span>
                      </>
                    )}

                    {buttonState === 'sent' && (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Sent! Transmission Confirmed</span>
                      </>
                    )}

                    {buttonState === 'idle' && (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Transmission</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
            </ElectricBorder>
          </motion.div>

          {/* Right Column: Direct Channels, Socials & PGP */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 space-y-6"
          >
            {/* Direct Email Card */}
            <div className="glass-panel-emerald p-6 rounded-2xl relative">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider block mb-2 flex items-center gap-1.5">
                <Mail className="w-4 h-4" /> DIRECT INBOX ACCESS
              </span>
              <a 
                href={`mailto:${siteConfig.contactEmail}`}
                className="text-base sm:text-lg font-bold text-white hover:text-cyan-400 transition-colors font-mono block break-all mb-2"
              >
                {siteConfig.contactEmail}
              </a>
              <p className="text-xs text-slate-400">
                Direct mailbox monitored continuously. Priority given to software engineering contracts and security incident consultations.
              </p>
            </div>

            {/* Social Media Channels Strip with Requested Icons */}
            <div className="glass-panel p-6 rounded-2xl">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-4">
                AUTHENTICATED SOCIAL HANDLES
              </span>

              <div className="space-y-3 font-mono text-xs">
                {/* GitHub */}
                <a
                  href={siteConfig.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400 hover:bg-slate-900 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-950 text-cyan-400 group-hover:scale-105 transition-transform">
                      <Github className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white font-bold block">GitHub</span>
                      <span className="text-[11px] text-slate-400">@semakulabrian</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                </a>

                {/* LinkedIn */}
                <a
                  href={siteConfig.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400 hover:bg-slate-900 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-950 text-cyan-400 group-hover:scale-105 transition-transform">
                      <Linkedin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white font-bold block">LinkedIn</span>
                      <span className="text-[11px] text-slate-400">in/semakula-brian-magala</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                </a>

                {/* Twitter / X */}
                <a
                  href={siteConfig.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400 hover:bg-slate-900 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-950 text-cyan-400 group-hover:scale-105 transition-transform">
                      <Twitter className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white font-bold block">Twitter / X</span>
                      <span className="text-[11px] text-slate-400">@semakula_brian</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                </a>

                {/* TryHackMe / HackTheBox */}
                <a
                  href={siteConfig.tryhackmeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-400 hover:bg-slate-900 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-950 text-emerald-400 group-hover:scale-105 transition-transform">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-white font-bold block">TryHackMe / HackTheBox</span>
                      <span className="text-[11px] text-slate-400">Security Lab Profiles</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-emerald-400" />
                </a>
              </div>
            </div>

            {/* PGP Public Key Fingerprint Box */}
            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-400 text-[11px] uppercase tracking-wider">
                  PGP PUBLIC KEY FINGERPRINT
                </span>
                <button
                  onClick={handleCopyPgp}
                  className="flex items-center gap-1 text-[11px] text-cyan-400 hover:underline cursor-pointer"
                >
                  {copiedPgp ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedPgp ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-cyan-300 break-all select-all">
                {DEVELOPER_INFO.pgpFingerprint}
              </div>
            </div>

          </motion.div>

        </div>

      </div>
    </section>
  );
};
