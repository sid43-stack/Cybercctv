/**
 * AuthLayout — shared wrapper for Login, Register, Forgot Password pages.
 * Centers the form card on the dark background with the brand logo above.
 */
import React from 'react';
import { Activity, Radar, ShieldCheck, Sparkles } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => (
  <div className="auth-shell min-h-screen bg-soc-bg text-white grid lg:grid-cols-[1.1fr_.9fr]">
    <section className="auth-story relative hidden lg:flex flex-col justify-between overflow-hidden p-14 xl:p-20">
      <div className="absolute -right-24 top-24 h-96 w-96 rounded-full border border-soc-primary/15" />
      <div className="absolute -right-8 top-40 h-64 w-64 rounded-full border border-soc-primary/20" />
      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-soc-primary shadow-lg shadow-soc-primary/25"><ShieldCheck size={23} className="text-white" /></div>
        <div><p className="font-bold tracking-tight">CyberCCTV</p><p className="text-xs text-soc-muted">SECURITY OPERATIONS</p></div>
      </div>
      <div className="relative z-10 max-w-xl py-14">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-soc-primary/20 bg-soc-primary/10 px-3 py-1.5 text-xs font-semibold text-soc-primary"><Sparkles size={14}/> YOUR SECURITY, IN FOCUS</div>
        <h2 className="text-5xl font-semibold leading-[1.08] tracking-tight xl:text-6xl">See the signal.<br/><span className="text-soc-primary">Stop the threat.</span></h2>
        <p className="mt-6 max-w-md text-body leading-7 text-soc-muted">A hands-on command center for log analysis, alert triage, and incident response.</p>
        <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl border border-soc-border bg-soc-card/70 p-4"><Radar className="mb-5 text-soc-primary" size={19}/><p className="text-sm font-semibold">Threat detection</p><p className="mt-1 text-xs text-soc-muted">Rules that surface suspicious activity</p></div>
          <div className="rounded-2xl border border-soc-border bg-soc-card/70 p-4"><Activity className="mb-5 text-soc-warning" size={19}/><p className="text-sm font-semibold">Live visibility</p><p className="mt-1 text-xs text-soc-muted">One view of the security picture</p></div>
        </div>
      </div>
      <p className="relative z-10 text-xs text-soc-subtle">Built for learning. Designed for clarity.</p>
    </section>
    <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
      <div className="w-full max-w-md animate-auth-in">
        <div className="mb-7 flex items-center justify-center gap-3 lg:hidden"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soc-primary shadow-lg shadow-soc-primary/25"><ShieldCheck size={21} className="text-white"/></div><div><p className="font-bold">CyberCCTV</p><p className="text-xs text-soc-muted">Security Operations Center</p></div></div>
        <div className="rounded-3xl border border-soc-border bg-soc-card/90 p-6 shadow-card-md backdrop-blur-xl sm:p-9">{children}</div>
        <p className="mt-6 text-center text-xs text-soc-subtle">© {new Date().getFullYear()} CyberCCTV · College SOC project</p>
      </div>
    </section>
  </div>
);
