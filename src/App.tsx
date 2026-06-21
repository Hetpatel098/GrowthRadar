import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radar, 
  Sparkles, 
  Cpu, 
  Send, 
  Compass, 
  Activity, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  GitMerge, 
  Lock, 
  Copy, 
  Flame, 
  Lightbulb, 
  ChevronRight, 
  Coins, 
  AlertTriangle, 
  Clock, 
  X, 
  ThumbsUp, 
  Share2, 
  ShieldCheck,
  TrendingUp,
  Target,
  Zap,
  Check,
  Code,
  BookOpen,
  ArrowLeft,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import SparklesBackground from './components/SparklesBackground';
import VaporText from './components/VaporText';
import VaporTransition from './components/VaporTransition';
import { VapourTextEffect } from './components/VapourTextEffect';
import GrowthRadarLogo from './components/GrowthRadarLogo';
import { LeadItem, ValidationReport, OpportunityGap, WaitlistResult } from './types';
import { BLOG_POSTS } from './data/blog';

export default function App() {
  // Theme state
  const theme = 'dark';

  // Interactive Tools state
  const [activeTool, setActiveTool] = useState<'leads' | 'validator' | 'gaps'>('leads');
  
  // API interaction states
  const [nicheInput, setNicheInput] = useState('indie developer tools');
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [capturedLeads, setCapturedLeads] = useState<LeadItem[]>([]);
  const [leadsLiveAI, setLeadsLiveAI] = useState(false);

  const [ideaName, setIdeaName] = useState('DevFlow AI');
  const [ideaDesc, setIdeaDesc] = useState('An automated micro-agent that extracts customer requests from discord and converts them into production-ready linear tickets.');
  const [loadingValidation, setLoadingValidation] = useState(false);
  const [validationReport, setValidationReport] = useState<ValidationReport | null>(null);
  const [validationLiveAI, setValidationLiveAI] = useState(false);

  const [sectorInput, setSectorInput] = useState('Automated Micro-SaaS');
  const [loadingGaps, setLoadingGaps] = useState(false);
  const [gapsResult, setGapsResult] = useState<OpportunityGap[]>([]);
  const [gapsLiveAI, setGapsLiveAI] = useState(false);

  // Waitlist states
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [submittingWaitlist, setSubmittingWaitlist] = useState(false);
  const [waitlistSuccessShow, setWaitlistSuccessShow] = useState(false);
  const [waitlistResult, setWaitlistResult] = useState<WaitlistResult | null>(null);
  const [waitlistError, setWaitlistError] = useState('');
  const [totalWaitlistCount, setTotalWaitlistCount] = useState(14842);

  // Clipboard states to feedback user
  const [copiedTextId, setCopiedTextId] = useState<string | null>(null);

  // View/Route state
  const [view, setView] = useState<'main' | 'blog'>('main');
  const [selectedSlug, setSelectedSlug] = useState<string>('validated-ai-startup-ideas-passive-income');

  // FAQ interactive state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Refs for smooth navigation scrolling
  const featuresRef = useRef<HTMLDivElement>(null);
  const playgroundRef = useRef<HTMLDivElement>(null);
  const roadmapRef = useRef<HTMLDivElement>(null);
  const waitlistSectionRef = useRef<HTMLDivElement>(null);

  // On initial mount, pull current waitlist status & preload initial tool assets
  useEffect(() => {
    // Sync HTML class for dark/light state
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Listen for deep links like #blog-post or #blog to toggle views seamlessly and dynamically
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#blog/')) {
        const slug = hash.replace('#blog/', '');
        setSelectedSlug(slug);
        setView('blog');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else if (hash === '#blog') {
        setSelectedSlug('validated-ai-startup-ideas-passive-income');
        setView('blog');
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        setView('main');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Process initial hash address on page load

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Initial trigger to fetch waitlist count and run simple mock scanning
  useEffect(() => {
    fetch('/api/waitlist/count')
      .then(r => r.json())
      .then(data => {
        if (data && data.count) setTotalWaitlistCount(data.count);
      })
      .catch(e => console.log('Waitlist count check skipped', e));

    // Force default scans to give user a rich dashboard on first view
    triggerLeadScan();
    triggerValidatorScan();
    triggerGapsScan();
  }, []);

  const handleCopyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTextId(id);
    setTimeout(() => setCopiedTextId(null), 2500);
  };

  const handleBlogContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const action = target.closest('[data-action]')?.getAttribute('data-action');
    if (action === 'join-waitlist') {
      e.preventDefault();
      window.location.hash = '';
      setView('main');
      setTimeout(() => {
        scrollTo(waitlistSectionRef);
      }, 100);
    }
  };

  // 1. Submit email code
  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!waitlistEmail || !waitlistEmail.includes('@')) {
      setWaitlistError("Invalid email address format. Please check again.");
      return;
    }
    setWaitlistError('');
    setSubmittingWaitlist(true);
    setWaitlistSuccessShow(false);

    try {
      const response = await fetch('/api/waitlist/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: waitlistEmail })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setWaitlistSuccessShow(true);
        setTotalWaitlistCount(data.totalJoined);
        // Delay final receipt render to show off the beautiful checkmark drawing animation
        setTimeout(() => {
          setWaitlistResult(data);
        }, 2200);
      } else {
        setWaitlistError(data.error || "An error occurred. Please try again.");
      }
    } catch (err) {
      setWaitlistError("Unable to establish backend link. Session memory retained.");
    } finally {
      setSubmittingWaitlist(false);
    }
  };

  // 2. Scan AI Leads
  const triggerLeadScan = async () => {
    if (!nicheInput.trim()) return;
    setLoadingLeads(true);

    try {
      const res = await fetch('/api/generate-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche: nicheInput })
      });
      const data = await res.json();
      if (data.leads) {
        setCapturedLeads(data.leads);
        setLeadsLiveAI(!!data.liveAI);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLeads(false);
    }
  };

  // 3. SaaS viability Swot audit
  const triggerValidatorScan = async () => {
    if (!ideaName.trim() || !ideaDesc.trim()) return;
    setLoadingValidation(true);

    try {
      const res = await fetch('/api/validate-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ideaName, description: ideaDesc })
      });
      const data = await res.json();
      if (data.validation) {
        setValidationReport(data.validation);
        setValidationLiveAI(!!data.liveAI);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingValidation(false);
    }
  };

  // 4. Discover market gaps
  const triggerGapsScan = async () => {
    setLoadingGaps(true);

    try {
      const res = await fetch('/api/find-gaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sector: sectorInput })
      });
      const data = await res.json();
      if (data.gaps) {
        setGapsResult(data.gaps);
        setGapsLiveAI(!!data.liveAI);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingGaps(false);
    }
  };

  // Scroll utilities
  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => {
    if (view !== 'main') {
      window.location.hash = '';
      setView('main');
      setTimeout(() => {
        ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    } else {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className={`min-h-screen relative transition-colors duration-500 selection:bg-blue-500/30 selection:text-blue-200 ${theme === 'dark' ? 'bg-[#050505] text-zinc-100' : 'bg-[#FAFCFF] text-zinc-800'}`}>
      
      {/* Noise overlay for premium SaaS look */}
      <div className="noise-overlay" />

      {/* Modern floating top header */}
      <header className={`sticky top-0 z-50 w-full backdrop-blur-md border-b transition-colors duration-300 ${theme === 'dark' ? 'border-zinc-900/80 bg-black/60' : 'border-zinc-200 bg-white/70'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { window.location.hash = ''; setView('main'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <div className="relative flex h-11 w-11 items-center justify-center">
              <GrowthRadarLogo size={44} showComingSoon={false} animate={true} />
            </div>
            <div>
              <span className="font-display font-black text-lg md:text-xl tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent flex items-center gap-1.5">
                GROWTH<span className="text-blue-500">RADAR</span>
              </span>
              <p className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase -mt-1 hidden md:block">AI Intelligence Hub</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1.5 bg-zinc-900/5 dark:bg-zinc-900/60 p-1.5 rounded-full border border-zinc-200/50 dark:border-zinc-800/80">
            <button 
              onClick={() => scrollTo(featuresRef)}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all cursor-pointer ${view === 'main' ? 'text-zinc-300 hover:text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Platform Core
            </button>
            <button 
              onClick={() => scrollTo(playgroundRef)}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all cursor-pointer ${view === 'main' ? 'text-zinc-300 hover:text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Interactive Hub
            </button>
            <button 
              onClick={() => scrollTo(roadmapRef)}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all cursor-pointer ${view === 'main' ? 'text-zinc-300 hover:text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Development Map
            </button>
            <button 
              onClick={() => {
                window.location.hash = '#blog/validated-ai-startup-ideas-passive-income';
              }}
              className={`text-xs font-semibold px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 border cursor-pointer ${view === 'blog' ? 'bg-blue-500/15 border-blue-500/30 text-blue-400' : 'text-zinc-400 hover:text-white border-transparent'}`}
            >
              <BookOpen size={12} />
              <span>Deep Insights</span>
              <span className="flex h-1 w-1 rounded-full bg-blue-500 animate-pulse" />
            </button>
          </nav>

          <div className="flex items-center gap-3">
            {/* Glowing waitlist trigger button */}
            <button 
              onClick={() => scrollTo(waitlistSectionRef)}
              className="hidden sm:flex text-xs font-bold font-mono tracking-tight text-white bg-gradient-to-r from-blue-600 to-indigo-600 px-4.5 py-2.5 rounded-xl transition-all shadow-md shadow-blue-500/15 hover:shadow-blue-500/25 hover:scale-[1.02]"
            >
              Join Early Fleet
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 animate-fade-in">
        {view === 'blog' ? (
          <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 text-left relative z-10" onClick={handleBlogContainerClick}>
            <button 
              onClick={() => { window.location.hash = ''; setView('main'); }} 
              className="inline-flex items-center gap-2.5 text-xs font-bold font-mono text-zinc-400 hover:text-white transition-all bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 cursor-pointer mb-10 shadow-sm hover:border-zinc-700 hover:bg-zinc-955"
            >
              <ArrowLeft size={13} className="text-blue-400 animate-pulse" />
              <span>Back to Growth Intelligence Hub</span>
            </button>
            
            {/* Embedded Blog Post Details */}
            <div className="bg-zinc-950/50 border border-zinc-900/80 p-6 md:p-12 rounded-3xl backdrop-blur-md relative overflow-hidden shadow-[0_0_50px_rgba(37,99,235,0.05)]">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-blue-500/10 to-transparent blur-3xl rounded-full pointer-events-none" />
              <div 
                className="blog-content shadow-inner" 
                dangerouslySetInnerHTML={{ __html: (BLOG_POSTS.find(p => p.slug === selectedSlug) || BLOG_POSTS[0]).contentHtml }} 
              />
            </div>
          </div>
        ) : (
          <>
            {/* 1. HERO SECTION */}
        <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-32 px-4 md:px-8">
          {/* Injecting high-fidelity sparkles on background */}
          <SparklesBackground />

          <div className="max-w-5xl mx-auto text-center relative z-10">
            {/* Upper label announcement */}
            <div className={`inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border mb-8 backdrop-blur-md relative z-20 text-xs font-semibold font-mono shadow-lg select-none transition-all duration-300 ${theme === 'dark' ? 'border-blue-500/30 bg-zinc-950/80 text-blue-300 hover:border-blue-500/50' : 'border-blue-200/80 bg-white/90 text-blue-700 hover:border-blue-300 shadow-sm'}`}>
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              <span className="tracking-tight">RADAR DEPLOYMENT v2.6 ACTIVE IN BETA</span>
            </div>

            {/* Glowing neon title with Vapour Text Effects */}
            <div className="relative inline-flex flex-wrap justify-center gap-x-1 md:gap-x-2 mb-4 select-none">
              <div className="absolute inset-0 bg-blue-500/5 blur-3xl opacity-80 rounded-full pointer-events-none" />
              <VapourTextEffect 
                text="GROWTH" 
                letterClassName="text-5xl md:text-8xl font-black font-display tracking-tight text-white inline-block cursor-default select-none pb-1"
                glowColor="rgba(59, 130, 246, 0.45)"
              />
              <VapourTextEffect 
                text="RADAR" 
                letterClassName="text-5xl md:text-8xl font-black font-display tracking-tight text-blue-500 inline-block cursor-default select-none pb-1"
                glowColor="rgba(14, 165, 233, 0.55)"
              />
            </div>

            {/* Under-title Subheader statement */}
            <h2 className={`text-base md:text-xl font-medium tracking-tight max-w-3xl mx-auto mt-2 leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
              GrowthRadar helps founders and developers discover AI-powered startup ideas, SaaS opportunities, and trending business insights in real time. We scan deep digital communities to extract high-intent buyer signals and instantly validate micro-SaaS opportunities.
            </h2>

            {/* Vapor revolving target states */}
            <div className="mt-8 mb-10">
              <p className="text-xs uppercase font-mono tracking-widest text-zinc-500 mb-2">Automated Directives</p>
              <VaporText />
            </div>

            {/* CTA Interaction Row */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => scrollTo(waitlistSectionRef)}
                className="liquid-glass w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-sm tracking-tight text-white bg-blue-600/10 hover:bg-blue-600/20 flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>Instantly Join Waitlist</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/20">Free</span>
                <ArrowRight className="h-4 w-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button 
                onClick={() => scrollTo(playgroundRef)}
                className={`w-full sm:w-auto px-8 py-4 rounded-xl font-medium text-sm border flex items-center justify-center gap-2 transition-all duration-300 ${theme === 'dark' ? 'bg-zinc-900/60 hover:bg-zinc-900 text-zinc-300 border-zinc-800' : 'bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-300'}`}
              >
                <span>Explore Live Playground</span>
                <Cpu size={16} className="text-indigo-400" />
              </button>
            </div>

            {/* Waitlist stats ticker */}
            <div className="mt-8 flex items-center justify-center gap-4 text-xs font-mono text-zinc-500">
              <div className="flex -space-x-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 border-2 border-black flex items-center justify-center text-[8px] font-bold text-white">IH</span>
                <span className="w-6 h-6 rounded-full bg-purple-600 border-2 border-black flex items-center justify-center text-[8px] font-bold text-white">YN</span>
                <span className="w-6 h-6 rounded-full bg-indigo-600 border-2 border-black flex items-center justify-center text-[8px] font-bold text-white">AJ</span>
              </div>
              <div>
                <span className="text-zinc-200 dark:text-zinc-300 font-bold font-sans">
                  {totalWaitlistCount.toLocaleString()}
                </span> builders listening intently on signal radar channels.
              </div>
            </div>
          </div>
        </section>

        {/* 2. VAPOR ENGINE STATE TRANSITION SWITCHER */}
        <VaporTransition />

        {/* 3. CORE BENEFITS & FEATURE CARDS */}
        <section ref={featuresRef} className="py-20 px-4 md:px-8 relative">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white dark:text-white flex items-center justify-center gap-2">
                <span>Core Ecosystem Intelligence</span>
                <Compass className="h-8 w-8 text-indigo-500 animate-spin-slow" />
              </h2>
              <p className={`text-sm md:text-base mt-3 max-w-2xl mx-auto ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                GrowthRadar operates 24/7 background AI scouts that process conversations across IndieHackers, Reddit, and X.
              </p>
            </div>

            {/* Bento Grid 3 High Polish Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Card 1: Lead Finder */}
              <div 
                onClick={() => { setActiveTool('leads'); scrollTo(playgroundRef); }}
                className={`group relative rounded-2xl border p-8 cursor-pointer transition-all duration-300 hover:scale-[1.01] ${theme === 'dark' ? 'bg-zinc-950/70 border-zinc-850/80 hover:border-blue-500/40 shadow-xl' : 'bg-white border-zinc-200 hover:border-blue-500/30 shadow-md'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                    <Activity size={24} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-display font-extrabold text-xl text-white dark:text-white">AI Lead Finder</h3>
                    <span className="text-[9px] font-mono tracking-widest text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">INTENT SCANS</span>
                  </div>
                  <p className={`text-sm leading-relaxed mb-6 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Detect high-intent buyers looking for custom micro-SaaS solutions. Scrapes active pains, provides ready-to-send high engagement cold emails.
                  </p>
                  <ul className="space-y-2 mb-8 text-xs text-zinc-400 font-mono">
                    <li className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={13} className="text-blue-500" /> Sentiment pain detection
                    </li>
                    <li className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={13} className="text-blue-500" /> 1-Click personalized draft
                    </li>
                  </ul>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-blue-400 group-hover:text-blue-300">
                    <span>LAUNCH SCANNER</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>

              {/* Card 2: SaaS Validator */}
              <div 
                onClick={() => { setActiveTool('validator'); scrollTo(playgroundRef); }}
                className={`group relative rounded-2xl border p-8 cursor-pointer transition-all duration-300 hover:scale-[1.01] ${theme === 'dark' ? 'bg-zinc-950/70 border-zinc-850/80 hover:border-purple-500/40 shadow-xl' : 'bg-white border-zinc-200 hover:border-purple-500/30 shadow-md'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
                    <Cpu size={24} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-display font-extrabold text-xl text-white dark:text-white">SaaS Validator</h3>
                    <span className="text-[9px] font-mono tracking-widest text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded">SWOT ANALYSIS</span>
                  </div>
                  <p className={`text-sm leading-relaxed mb-6 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Test project feasibility. Returns a critical validation scorecard, competitor weaknesses, and step-by-step low-investment MVP plans.
                  </p>
                  <ul className="space-y-2 mb-8 text-xs text-zinc-400 font-mono">
                    <li className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={13} className="text-purple-500" /> Deep market risk rating
                    </li>
                    <li className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={13} className="text-purple-550" /> Suggested pricing tiers
                    </li>
                  </ul>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-400 group-hover:text-purple-300">
                    <span>LAUNCH VALIDATION</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>

              {/* Card 3: Opportunity Engine */}
              <div 
                onClick={() => { setActiveTool('gaps'); scrollTo(playgroundRef); }}
                className={`group relative rounded-2xl border p-8 cursor-pointer transition-all duration-300 hover:scale-[1.01] ${theme === 'dark' ? 'bg-zinc-950/70 border-zinc-850/80 hover:border-[#14b8a6]/40 shadow-xl' : 'bg-white border-zinc-200 hover:border-[#14b8a6]/30 shadow-md'}`}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 mb-6 group-hover:scale-110 transition-transform">
                    <Sparkles size={24} />
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-display font-extrabold text-xl text-white dark:text-white">Gap Scout</h3>
                    <span className="text-[9px] font-mono tracking-widest text-teal-400 bg-teal-400/10 px-2 py-0.5 rounded">UNTAPPED SLOTS</span>
                  </div>
                  <p className={`text-sm leading-relaxed mb-6 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Locate dynamic industry gaps and unmet developer requests. Predicts potential monthly recurring revenue target, difficulty, and stack.
                  </p>
                  <ul className="space-y-2 mb-8 text-xs text-zinc-400 font-mono">
                    <li className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={13} className="text-teal-500" /> MRR viability projections
                    </li>
                    <li className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={13} className="text-teal-500" /> Pre-configured dev stack
                    </li>
                  </ul>
                  <div className="flex items-center gap-2 text-xs font-mono font-bold text-teal-400 group-hover:text-teal-300">
                    <span>LAUNCH ENGINE</span>
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 4. INTERACTIVE HUB & PLAYGROUND DASHBOARD (CRITICAL ASSET) */}
        <section 
          ref={playgroundRef}
          className={`py-20 px-4 md:px-8 border-y transition-colors duration-300 ${theme === 'dark' ? 'bg-zinc-950/40 border-zinc-900' : 'bg-blue-50/20 border-zinc-200'}`}
        >
          <div className="max-w-7xl mx-auto">
            
            {/* Header section with interactive tools selecter */}
            <div className="text-center mb-12">
              <span className="text-xs font-mono text-blue-500 tracking-widest uppercase">GrowthRadar Sandbox Workspace</span>
              <h2 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white dark:text-white mt-1">
                Zero-Code AI Radar Controls
              </h2>
              <p className={`text-sm max-w-xl mx-auto mt-2 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-650'}`}>
                Toggle tool commands below and watch the intelligence platform calculate leads and models in real-time.
              </p>

              {/* Real-time selector tabs */}
              <div className="flex justify-center mt-8">
                <div className="inline-flex p-1 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-xl overflow-x-auto max-w-full">
                  <button
                    onClick={() => setActiveTool('leads')}
                    className={`flex items-center gap-2 text-xs font-bold px-5 py-3 rounded-xl transition-all whitespace-nowrap ${activeTool === 'leads' ? 'bg-blue-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'}`}
                  >
                    <Activity size={15} />
                    <span>AI Lead Finder</span>
                  </button>
                  <button
                    onClick={() => setActiveTool('validator')}
                    className={`flex items-center gap-2 text-xs font-bold px-5 py-3 rounded-xl transition-all whitespace-nowrap ${activeTool === 'validator' ? 'bg-purple-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'}`}
                  >
                    <Cpu size={15} />
                    <span>SaaS Idea Validator</span>
                  </button>
                  <button
                    onClick={() => setActiveTool('gaps')}
                    className={`flex items-center gap-2 text-xs font-bold px-5 py-3 rounded-xl transition-all whitespace-nowrap ${activeTool === 'gaps' ? 'bg-teal-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'}`}
                  >
                    <Sparkles size={15} />
                    <span>Opportunity Gap Radar</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sandbox Canvas layout */}
            <div className={`rounded-3xl border shadow-2xl overflow-hidden transition-all duration-300 ${theme === 'dark' ? 'bg-black/80 border-zinc-800' : 'bg-white border-zinc-200'}`}>
              
              {/* Top Controls Bar */}
              <div className="border-b border-zinc-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-zinc-950/60">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-zinc-500">|</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-zinc-400 tracking-tight">COGNITION ENGINE STATUS:</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      LIVE AI ROUTER
                    </span>
                  </div>
                </div>

                <div className="text-xs font-mono text-zinc-400 flex items-center gap-2">
                  <span>API Link: </span>
                  <span className="text-blue-400 select-all bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                    {activeTool === 'leads' ? '/api/generate-leads' : activeTool === 'validator' ? '/api/validate-idea' : '/api/find-gaps'}
                  </span>
                </div>
              </div>

              {/* Main Content Layout with 2 columns: Input & Live Output */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                
                {/* Inputs Column */}
                <div className="lg:col-span-4 border-r border-zinc-800 p-6 sm:p-8 bg-zinc-950/30 flex flex-col justify-between">
                  <div>
                    {activeTool === 'leads' && (
                      <div className="space-y-6">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">Target Niche</label>
                            <span className="text-[10px] text-zinc-500">Press Scan to trigger AI</span>
                          </div>
                          <input
                            type="text"
                            value={nicheInput}
                            onChange={(e) => setNicheInput(e.target.value)}
                            className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                            placeholder="e.g. newsletter sponsors, supabase plugins..."
                          />
                        </div>

                        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-4 text-xs space-y-3">
                          <h4 className="font-semibold text-zinc-300 flex items-center gap-1.5 uppercase tracking-wide text-[10px] font-mono">
                            <Activity size={12} className="text-blue-400" /> Lead Radar Telemetry
                          </h4>
                          <p className="text-zinc-400 leading-relaxed">
                            GrowthRadar scans active threads looking for words like <span className="text-blue-300 font-mono">"alternative"</span>, <span className="text-blue-300 font-mono">"budget tools"</span>, or <span className="text-blue-300 font-mono">"how do I"</span>.
                          </p>
                          <div className="pt-2 border-t border-zinc-855 flex items-center justify-between text-zinc-500 font-mono text-[9px]">
                            <span>CHANNELS: REDDIT, X, HN</span>
                            <span>LATENCY: 0.12s</span>
                          </div>
                        </div>

                        {/* Presets */}
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">Try popular niches:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {['newsletter monetization', 'SaaS marketing agencies', 'notion templates'].map((preset) => (
                              <button
                                key={preset}
                                onClick={() => { setNicheInput(preset); }}
                                className="text-[11px] font-mono px-2.5 py-1 rounded bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-blue-500/40 hover:text-blue-300 transition-all"
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTool === 'validator' && (
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div>
                            <label className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400 block mb-2">Idea Title</label>
                            <input
                              type="text"
                              value={ideaName}
                              onChange={(e) => setIdeaName(e.target.value)}
                              className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all font-mono"
                              placeholder="e.g. ChatDoc Builder"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400 block mb-2">Core Workflow Description</label>
                            <textarea
                              rows={4}
                              value={ideaDesc}
                              onChange={(e) => setIdeaDesc(e.target.value)}
                              className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-all font-mono text-xs leading-relaxed"
                              placeholder="Describe the SaaS logic cleanly..."
                            />
                          </div>
                        </div>

                        {/* Presets */}
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">Load preset ideas:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { n: 'Automated SEO Writer', d: 'A pipeline that reads current hacker news keywords and deploys localized blog content instantly.' },
                              { n: 'No-Code Web Scraper', d: 'Chrome extension allowing founders to convert any social feed into a dynamic clean API without code.' }
                            ].map((preset) => (
                              <button
                                key={preset.n}
                                onClick={() => { setIdeaName(preset.n); setIdeaDesc(preset.d); }}
                                className="text-[10px] font-mono text-left px-2 py-1.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-purple-500/40 hover:text-purple-300 transition-all block w-full truncate"
                              >
                                {preset.n}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTool === 'gaps' && (
                      <div className="space-y-6">
                        <div>
                          <label className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 block mb-2">Target Market / Industry Sector</label>
                          <input
                            type="text"
                            value={sectorInput}
                            onChange={(e) => setSectorInput(e.target.value)}
                            className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500 transition-all font-mono"
                            placeholder="e.g. artificial intelligence, developer tools..."
                          />
                        </div>

                        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-4 text-xs space-y-3">
                          <h4 className="font-semibold text-zinc-300 flex items-center gap-1.5 uppercase tracking-wide text-[10px] font-mono">
                            <Sparkles size={12} className="text-teal-400" /> Untapped Opportunity Scout
                          </h4>
                          <p className="text-zinc-400 leading-relaxed">
                            Instead of building another CRM, target micro integrations inside specialized developer environments for faster profitability.
                          </p>
                        </div>

                        {/* Presets */}
                        <div className="space-y-2">
                          <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 block">Try Sectors:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {['Cybersecurity Micro-SaaS', 'SEO Marketing', 'Video Translation Tools'].map((preset) => (
                              <button
                                key={preset}
                                onClick={() => { setSectorInput(preset); }}
                                className="text-[11px] font-mono px-2.5 py-1 rounded bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-teal-500/40 hover:text-teal-300 transition-all"
                              >
                                {preset}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Submission Action Button */}
                  <div className="pt-8">
                    {activeTool === 'leads' && (
                      <button
                        onClick={triggerLeadScan}
                        disabled={loadingLeads}
                        className="w-full relative px-6 py-4 rounded-xl text-xs font-bold font-mono uppercase tracking-widest text-white bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 transition-all shadow-lg hover:shadow-blue-500/10 flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        {loadingLeads ? (
                          <>
                            <span className="animate-spin h-4.5 w-4.5 border-2 border-white/30 border-t-white rounded-full" />
                            <span>QUERYING LIVE SENSORS...</span>
                          </>
                        ) : (
                          <>
                            <span>TRIGGER RADAR EXTRACTION</span>
                            <Send size={14} />
                          </>
                        )}
                      </button>
                    )}

                    {activeTool === 'validator' && (
                      <button
                        onClick={triggerValidatorScan}
                        disabled={loadingValidation}
                        className="w-full relative px-6 py-4 rounded-xl text-xs font-bold font-mono uppercase tracking-widest text-white bg-purple-600 hover:bg-purple-550 disabled:bg-zinc-800 transition-all shadow-lg hover:shadow-purple-550/10 flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        {loadingValidation ? (
                          <>
                            <span className="animate-spin h-4.5 w-4.5 border-2 border-white/30 border-t-white rounded-full" />
                            <span>COMPUTING VIABILITY MODEL...</span>
                          </>
                        ) : (
                          <>
                            <span>VALIDATE IDEA VIA AI</span>
                            <Cpu size={14} />
                          </>
                        )}
                      </button>
                    )}

                    {activeTool === 'gaps' && (
                      <button
                        onClick={triggerGapsScan}
                        disabled={loadingGaps}
                        className="w-full relative px-6 py-4 rounded-xl text-xs font-bold font-mono uppercase tracking-widest text-white bg-teal-600 hover:bg-teal-550 disabled:bg-zinc-800 transition-all shadow-lg hover:shadow-teal-550/10 flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        {loadingGaps ? (
                          <>
                            <span className="animate-spin h-4.5 w-4.5 border-2 border-white/30 border-t-white rounded-full" />
                            <span>COMPILING MARKETS GAP MAP...</span>
                          </>
                        ) : (
                          <>
                            <span>LOCATE SECTOR GAPS</span>
                            <Sparkles size={14} />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Outputs Panel Column */}
                <div className={`lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between ${theme === 'dark' ? 'bg-[#060606]' : 'bg-[#FAFCFF]/80'}`}>
                  
                  {/* Outer container */}
                  <div className="relative min-h-[420px]">
                    <AnimatePresence mode="wait">
                      
                      {/* LEADS OUTPUT */}
                      {activeTool === 'leads' && (
                        <motion.div
                          key="leads"
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }}
                          className="space-y-6"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-black font-display text-white dark:text-white flex items-center gap-2">
                                <span>Real-Time Buyer Signal Stream</span>
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[9px] font-mono tracking-widest uppercase">
                                  {leadsLiveAI ? "LIVE GENERATIVE" : "LOCAL CACHED"}
                                </span>
                              </h3>
                              <p className="text-xs text-zinc-500">Query niche: <span className="text-zinc-300 font-mono">"{nicheInput}"</span></p>
                            </div>
                            <div className="text-[10px] font-mono text-zinc-500">
                              3 items loaded
                            </div>
                          </div>

                          {loadingLeads ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                              <div className="relative flex items-center justify-center">
                                <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-blue-400 opacity-20" />
                                <Radar className="h-10 w-10 text-blue-500 animate-spin-slow" />
                              </div>
                              <div>
                                <span className="text-sm font-mono text-zinc-400 block">GEMINI MODEL DEPLOYING RADAR ATOM CHANNELS...</span>
                                <span className="text-xs text-zinc-500">Estimating signal confidence score</span>
                              </div>
                            </div>
                          ) : capturedLeads && capturedLeads.length > 0 ? (
                            <div className="space-y-6">
                              {capturedLeads.map((lead, idx) => (
                                <div 
                                  key={idx} 
                                  className={`rounded-2xl border p-5 transition-all duration-300 ${theme === 'dark' ? 'bg-zinc-950/90 border-zinc-850/60 hover:bg-zinc-900/50 hover:border-blue-500/30' : 'bg-white border-zinc-200 hover:border-blue-500/20 shadow-sm'}`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/60 pb-3 mb-4">
                                    <div className="flex items-center gap-2.5">
                                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-zinc-900 text-zinc-300 border border-zinc-800/80 font-mono">
                                        {lead.platform}
                                      </span>
                                      <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                                        <Code size={10} /> Search query: <span className="text-zinc-400">`{lead.searchQuery}`</span>
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] text-zinc-500 font-mono uppercase">Intent index:</span>
                                      <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-400/20">
                                        {lead.intentScore}%
                                      </span>
                                    </div>
                                  </div>

                                  <div className="space-y-3.5">
                                    <div>
                                      <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Pain Point / Bottleneck Detected</h4>
                                      <p className="text-sm text-zinc-200 dark:text-zinc-200 leading-relaxed font-sans mt-0.5">
                                        {lead.problem}
                                      </p>
                                    </div>

                                    <div>
                                      <h4 className="text-[10px] font-mono text-blue-400 uppercase tracking-widest">Outreach Pitch Workflow</h4>
                                      <p className="text-xs text-zinc-400 leading-relaxed mt-0.5">
                                        {lead.actionableStrategy}
                                      </p>
                                    </div>

                                    {/* Copy Pitch Block */}
                                    <div className="bg-zinc-900/80 rounded-xl p-4 border border-zinc-800/60 relative group-inner">
                                      <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Suggested Outreach Copy</span>
                                        <button
                                          onClick={() => handleCopyToClipboard(lead.pitchExample, `pitch-${idx}`)}
                                          className={`text-[10px] font-mono flex items-center gap-1 transition-colors ${copiedTextId === `pitch-${idx}` ? 'text-emerald-400' : 'text-zinc-400 hover:text-white'}`}
                                        >
                                          {copiedTextId === `pitch-${idx}` ? <Check size={11} /> : <Copy size={11} />}
                                          <span>{copiedTextId === `pitch-${idx}` ? 'Copied' : 'Copy Draft'}</span>
                                        </button>
                                      </div>
                                      <pre className="text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-36">
                                        {lead.pitchExample}
                                      </pre>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-20 text-zinc-500 text-sm">
                              Enter a target niche above and hit Scan to load model leads.
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* VALIDATOR REPORT OUTPUT */}
                      {activeTool === 'validator' && (
                        <motion.div
                          key="validator"
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }}
                          className="space-y-6"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-black font-display text-white dark:text-white flex items-center gap-2">
                                <span>AI Feasibility Validation Card</span>
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 text-[9px] font-mono tracking-widest uppercase">
                                  {validationLiveAI ? "LIVE GENERATIVE" : "LOCAL CACHED"}
                                </span>
                              </h3>
                              <p className="text-xs text-zinc-500">Project scope: <span className="text-zinc-300 font-mono">"{ideaName}"</span></p>
                            </div>
                          </div>

                          {loadingValidation ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                              <div className="relative flex items-center justify-center">
                                <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-purple-400 opacity-20" />
                                <Cpu className="h-10 w-10 text-purple-500 animate-spin-slow" />
                              </div>
                              <div>
                                <span className="text-sm font-mono text-zinc-400 block">AI SIMULATION SCATTERING MATRICES...</span>
                                <span className="text-xs text-zinc-500 font-sans">Drafting competitor threat levels</span>
                              </div>
                            </div>
                          ) : validationReport ? (
                            <div className="space-y-6">
                              
                              {/* Score Dial & Market Demand Summary row */}
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                                <div className="md:col-span-4 rounded-2xl border border-zinc-855 bg-gradient-to-b from-purple-950/10 to-transparent p-5 text-center flex flex-col justify-center items-center">
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Viability Index</span>
                                  <div className="text-4xl md:text-5xl font-black font-display text-purple-400 my-2">
                                    {validationReport.overallScore}<span className="text-xs font-normal text-zinc-500">/100</span>
                                  </div>
                                  <span className={`text-xs font-mono px-3 py-1 bg-purple-500/15 text-purple-300 rounded-full border border-purple-500/25`}>
                                    Medium-High Feasibility
                                  </span>
                                </div>

                                <div className="md:col-span-8 rounded-2xl border border-zinc-855 bg-zinc-950/80 p-5 flex flex-col justify-between">
                                  <div>
                                    <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block">AI Market Demand Summary</span>
                                    <p className="text-xs text-zinc-300 leading-relaxed font-sans mt-1.5">
                                      {validationReport.marketDemand}
                                    </p>
                                  </div>
                                  <div className="pt-3 border-t border-zinc-855/60 mt-3 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                                    <span>RISK LEVEL: {validationReport.riskLevel}</span>
                                    <span className="text-purple-400">{validationReport.pricingStrategy.split(':')[0]}</span>
                                  </div>
                                </div>
                              </div>

                              {/* SWOT Matrix Block */}
                              <div>
                                <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3.5">SWOT Audit Matrix</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  
                                  {/* S / W */}
                                  <div className="space-y-3">
                                    <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-950/5 text-xs text-emerald-300">
                                      <span className="font-bold text-[10px] uppercase font-mono text-emerald-400 block mb-1">Strengths</span>
                                      <ul className="list-disc pl-4 space-y-1">
                                        {validationReport.swot.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                      </ul>
                                    </div>
                                    <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-950/5 text-xs text-rose-300">
                                      <span className="font-bold text-[10px] uppercase font-mono text-rose-450 block mb-1">Weaknesses</span>
                                      <ul className="list-disc pl-4 space-y-1">
                                        {validationReport.swot.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                                      </ul>
                                    </div>
                                  </div>

                                  {/* O / T */}
                                  <div className="space-y-3">
                                    <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-950/5 text-xs text-blue-300">
                                      <span className="font-bold text-[10px] uppercase font-mono text-blue-450 block mb-1">Opportunities</span>
                                      <ul className="list-disc pl-4 space-y-1">
                                        {validationReport.swot.opportunities.map((o, i) => <li key={i}>{o}</li>)}
                                      </ul>
                                    </div>
                                    <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-950/5 text-xs text-amber-350">
                                      <span className="font-bold text-[10px] uppercase font-mono text-amber-400 block mb-1">Threats / Platform Risk</span>
                                      <ul className="list-disc pl-4 space-y-1">
                                        {validationReport.swot.threats.map((t, i) => <li key={i}>{t}</li>)}
                                      </ul>
                                    </div>
                                  </div>

                                </div>
                              </div>

                              {/* Target Audience & Pricing Strategy */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div className="rounded-xl border border-zinc-855 bg-zinc-950/60 p-5">
                                  <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2.5">High-Intent Target Personas</h4>
                                  <div className="space-y-2">
                                    {validationReport.targetAudience.map((audience, i) => (
                                      <div key={i} className="flex items-center gap-2 text-xs bg-zinc-900 border border-zinc-800 rounded-lg p-2.5 text-zinc-200">
                                        <CheckCircle2 size={13} className="text-purple-400 shrink-0" />
                                        <span>{audience}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="rounded-xl border border-zinc-855 bg-zinc-950/60 p-5 flex flex-col justify-between">
                                  <div>
                                    <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">Pricing Strategy & GTM Advice</h4>
                                    <p className="text-xs text-zinc-350 leading-relaxed font-sans pt-1">
                                      {validationReport.pricingStrategy}
                                    </p>
                                  </div>

                                  <div className="rounded-lg bg-rose-500/5 border border-rose-500/20 p-3 text-xs text-rose-350 flex gap-2 mt-4">
                                    <AlertTriangle size={15} className="shrink-0 text-rose-450 mt-0.5" />
                                    <div>
                                      <p className="font-semibold text-[10px] uppercase font-mono text-rose-400">Critical Risk Warning:</p>
                                      <p className="text-[11px] leading-snug text-zinc-400 mt-0.5">{validationReport.riskExplanation}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Interactive MVP Action items */}
                              <div className="rounded-2xl border border-zinc-855 bg-zinc-950/80 p-5">
                                <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3.5">Suggested MVP Road Steps</h4>
                                <div className="space-y-3 pl-2 border-l border-purple-500/30">
                                  {validationReport.roadmap.map((step, idx) => (
                                    <div key={idx} className="relative flex items-start gap-3">
                                      <div className="absolute -left-[14px] top-1.5 w-2 h-2 rounded-full bg-purple-500" />
                                      <div>
                                        <span className="text-[10px] font-mono text-zinc-500 uppercase block">Step {idx + 1}</span>
                                        <p className="text-xs text-zinc-250 mt-0.5">{step}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                            </div>
                          ) : (
                            <div className="text-center py-20 text-zinc-500 text-sm">
                              Enter the SaaS project parameters and click Validate to calculate.
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* OPPORTUNITY ENGINE OUTPUT */}
                      {activeTool === 'gaps' && (
                        <motion.div
                          key="gaps"
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -15 }}
                          className="space-y-6"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-black font-display text-white dark:text-white flex items-center gap-2">
                                <span>Trending High-MRR Opportunity Radar</span>
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 text-[9px] font-mono tracking-widest uppercase">
                                  {gapsLiveAI ? "LIVE GENERATIVE" : "LOCAL CACHED"}
                                </span>
                              </h3>
                              <p className="text-xs text-zinc-500">Sector scope: <span className="text-zinc-300 font-mono">"{sectorInput}"</span></p>
                            </div>
                            <div className="text-[10px] font-mono text-zinc-500">
                              3 key gaps detected
                            </div>
                          </div>

                          {loadingGaps ? (
                            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                              <div className="relative flex items-center justify-center">
                                <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-teal-400 opacity-20" />
                                <Sparkles className="h-10 w-10 text-teal-500 animate-spin-slow" />
                              </div>
                              <div>
                                <span className="text-sm font-mono text-zinc-400 block">AI RADAR SCOUTING SECTOR CHUNKS...</span>
                                <span className="text-xs text-zinc-500">Evaluating MRR and build timelines</span>
                              </div>
                            </div>
                          ) : gapsResult && gapsResult.length > 0 ? (
                            <div className="space-y-6">
                              {gapsResult.map((gap, idx) => (
                                <div 
                                  key={idx} 
                                  className={`rounded-2xl border p-5 transition-all duration-300 ${theme === 'dark' ? 'bg-zinc-950/90 border-zinc-850/60 hover:bg-zinc-900/50 hover:border-teal-500/30' : 'bg-white border-zinc-200 hover:border-teal-500/20 shadow-sm'}`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/60 pb-3 mb-4">
                                    <h4 className="text-base font-extrabold text-teal-400 font-mono flex items-center gap-2">
                                      <Flame size={15} className="text-orange-500 shrink-0" />
                                      {gap.gapTitle}
                                    </h4>

                                    <div className="flex items-center gap-3">
                                      <span className="text-xs font-bold font-mono text-zinc-400">
                                        Build: <span className="text-emerald-400">{gap.timeToBuild}</span>
                                      </span>
                                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-teal-500/10 text-teal-300 border border-teal-500/20">
                                        Est. MRR: {gap.potentialMRR}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="space-y-4">
                                    <div>
                                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                                        {gap.description}
                                      </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                      <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 text-xs text-zinc-400">
                                        <span className="font-bold text-[10px] font-mono text-indigo-400 uppercase tracking-widest block mb-1">Dynamic Differentiator</span>
                                        {gap.uniqueness}
                                      </div>

                                      <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 text-xs text-zinc-400">
                                        <span className="font-bold text-[10px] font-mono text-zinc-550 uppercase tracking-widest block mb-1.5">Recommended Tech Badge</span>
                                        <div className="flex flex-wrap gap-1.5">
                                          {gap.recommendedStack.map((tech) => (
                                            <span key={tech} className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-950 text-zinc-300 border border-zinc-800">
                                              {tech}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-20 text-zinc-500 text-sm">
                              Enter a sector niche and tap locate gaps to query opportunity scores.
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* High Quality Bottom Status telemetry line bar */}
                  <div className="mt-8 pt-4 border-t border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between text-[10px] text-zinc-500 font-mono gap-4">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck size={11} className="text-blue-500" />
                      SECURE OAUTH & SESSION SANDBOXED
                    </span>
                    <span className="hidden sm:inline">GROWTHRADAR v2.6 // GEMINI 3.5 FLASH DEPLOYED ON CLOUD</span>
                    <span>AUTOMATIC REFRESH: ON</span>
                  </div>

                </div>

              </div>
              
            </div>

            {/* Quick action tools helper info */}
            <div className="mt-8 text-center text-xs font-mono text-zinc-500">
              💡 <span className="text-zinc-400 font-semibold">Tip:</span> Change presets inside each tool configuration column to analyze varying tech opportunities.
            </div>

          </div>
        </section>

        {/* 5. ROADMAP TIMELINE SECTION */}
        <section ref={roadmapRef} className="py-24 px-4 md:px-8 relative overflow-hidden">
          <div className="max-w-4xl mx-auto">
            
            <div className="text-center mb-16">
              <span className="text-xs uppercase font-mono tracking-widest text-[#a855f7] bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">The Deployment Log</span>
              <h2 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white dark:text-white mt-4">
                Product Evolution Timeline
              </h2>
              <p className={`text-xs md:text-sm mt-2 ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                GrowthRadar represents a structured development path designed to eliminate startup guess-work.
              </p>
            </div>

            {/* Timeline element */}
            <div className="relative border-l border-zinc-800/80 ml-4 md:ml-32 space-y-12">
              
              {/* Phase 1 */}
              <div className="relative pl-8 group">
                <div className="absolute -left-3 top-1.5 w-6 h-6 rounded-full bg-[#050505] border border-zinc-800 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                </div>
                <div className="md:absolute md:right-[calc(100%+32px)] md:top-1.5 text-right hidden md:block">
                  <span className="text-[10px] font-mono text-zinc-500 tracking-wider">MARCH 2026</span>
                  <p className="text-xs font-mono font-bold text-emerald-400 uppercase">Phase 1 완료</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs md:hidden font-mono font-bold text-emerald-400">PHASE 1 COMPLETE</span>
                    <h3 className="font-display font-extrabold text-lg text-white dark:text-white">Core Waitlist Scrape Engine</h3>
                  </div>
                  <p className={`text-xs md:text-sm leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Deploy high-tempo user waitlist system to catalog interested hackers. Integrate standard template persistence to register real-time early registrants and assign diagnostic tickets.
                  </p>
                </div>
              </div>

              {/* Phase 2 */}
              <div className="relative pl-8 group animate-pulse">
                <div className="absolute -left-3 top-1.5 w-6 h-6 rounded-full bg-[#050505] border border-zinc-800 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
                </div>
                <div className="md:absolute md:right-[calc(100%+32px)] md:top-1.5 text-right hidden md:block">
                  <span className="text-[10px] font-mono text-zinc-500 tracking-wider">JUNE 2026</span>
                  <p className="text-xs font-mono font-bold text-blue-400 uppercase">Phase 2 Active</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs md:hidden font-mono font-bold text-blue-400">BETA NOW ACTIVE</span>
                    <h3 className="font-display font-extrabold text-lg text-white dark:text-white">Interactive Generation Playground</h3>
                  </div>
                  <p className={`text-xs md:text-sm leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Launch first-tier real-time SaaS validator, Gap Scout, and AI Cold Outreach generator sandbox using advanced Gemini 3.5 Flash server routes.
                  </p>
                </div>
              </div>

              {/* Phase 3 */}
              <div className="relative pl-8 group">
                <div className="absolute -left-3 top-1.5 w-6 h-6 rounded-full bg-[#050505] border border-zinc-800 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-650" />
                </div>
                <div className="md:absolute md:right-[calc(100%+32px)] md:top-1.5 text-right hidden md:block">
                  <span className="text-[10px] font-mono text-zinc-500 tracking-wider">AUGUST 2026</span>
                  <p className="text-xs font-mono font-bold text-zinc-500 uppercase">IN DEVELOPMENT</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs md:hidden font-mono font-bold text-zinc-500">IN DEV</span>
                    <h3 className="font-display font-extrabold text-lg text-white dark:text-white">Automated Discord & Slack Integrations</h3>
                  </div>
                  <p className={`text-xs md:text-sm leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Let the AI scout alert your startup slack channels instantly whenever a target prospect vents about competitor tool failures on social platforms.
                  </p>
                </div>
              </div>

              {/* Phase 4 */}
              <div className="relative pl-8 group">
                <div className="absolute -left-3 top-1.5 w-6 h-6 rounded-full bg-[#050505] border border-zinc-800 flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                </div>
                <div className="md:absolute md:right-[calc(100%+32px)] md:top-1.5 text-right hidden md:block">
                  <span className="text-[10px] font-mono text-zinc-500 tracking-wider">Q4 2026</span>
                  <p className="text-xs font-mono font-bold text-zinc-600 uppercase">FUTURE GOAL</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs md:hidden font-mono font-bold text-zinc-650 font-bold">NEXT UP</span>
                    <h3 className="font-display font-extrabold text-lg text-white dark:text-white">Dynamic Unified Copywriter Inbox</h3>
                  </div>
                  <p className={`text-xs md:text-sm leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    Manage, adjust, and deploy multiple targeted cold-email campaigns straight from the GrowthRadar cockpit area without navigating across varying SaaS subsystems.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* 5.5 FREQUENTLY ASKED QUESTIONS SECTION */}
        <section className="py-24 px-4 md:px-8 relative overflow-hidden border-t border-zinc-900/50 bg-[#050505]/40">
          <div className="absolute top-0 left-1/4 w-[50%] h-[1px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
          
          <div className="max-w-4xl mx-auto">
            
            {/* Header portion */}
            <div className="text-center mb-16">
              <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-blue-400 bg-blue-500/10 px-3.5 py-1.5 rounded-full border border-blue-500/20">
                Knowledge Core
              </span>
              <h2 className="text-3xl md:text-5xl font-black font-display tracking-tight text-white mt-4">
                Frequently Asked Questions
              </h2>
              <p className="text-xs md:text-sm mt-3 text-zinc-400 max-w-xl mx-auto leading-relaxed">
                Clear insights into our real-time community monitoring pipelines, lead validation accuracy, and custom outreach frameworks.
              </p>
            </div>

            {/* Accordion List container */}
            <div className="space-y-4">
              {[
                {
                  question: "How accurate is the community intent scanning?",
                  answer: "Extremely accurate. Our specialized cognitive parsing pipeline analyzes linguistic contexts, urgent pain points, and high-intent conversational triggers (e.g., 'is there an API for...', 'looking for lightweight alternatives to...') to filter out general noise. Every single buyer lead undergoes multi-vector quality scores scoring before appearing on your hub."
                },
                {
                  question: "Which digital communities and platforms are indexed?",
                  answer: "GrowthRadar scans active developer rooms, indie hubs, open-source repositories, and public networks such as Reddit, Hacker News, X (Twitter), GitHub issue trackers, and specialized forums where solo founders and developers discuss real software needs."
                },
                {
                  question: "How are the validation and startup viability scores calculated?",
                  answer: "We compute our target V-Index (Validation Index) using three proprietary pillars: real-time search volume queries traction, qualitative severity index (how critical the user problem is), and pricing indices calculated against horizontal SaaS solutions."
                },
                {
                  question: "Can I customize the automatically generated sales pitch designs?",
                  answer: "Absolutely. The generated email drafts act as high-converting, personalized foundations for your campaigns. You can edit them instantly, copy with one click, and fine-tune variables and features to fit your product's messaging guidelines."
                },
                {
                  question: "What is the background update frequency of the telemetry dashboards?",
                  answer: "Our active intent scanners process discussion boards and capture social buyer signals in real-time. Broad market indicators, validation score updates, and traffic traction benchmarks are recalculated every 24 hours to filter out short-term hype waves."
                }
              ].map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div 
                    key={index}
                    className={`group rounded-2xl border transition-all duration-300 overflow-hidden ${
                      isOpen 
                        ? 'border-blue-500/30 bg-zinc-950/60 shadow-[0_0_30px_rgba(37,99,235,0.05)]' 
                        : 'border-zinc-900 bg-zinc-950/20 hover:border-zinc-800 hover:bg-zinc-950/40'
                    }`}
                  >
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full text-left px-5 md:px-8 py-5 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                    >
                      <div className="flex items-center gap-3.5 md:gap-5">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-all duration-300 ${
                          isOpen 
                            ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' 
                            : 'bg-zinc-900 border-zinc-800 text-zinc-500 group-hover:text-zinc-300 group-hover:border-zinc-700'
                        }`}>
                          <HelpCircle size={15} />
                        </div>
                        <span className={`text-sm md:text-base font-bold font-sans tracking-tight transition-colors duration-300 ${
                          isOpen ? 'text-white' : 'text-zinc-300 group-hover:text-white'
                        }`}>
                          {item.question}
                        </span>
                      </div>
                      
                      <div className="shrink-0">
                        <motion.div
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ type: "spring", stiffness: 200, damping: 15 }}
                          className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300 ${
                            isOpen 
                              ? 'bg-blue-500/10 text-blue-400' 
                              : 'bg-zinc-900/60 text-zinc-500 group-hover:text-zinc-300'
                          }`}
                        >
                          <ChevronDown size={14} />
                        </motion.div>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.04, 0.62, 0.23, 0.98] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 md:px-8 pb-6 pl-[52px] md:pl-[84px] text-xs md:text-sm text-zinc-400 leading-relaxed font-sans pr-6">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

          </div>
        </section>

        {/* 6. WAITLIST CARD REGISTRATION */}
        <section ref={waitlistSectionRef} className="py-24 px-4 md:px-8 relative container mx-auto">
          <div className="max-w-3xl mx-auto">
            
            {/* Visual Glassmorphic Waitlist container card */}
            <div className={`relative rounded-3xl border overflow-hidden p-8 sm:p-12 text-center transition-all ${theme === 'dark' ? 'bg-zinc-950/70 border-zinc-800 shadow-2xl' : 'bg-white border-zinc-200 shadow-md'}`}>
              
              {/* Pulse light effect inside */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 focus:outline" />

              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />

              <div className="relative z-10">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-6">
                  <Radar size={22} className="animate-spin-slow" />
                </div>

                <span className="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-1">Claim Your Radar Access</span>
                <h2 className="text-3xl md:text-4xl font-extrabold font-display text-white dark:text-white leading-tight">
                  Get Early Access to GrowthRadar
                </h2>
                <p className={`text-sm max-w-lg mx-auto mt-2 leading-relaxed ${theme === 'dark' ? 'text-zinc-455' : 'text-zinc-600'}`}>
                  Secure your priority spot in the private beta release today. We roll out beta telemetry batches of 150 builders every week.
                </p>

                {/* Main Action Input form */}
                <div className="mt-8 max-w-md mx-auto">
                  <AnimatePresence mode="wait">
                    {!waitlistResult ? (
                      <motion.form 
                        key="wait-form"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleJoinWaitlist} 
                        className="space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="email"
                            required
                            value={waitlistEmail}
                            onChange={(e) => setWaitlistEmail(e.target.value)}
                            placeholder="Introduce your email (e.g. founder@saas.com)"
                            className="w-full sm:flex-1 bg-zinc-900 border border-zinc-800/80 rounded-xl px-4 py-3.5 text-sm text-zinc-150 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-zinc-500 text-center sm:text-left text-white"
                          />
                          <button
                            type="submit"
                            disabled={submittingWaitlist || waitlistSuccessShow}
                            className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold font-mono text-xs text-white flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all duration-300 ${
                              waitlistSuccessShow 
                                ? 'bg-emerald-600/30 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)] text-emerald-400' 
                                : 'liquid-glass bg-blue-600/10 hover:bg-blue-600/20 border border-transparent'
                            }`}
                          >
                            {submittingWaitlist ? (
                              <span className="animate-spin h-4 w-4 border-2 border-white/30 border-t-white rounded-full" />
                            ) : waitlistSuccessShow ? (
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-emerald-400 tracking-wider">RECRUIT JOINED!</span>
                                <svg
                                  className="h-4 w-4 text-emerald-400 stroke-emerald-400 stroke-[3.5] fill-none"
                                  viewBox="0 0 24 24"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <motion.path
                                    d="M20 6L9 17l-5-5"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 1 }}
                                    transition={{
                                      type: "spring",
                                      stiffness: 140,
                                      damping: 14,
                                      delay: 0.15
                                    }}
                                  />
                                </svg>
                              </div>
                            ) : (
                              <>
                                <span>JOIN RECRUITS</span>
                                <ArrowRight size={13} className="text-blue-400" />
                              </>
                            )}
                          </button>
                        </div>

                        {waitlistError && (
                          <div className="text-rose-400 text-xs font-mono text-center flex items-center justify-center gap-2 mt-2 bg-rose-500/5 px-4 py-2 rounded-lg border border-rose-500/10">
                            <AlertTriangle size={12} />
                            <span>{waitlistError}</span>
                          </div>
                        )}
                      </motion.form>
                    ) : (
                      <motion.div 
                        key="success-ticket"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-6 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 space-y-4 text-center select-none"
                      >
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
                          <CheckCircle2 size={24} />
                        </div>
                        
                        <div>
                          <p className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">RADAR DIAG_RESERV COMPLETED</p>
                          <h3 className="text-lg font-bold text-white font-sans mt-1">Waitlist Spot Reserv Granted!</h3>
                          <p className="text-xs text-zinc-400 mt-1">
                            A diagnostic developer ticket has been assigned to <span className="text-white font-semibold font-mono">{waitlistResult.email}</span>.
                          </p>

                          {waitlistResult.mailTelemetry && (
                            <div className="mt-3 text-left max-w-sm mx-auto p-3 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-1.5">
                              <div className="flex items-center gap-2 text-blue-400 font-mono text-[10px] uppercase font-bold tracking-wider">
                                <span className="flex h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                                <span>Real-Time Dispatch Active</span>
                              </div>
                              <p className="text-[11px] text-zinc-400 leading-normal">
                                Waitlist alert successfully sent to <span className="text-blue-300 font-mono">lumastore47@gmail.com</span>.
                              </p>
                              {waitlistResult.mailTelemetry.previewUrl && (
                                <div className="pt-1 text-center font-mono">
                                  <a 
                                    href={waitlistResult.mailTelemetry.previewUrl} 
                                    target="_blank" 
                                    referrerPolicy="no-referrer"
                                    rel="noreferrer noopener"
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-[10px] border border-blue-500/20 transition-all font-semibold"
                                  >
                                    View Sandbox Telemetry Email ↗
                                  </a>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* High-Fidelity Futuristic Ticket Card */}
                        <div className="relative border border-zinc-800 bg-zinc-950 p-4 rounded-xl max-w-sm mx-auto overflow-hidden text-left font-mono">
                          {/* Ticket glow side tabs */}
                          <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#050505] border border-zinc-800" />
                          <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#050505] border border-zinc-800" />
                          
                          <div className="flex justify-between text-[10px] text-zinc-500">
                            <span>GROWTHRADAR v2.6</span>
                            <span className="text-blue-400">BETA_PASS</span>
                          </div>

                          <div className="border-t border-dashed border-zinc-855 my-3" />

                          <div className="grid grid-cols-2 gap-y-3 text-xs">
                            <div>
                              <span className="text-[9px] text-zinc-500 block">TICKET ASSIGNED:</span>
                              <span className="text-zinc-200 font-bold">{waitlistResult.ticketNumber}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">GLOBAL RANK:</span>
                              <span className="text-zinc-200 font-bold">#{waitlistResult.rank.toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">EST. WEEK ALLOC:</span>
                              <span className="text-blue-400 font-bold">BATCH {Math.ceil(waitlistResult.position / 150)}</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 block">RADAR COGNITION:</span>
                              <span className="text-emerald-400 font-bold">ACTIVE</span>
                            </div>
                          </div>
                        </div>

                        <button 
                          onClick={() => { setWaitlistResult(null); setWaitlistEmail(''); }}
                          className="text-[10px] font-mono text-zinc-500 hover:text-zinc-300 transition-colors underline pt-2"
                        >
                          Register another email domain
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </div>

            </div>

          </div>
        </section>
          </>
        )}

      </main>

      {/* 7. REUSABLE FOOTER */}
      <footer className={`border-t py-12 px-4 transition-all duration-300 ${theme === 'dark' ? 'border-zinc-900 bg-black' : 'border-zinc-200 bg-zinc-50 text-zinc-700'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center">
              <Radar size={16} className="text-white" />
            </div>
            <div>
              <span className="font-display font-black text-sm tracking-tight text-white dark:text-white">
                GROWTH<span className="text-blue-500">RADAR</span>
              </span>
              <p className="text-[9px] text-zinc-500 font-mono -mt-0.5">SaaS COGNITION SYSTEM</p>
            </div>
          </div>

          <p className="text-xs text-zinc-500 text-center font-mono py-1">
            Built with extreme dedication for indie hackers, builders, and founders. Zero-Investment Intelligence.
          </p>

          <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-500">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              SYSTEM 100% ONLINE
            </span>
            <span>© 2026 GROWTHRADAR</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
