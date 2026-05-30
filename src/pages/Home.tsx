import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TranslateBox } from '../components/TranslateBox';
import { Sparkles, ArrowRight, ShieldCheck, Zap, BarChart2 } from 'lucide-react';
import Button from '../components/UI/Button';

export const Home: React.FC = () => {
  const { user, signInWithGoogle } = useAuth();
  const { theme } = useTheme();

  return (
    <div className="w-full flex flex-col items-center gap-10 pb-20 relative overflow-hidden min-h-screen">
      
      {/* iOS Ambient Liquid Glass Orbs (Active in both themes with rich iOS colors) */}
      <div className="absolute top-[-5%] left-[-10%] h-[350px] md:h-[650px] w-[350px] md:w-[650px] rounded-full bg-brand-400/20 dark:bg-brand-500/15 blur-[80px] md:blur-[130px] -z-10 animate-fluid-1" />
      <div className="absolute bottom-[25%] right-[-10%] h-[350px] md:h-[650px] w-[350px] md:w-[650px] rounded-full bg-fuchsia-400/20 dark:bg-fuchsia-500/15 blur-[80px] md:blur-[130px] -z-10 animate-fluid-2" />
      <div className="absolute bottom-[5%] left-[5%] h-[300px] md:h-[500px] w-[300px] md:w-[500px] rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-[80px] md:blur-[120px] -z-10 animate-fluid-1" />

      {/* Hero Content Section - Shown as attractive onboarding if user is NOT signed in */}
      {!user ? (
        <section className="text-center max-w-4xl mx-auto px-6 pt-12 md:pt-16 flex flex-col items-center gap-6 relative select-none z-20">
          
          {/* Sparkles pill banner */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-brand-500/10 dark:bg-brand-500/10 border border-brand-500/25 dark:border-brand-500/30 text-brand-600 dark:text-brand-400 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Multi-Engine Translation Hub</span>
          </div>

          {/* Core App Heading with Explicit High Contrast */}
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight select-text text-slate-900 dark:text-white">
            Translate Without{' '}
            <span className="bg-gradient-to-r from-brand-600 via-fuchsia-600 to-amber-500 dark:from-brand-400 dark:via-fuchsia-500 dark:to-amber-400 bg-clip-text text-transparent font-black">
              Boundaries
            </span>
          </h1>

          <p className={`text-base md:text-lg leading-relaxed max-w-2xl select-text ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600 font-medium'
          }`}>
            Supercharge your communication using our real-time multi-engine workspace. Backed by auto-language detection, high-fidelity narration, local favorites cataloging, and searchable history.
          </p>

          <div className="flex items-center gap-3.5 flex-wrap justify-center mt-2">
            <Button size="lg" onClick={signInWithGoogle}>
              Get Started Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {/* Mini Core Value Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full mt-12 border-t border-slate-200/50 dark:border-white/5 pt-8">
            <div className="flex flex-col items-center gap-2 text-center p-2">
              <div className="p-2.5 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400">
                <Zap className="h-4.5 w-4.5" />
              </div>
              <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Instant Translations</span>
              <p className="text-xs text-slate-500 font-medium">Auto-detected inputs executed immediately under a 500ms debounce</p>
            </div>
            
            <div className="flex flex-col items-center gap-2 text-center p-2">
              <div className="p-2.5 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-600 dark:text-fuchsia-400">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Cloud Sync & Security</span>
              <p className="text-xs text-slate-500 font-medium">Save translations, flag favorites, and log database history seamlessly</p>
            </div>

            <div className="flex flex-col items-center gap-2 text-center p-2">
              <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                <BarChart2 className="h-4.5 w-4.5" />
              </div>
              <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Analytics & Exporters</span>
              <p className="text-xs text-slate-500 font-medium">Visualize character distribution stats and export history tables directly to PDF</p>
            </div>
          </div>
        </section>
      ) : (
        /* Short personalized greeting for returning members */
        <section className="text-center w-full px-6 pt-10 select-none z-20">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-brand-600 to-fuchsia-600 dark:from-brand-400 dark:to-fuchsia-500 bg-clip-text text-transparent font-black">
              {user.displayName?.split(' ')[0] || 'Member'}
            </span>
          </h1>
          <p className={`text-xs md:text-sm mt-1.5 ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600 font-semibold'
          }`}>
            Your translation cloud workspace is fully primed. Type below to begin.
          </p>
        </section>
      )}

      {/* Main Translate Box Container */}
      <section className="w-full px-6 md:px-12 relative z-20">
        <TranslateBox />
      </section>

    </div>
  );
};
export default Home;
