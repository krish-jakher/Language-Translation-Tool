import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  fetchTranslationHistory, 
  toggleFavoriteRecord, 
  deleteTranslationRecord
} from '../services/history';
import type { TranslationRecord } from '../services/history';
import { exportHistoryToPDF } from '../utils/pdfExport';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  History, 
  Star, 
  Download, 
  Lock, 
  ShieldCheck, 
  RefreshCcw
} from 'lucide-react';
import Button from '../components/UI/Button';
import GlassCard from '../components/UI/GlassCard';
import ProfileSection from '../components/Dashboard/ProfileSection';
import AnalyticsChart from '../components/Dashboard/AnalyticsChart';
import HistoryTable from '../components/Dashboard/HistoryTable';
import FavoritesGrid from '../components/Dashboard/FavoritesGrid';

export const Dashboard: React.FC = () => {
  const { user, signInWithGoogle, loading: authLoading } = useAuth();
  const { theme } = useTheme();

  // Tab State
  const [activeTab, setActiveTab] = useState<'analytics' | 'history' | 'favorites'>('analytics');
  
  // Data State
  const [records, setRecords] = useState<TranslationRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Fetch translation history for user
  const loadData = async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const history = await fetchTranslationHistory(user.uid);
      setRecords(history);
    } catch (e) {
      console.error('Error loading history:', e);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Toggle favorite record state
  const handleToggleFavorite = async (recordId: string, isFav: boolean) => {
    try {
      await toggleFavoriteRecord(recordId, isFav);
      
      // Update local state instantly
      setRecords((prev) =>
        prev.map((rec) => (rec.id === recordId ? { ...rec, isFavorite: isFav } : rec))
      );
    } catch (e) {
      console.error(e);
    }
  };

  // Delete record from history
  const handleDeleteRecord = async (recordId: string) => {
    try {
      await deleteTranslationRecord(recordId);
      
      // Update local state instantly
      setRecords((prev) => prev.filter((rec) => rec.id !== recordId));
    } catch (e) {
      console.error(e);
    }
  };

  // Export logs to PDF
  const handleExportPDF = async () => {
    if (records.length === 0 || !user) return;
    setExporting(true);
    try {
      exportHistoryToPDF(records, user.displayName || user.email || 'Member');
    } catch (e) {
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  // --- 1. Authenticated User / Loading Guard ---
  if (authLoading) {
    return (
      <div className="w-full min-h-[50vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg className="animate-spin h-10 w-10 text-brand-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-semibold text-slate-400">Syncing with translation servers...</span>
        </div>
      </div>
    );
  }

  // --- 2. Unauthenticated Page View Guard ---
  if (!user) {
    return (
      <div className="w-full max-w-xl mx-auto px-6 py-12 md:py-20 select-none">
        <GlassCard className="p-8 text-center flex flex-col items-center gap-6 shadow-2xl">
          <div className="p-4 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-400 animate-pulse-slow">
            <Lock className="h-8 w-8" />
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Dashboard Access Protected
          </h2>

          <p className={`text-sm leading-relaxed max-w-md ${
            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
          }`}>
            Sign in using your Google account to initialize your personal cloud database. Sync histories across devices, star favorites, and access translation metrics.
          </p>

          <Button size="lg" onClick={signInWithGoogle} className="w-full sm:w-auto">
            <ShieldCheck className="mr-2 h-5 w-5" />
            Sign In with Google
          </Button>
        </GlassCard>
      </div>
    );
  }

  const favoritesCount = records.filter((r) => r.isFavorite).length;

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-12 py-8 flex flex-col gap-8 relative overflow-hidden">
      
      {/* iOS Ambient Liquid Glass Orbs */}
      <div className="absolute top-0 left-[-10%] h-[300px] w-[300px] rounded-full bg-brand-500/10 dark:bg-brand-500/15 blur-[80px] -z-10 animate-fluid-1" />
      <div className="absolute bottom-[20%] right-[-10%] h-[300px] w-[300px] rounded-full bg-fuchsia-500/10 dark:bg-fuchsia-500/15 blur-[80px] -z-10 animate-fluid-2" />

      {/* 1. Profile Widgets Row */}
      <section className="w-full">
        <ProfileSection 
          totalTranslations={records.length} 
          totalFavorites={favoritesCount} 
        />
      </section>

      {/* 2. Interactive Navigation Tabs Panel */}
      <section className="w-full">
        <GlassCard className="p-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Tabs Toggles */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-500/5 border border-white/5 w-full md:w-auto select-none">
            {/* Tab 1: Analytics */}
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Usage Analytics</span>
            </button>

            {/* Tab 2: History */}
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <History className="h-4 w-4" />
              <span>Translation History</span>
            </button>

            {/* Tab 3: Favorites */}
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'favorites'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              <Star className="h-4 w-4" />
              <span>Saved Favorites</span>
            </button>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={loadData}
              disabled={dataLoading}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-500/10 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
              title="Refresh logs"
            >
              <RefreshCcw className={`h-4.5 w-4.5 ${dataLoading ? 'animate-spin' : ''}`} />
            </button>

            <Button
              variant="secondary"
              size="md"
              onClick={handleExportPDF}
              disabled={records.length === 0 || exporting}
              className="w-full md:w-auto text-xs font-bold gap-2 py-2.5"
            >
              <Download className="h-4 w-4" />
              {exporting ? 'Generating PDF...' : 'Export to PDF'}
            </Button>
          </div>
        </GlassCard>
      </section>

      {/* 3. Sub-views Layout mounting with Framer Motion animations */}
      <main className="w-full min-h-[300px]">
        <AnimatePresence mode="wait">
          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <AnalyticsChart records={records} loading={dataLoading} />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <HistoryTable
                records={records}
                onToggleFavorite={handleToggleFavorite}
                onDeleteRecord={handleDeleteRecord}
                loading={dataLoading}
              />
            </motion.div>
          )}

          {activeTab === 'favorites' && (
            <motion.div
              key="favorites"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <FavoritesGrid
                records={records}
                onToggleFavorite={handleToggleFavorite}
                loading={dataLoading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

    </div>
  );
};
export default Dashboard;
