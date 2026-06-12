import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import JoinModal from './JoinModal';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isJoinModalOpen, setIsJoinModalOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-background font-body text-text-primary flex flex-col items-center selection:bg-accent-teal/30">
      {/* Navigation */}
      <nav className="w-full h-[80px] px-8 md:px-[120px] flex items-center justify-between sticky top-0 glass-effect z-50">
        <h1 className="font-heading text-2xl font-bold tracking-tight">FlashForm</h1>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="font-caption text-sm text-text-muted hover:text-accent-teal transition-colors">Features</a>
          <a href="#pricing" className="font-caption text-sm text-text-muted hover:text-accent-teal transition-colors">Pricing</a>
          <a href="#about" className="font-caption text-sm text-text-muted hover:text-accent-teal transition-colors">About</a>
        </div>
        <button 
          onClick={() => navigate({ to: '/register' })}
          className="bg-accent-orange text-text-primary font-caption text-sm font-bold px-5 py-2.5 rounded-sm shadow-lg hover:brightness-110 active:scale-95 transition-all"
        >
          Get Started
        </button>
      </nav>

      {/* Hero Section */}
      <section className="w-full pt-[120px] px-8 md:px-[120px] flex flex-col items-center gap-10">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-accent-teal/10 border border-accent-teal/20 text-accent-teal text-xs font-caption font-bold tracking-wider mb-2">
          NEW: AI-POWERED LOGIC FLOWS
        </div>
        <h2 className="font-heading text-5xl md:text-[72px] font-bold text-center max-w-[900px] leading-[1.1] tracking-tight text-text-primary">
          Share your insights <br />
          <span className="text-gradient-teal">and engage in a dialogue.</span>
        </h2>
        <p className="font-body text-lg md:text-xl text-center max-w-[600px] text-text-muted leading-relaxed">
          Create interactive, high-converting forms in seconds. No coding required. Powered by modern AI for intelligent data collection.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={() => navigate({ to: '/register' })}
            className="bg-accent-orange text-text-primary font-heading text-lg font-bold px-10 py-5 rounded-sm shadow-xl hover:scale-105 active:scale-95 transition-all w-[240px]"
          >
            Create an event
          </button>
          <button 
            onClick={() => setIsJoinModalOpen(true)} 
            className="border border-border text-text-primary font-heading text-lg px-10 py-5 rounded-sm hover:bg-white/5 transition-colors w-[240px]"
          >
            Join an event
          </button>
        </div>
        <div className="w-full max-w-[1000px] aspect-video bg-surface-deep rounded-xl border border-border mt-10 flex items-center justify-center text-text-muted shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-teal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="font-caption text-sm tracking-widest uppercase opacity-50">[ Product Mockup ]</span>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="w-full py-[100px] px-8 md:px-[120px] flex flex-col items-center gap-10">
        <span className="font-caption text-[10px] tracking-[0.3em] text-text-muted uppercase">Trusted by forward-thinking teams</span>
        <div className="flex flex-wrap justify-center gap-12 md:gap-16 items-center opacity-40 grayscale hover:grayscale-0 transition-all">
          {["Acme Corp", "Globex", "Soylent Corp", "Initech", "Umbrella Corp"].map(logo => (
            <span key={logo} className="font-heading text-xl font-bold">{logo}</span>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-[160px] px-8 md:px-[120px] flex flex-col items-center gap-20 bg-surface-deep/30">
        <div className="flex flex-col items-center gap-4 text-center">
          <h3 className="font-heading text-4xl md:text-[48px] font-bold max-w-[700px] leading-tight">
            Turn every chat into <br /> an interactive event
          </h3>
          <div className="w-20 h-1 bg-accent-teal rounded-full" />
        </div>
        <div className="w-full grid md:grid-cols-3 gap-8">
          {[
            { title: "AI Form Builder", desc: "Describe your form in plain English and our AI builds it instantly with optimized questions." },
            { title: "Interactive UX", desc: "Keep users engaged with conversational interfaces, conditional logic, and smooth transitions." },
            { title: "Zero-Download Join", desc: "Share a link + event code. Guests join in browser — no app, no account.", tag: "Higher attendance, zero friction." }
          ].map((f, i) => (
            <div key={i} className="bg-surface p-10 rounded-xl border border-border/50 flex flex-col gap-6 hover:border-accent-teal/50 hover:shadow-2xl hover:-translate-y-2 transition-all group">
              <div className="w-12 h-12 bg-accent-teal/10 rounded-lg flex items-center justify-center group-hover:bg-accent-teal/20 transition-colors">
                <div className="w-6 h-6 border-2 border-accent-teal rounded-sm" />
              </div>
              <h4 className="font-heading text-2xl font-bold tracking-tight">{f.title}</h4>
              <p className="font-body text-base text-text-muted leading-relaxed">{f.desc}</p>
              {f.tag && (
                <div className="mt-auto pt-4 text-xs font-caption font-bold text-accent-live uppercase tracking-widest flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-accent-live rounded-full" />
                  {f.tag}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full py-[180px] px-8 md:px-[120px] bg-surface-deep flex flex-col items-center gap-12 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-accent-teal/5 rounded-full blur-[120px] -z-10" />
        <h3 className="font-heading text-4xl md:text-[56px] font-bold text-center leading-tight">
           Every interaction becomes a business advantage<br /> Ready to get started?
        </h3>
        <button 
          onClick={() => navigate({ to: '/register' })}
          className="bg-accent-orange text-text-primary font-heading text-xl font-bold px-14 py-6 rounded-sm shadow-2xl hover:scale-105 active:scale-95 transition-all"
        >
          Get Started for Free
        </button>
        <p className="font-caption text-sm text-text-muted">No credit card required. Cancel anytime.</p>
      </section>

      {/* Footer */}
      <footer className="w-full py-12 px-8 md:px-[120px] border-t border-border/20 flex flex-col md:flex-row justify-between items-center gap-8 bg-background">
        <div className="flex flex-col gap-2 items-center md:items-start text-center md:text-left">
          <span className="font-heading text-xl font-bold">FlashForm</span>
          <span className="font-caption text-xs text-text-muted">© 2026 FlashForm AI Inc. All rights reserved.</span>
        </div>
        <div className="flex gap-8">
          <a href="#" className="font-caption text-xs text-text-muted hover:text-text-primary">Privacy Policy</a>
          <a href="#" className="font-caption text-xs text-text-muted hover:text-text-primary">Terms of Service</a>
          <a href="#" className="font-caption text-xs text-text-muted hover:text-text-primary">Twitter</a>
        </div>
      </footer>

      {isJoinModalOpen && <JoinModal onClose={() => setIsJoinModalOpen(false)} />}
    </div>
  );
};

export default LandingPage;
