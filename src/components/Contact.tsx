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
  Terminal,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'motion/react';
import { DEVELOPER_INFO } from '../data/portfolioData';
import { useSiteConfig } from '../context/SiteConfigContext';
import { ContactFormData } from '../types';

export const Contact: React.FC = () => {
  const { siteConfig } = useSiteConfig();
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [buttonState, setButtonState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [copiedEmail, setCopiedEmail] = useState(false);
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
      setErrorMessage('Please provide your name, email address, and message.');
      return;
    }

    setButtonState('sending');

    setTimeout(() => {
      setButtonState('sent');

      setTimeout(() => {
        setButtonState('idle');
        setFormData({
          name: '',
          email: '',
          subject: '',
          message: '',
        });
      }, 4000);
    }, 900);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(siteConfig.contactEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <section id="contact" className="fx-section py-20 sm:py-24 relative bg-[#0D1728] border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl mb-12"
        >
          <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#22D3EE] block mb-2">
            Contact
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight mb-3">
            Get in <span className="text-[#A3E635]">Touch</span>
          </h2>
          <p className="text-[#94A3B8] text-base leading-relaxed">
            Interested in cybersecurity internships, technical collaboration, or discussing security projects and labs? Reach out directly below.
          </p>
        </motion.div>

        {/* Two Column Layout: Form & Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <div className="fx-card bg-[#111F33] border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <span className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#A3E635]" />
                  Send a Message
                </span>
                <span className="text-xs font-mono text-[#94A3B8]">
                  Direct Portfolio Inquiry
                </span>
              </div>

              {errorMessage && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono text-[#94A3B8] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      id="contact-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      required
                      className="w-full bg-[#080E19] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-[#F8FAFC] placeholder:text-slate-600 focus:outline-none focus:border-[#A3E635] transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-mono text-[#94A3B8] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="contact-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                      className="w-full bg-[#080E19] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-[#F8FAFC] placeholder:text-slate-600 focus:outline-none focus:border-[#A3E635] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-mono text-[#94A3B8] mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="contact-subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Internship, security lab, or project inquiry"
                    className="w-full bg-[#080E19] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-[#F8FAFC] placeholder:text-slate-600 focus:outline-none focus:border-[#A3E635] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono text-[#94A3B8] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    required
                    className="w-full bg-[#080E19] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-[#F8FAFC] placeholder:text-slate-600 focus:outline-none focus:border-[#A3E635] transition-colors resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="text-xs text-[#94A3B8]">
                    Typical reply within <span className="text-[#A3E635] font-medium">24 hours</span>
                  </span>

                  <button
                    type="submit"
                    id="contact-submit-btn"
                    disabled={buttonState === 'sending' || buttonState === 'sent'}
                    className={`w-full sm:w-auto px-6 py-3 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                      buttonState === 'sending'
                        ? 'bg-amber-400 text-[#080E19] cursor-wait'
                        : buttonState === 'sent'
                        ? 'bg-[#84CC16] text-[#080E19]'
                        : 'bg-[#A3E635] text-[#080E19] hover:bg-[#84CC16]'
                    }`}
                  >
                    {buttonState === 'sending' && (
                      <>
                        <span className="w-4 h-4 border-2 border-[#080E19] border-t-transparent rounded-full animate-spin" />
                        <span>Sending...</span>
                      </>
                    )}

                    {buttonState === 'sent' && (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Message Sent</span>
                      </>
                    )}

                    {buttonState === 'idle' && (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>

          {/* Right Column: Direct Channels */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5 space-y-5"
          >
            {/* Direct Email Card */}
            <div className="fx-card bg-[#111F33] border border-[#A3E635]/25 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-[#A3E635] uppercase tracking-wider flex items-center gap-1.5 font-semibold">
                  <Mail className="w-4 h-4" />
                  Professional Email
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#A3E635]" />
                      <span className="text-[#A3E635]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="text-base sm:text-lg font-semibold text-[#F8FAFC] hover:text-[#A3E635] transition-colors font-mono block break-all mb-2"
              >
                {siteConfig.contactEmail}
              </a>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                {siteConfig.availability}. Direct email is the fastest way to reach me for internships, mentorship, or technical collaboration.
              </p>
            </div>

            {/* Social & Lab Profiles */}
            <div className="fx-card bg-[#111F33] border border-slate-800 p-6 rounded-2xl">
              <span className="text-xs font-mono text-[#22D3EE] uppercase tracking-wider font-semibold block mb-4">
                Profiles & Platforms
              </span>

              <div className="space-y-3 text-sm">
                <a
                  href={siteConfig.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800 hover:border-[#A3E635]/50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[#080E19] text-[#A3E635]">
                      <Linkedin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#F8FAFC] font-medium block">LinkedIn</span>
                      <span className="text-xs font-mono text-[#94A3B8] block truncate">
                        in/semakula-brian-magala
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#94A3B8] group-hover:text-[#A3E635] shrink-0" />
                </a>

                <a
                  href={siteConfig.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800 hover:border-[#A3E635]/50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[#080E19] text-[#A3E635]">
                      <Github className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#F8FAFC] font-medium block">GitHub</span>
                      <span className="text-xs font-mono text-[#94A3B8] block truncate">
                        @brianmagala
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#94A3B8] group-hover:text-[#A3E635] shrink-0" />
                </a>

                <a
                  href={siteConfig.tryhackmeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-[#0D1728] border border-slate-800 hover:border-[#22D3EE]/50 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[#080E19] text-[#22D3EE]">
                      <Terminal className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#F8FAFC] font-medium block">TryHackMe</span>
                      <span className="text-xs font-mono text-[#94A3B8] block truncate">
                        tryhackme.com/p/brianmagala
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#94A3B8] group-hover:text-[#22D3EE] shrink-0" />
                </a>
              </div>
            </div>

            {/* PGP Key Note */}
            <div className="fx-card p-5 rounded-2xl bg-[#080E19] border border-slate-800 text-xs font-mono">
              <span className="text-[#94A3B8] uppercase tracking-wider block mb-1.5">
                PGP Public Key
              </span>
              <p className="text-[#94A3B8]">
                {DEVELOPER_INFO.pgpFingerprint}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
