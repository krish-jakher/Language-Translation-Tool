import React from 'react';
import { BarChart3, TrendingUp, Sparkles, Languages, Type, ClipboardList } from 'lucide-react';
import type { TranslationRecord } from '../../services/history';
import { getLanguageName } from '../../services/translation';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../UI/GlassCard';

interface AnalyticsChartProps {
  records: TranslationRecord[];
  loading: boolean;
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ records, loading }) => {
  const { theme } = useTheme();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6">
        <div className="h-64 rounded-2xl bg-slate-400/5 dark:bg-white/5 animate-pulse" />
        <div className="h-64 rounded-2xl bg-slate-400/5 dark:bg-white/5 animate-pulse" />
      </div>
    );
  }

  // --- Calculate Analytics ---
  const totalCount = records.length;
  
  // Total and Average Characters
  const totalCharacters = records.reduce((acc, curr) => acc + (curr.inputText?.length || 0), 0);
  const averageLength = totalCount > 0 ? Math.round(totalCharacters / totalCount) : 0;

  // Language Distributions
  const langCounts: Record<string, number> = {};
  records.forEach((rec) => {
    const l = rec.targetLang;
    langCounts[l] = (langCounts[l] || 0) + 1;
  });

  const languageDistribution = Object.entries(langCounts)
    .map(([lang, count]) => ({
      code: lang,
      name: getLanguageName(lang),
      count,
      percentage: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5); // Take top 5

  const topLanguage = languageDistribution[0]?.name || 'N/A';

  // Character size distribution categories
  // Short < 50 chars, Medium 50-250, Long > 250
  let shortCount = 0;
  let mediumCount = 0;
  let longCount = 0;

  records.forEach((rec) => {
    const len = rec.inputText?.length || 0;
    if (len < 50) shortCount++;
    else if (len <= 250) mediumCount++;
    else longCount++;
  });

  const sizeCategories = [
    { name: 'Short (< 50 chars)', count: shortCount, percentage: totalCount > 0 ? Math.round((shortCount / totalCount) * 100) : 0, color: 'bg-emerald-500 shadow-emerald-500/20' },
    { name: 'Medium (50 - 250 chars)', count: mediumCount, percentage: totalCount > 0 ? Math.round((mediumCount / totalCount) * 100) : 0, color: 'bg-brand-500 shadow-brand-500/20' },
    { name: 'Long (> 250 chars)', count: longCount, percentage: totalCount > 0 ? Math.round((longCount / totalCount) * 100) : 0, color: 'bg-fuchsia-500 shadow-fuchsia-500/20' },
  ];

  if (totalCount === 0) {
    return (
      <GlassCard className="p-12 flex flex-col items-center justify-center text-center">
        <BarChart3 className="h-10 w-10 text-slate-500 mb-3 animate-pulse-slow" />
        <p className="text-sm font-semibold text-slate-400">No translation records found for analytics.</p>
        <p className="text-xs text-slate-500 mt-1">Submit translations to visualize your dashboard usage patterns!</p>
      </GlassCard>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Visual Analytics Metrics Dashboard Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {/* Metric 1 */}
        <GlassCard className="p-5 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Character Volume</span>
            <span className="text-2xl font-bold tracking-tight">{totalCharacters.toLocaleString()}</span>
          </div>
          <div className="p-3 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
            <Type className="h-5 w-5" />
          </div>
        </GlassCard>

        {/* Metric 2 */}
        <GlassCard className="p-5 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Average Size</span>
            <span className="text-2xl font-bold tracking-tight">{averageLength} <span className="text-xs font-semibold text-slate-400">chars</span></span>
          </div>
          <div className="p-3 rounded-xl bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
            <ClipboardList className="h-5 w-5" />
          </div>
        </GlassCard>

        {/* Metric 3 */}
        <GlassCard className="p-5 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Top Target Language</span>
            <span className="text-lg font-bold tracking-tight truncate max-w-[150px]">{topLanguage}</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Languages className="h-5 w-5" />
          </div>
        </GlassCard>

        {/* Metric 4 */}
        <GlassCard className="p-5 flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">SaaS Engagement</span>
            <span className="text-2xl font-bold tracking-tight">Active</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <TrendingUp className="h-5 w-5" />
          </div>
        </GlassCard>
      </div>

      {/* Graphical Layout Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Target Languages Bar Chart */}
        <GlassCard className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Languages className="h-5 w-5 text-brand-400" />
            <h3 className="text-lg font-bold tracking-tight">Top Target Languages</h3>
          </div>
          
          <div className="flex flex-col gap-4 py-2">
            {languageDistribution.map((lang) => (
              <div key={lang.code} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm font-semibold select-none">
                  <span className={theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}>{lang.name}</span>
                  <span className="text-slate-400">{lang.count} translations ({lang.percentage}%)</span>
                </div>
                {/* Custom Gradient Slider */}
                <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-white/5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-600 to-fuchsia-600 rounded-full shadow-lg"
                    style={{ width: `${lang.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Character Size Distribution Chart */}
        <GlassCard className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Sparkles className="h-5 w-5 text-fuchsia-400 animate-pulse-slow" />
            <h3 className="text-lg font-bold tracking-tight">Translation Size Distribution</h3>
          </div>

          <div className="flex flex-col gap-4 py-2">
            {sizeCategories.map((cat, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm font-semibold select-none">
                  <span className={theme === 'dark' ? 'text-slate-200' : 'text-slate-700'}>{cat.name}</span>
                  <span className="text-slate-400">{cat.count} texts ({cat.percentage}%)</span>
                </div>
                {/* Color-based Slider */}
                <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-white/5 overflow-hidden">
                  <div
                    className={`h-full rounded-full shadow-lg ${cat.color}`}
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

      </div>
    </div>
  );
};
export default AnalyticsChart;
