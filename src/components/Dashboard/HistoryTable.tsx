import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Star, 
  Volume2, 
  Copy, 
  Check, 
  ArrowRight,
  Globe
} from 'lucide-react';
import type { TranslationRecord } from '../../services/history';
import { getLanguageName } from '../../services/translation';
import { useSpeech } from '../../hooks/useSpeech';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../UI/GlassCard';

interface HistoryTableProps {
  records: TranslationRecord[];
  onToggleFavorite: (id: string, isFav: boolean) => void;
  onDeleteRecord: (id: string) => void;
  loading: boolean;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
  records,
  onToggleFavorite,
  onDeleteRecord,
  loading,
}) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const speech = useSpeech();

  // Filter local records based on query
  const filteredRecords = records.filter(
    (rec) =>
      rec.inputText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.translatedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLanguageName(rec.sourceLang).toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLanguageName(rec.targetLang).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeech = (text: string, lang: string) => {
    // If language starts with 'auto (code)', parse code out
    let cleanLang = lang;
    if (lang.startsWith('auto (')) {
      const match = lang.match(/auto \((.+)\)/);
      if (match) cleanLang = match[1];
    }
    speech.speak(text, cleanLang);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-between">
        <div className={`flex items-center px-4 py-2.5 rounded-xl border w-full sm:max-w-md ${
          theme === 'dark'
            ? 'bg-white/5 border-white/10 text-white focus-within:border-brand-500/50'
            : 'bg-white border-slate-200 text-slate-800 focus-within:border-brand-500/50 shadow-sm'
        }`}>
          <Search className="h-4.5 w-4.5 text-slate-400 mr-2 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search translation logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm focus:outline-none border-0"
          />
        </div>
        
        <span className="text-xs font-semibold text-slate-400 select-none">
          Showing {filteredRecords.length} of {records.length} records
        </span>
      </div>

      {/* History Cards Grid */}
      {loading ? (
        <div className="flex flex-col gap-3 py-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-slate-400/5 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredRecords.length > 0 ? (
        <div className="flex flex-col gap-3.5">
          {filteredRecords.map((rec) => (
            <GlassCard key={rec.id} className="p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 hoverGlow">
              
              {/* Languages & Text Section */}
              <div className="flex-1 flex flex-col gap-2 min-w-0">
                {/* Languages Header */}
                <div className="flex items-center gap-2.5 text-xs font-bold text-brand-400 select-none">
                  <span className="px-2 py-0.5 rounded-md bg-brand-500/10 border border-brand-500/20">
                    {getLanguageName(rec.sourceLang)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                  <span className="px-2 py-0.5 rounded-md bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400">
                    {getLanguageName(rec.targetLang)}
                  </span>
                  
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                  
                  <span className="text-slate-400 font-medium">
                    {new Date(rec.timestamp).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {/* Input Text / Result Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                  <div className="min-w-0">
                    <p className={`text-sm truncate font-medium ${
                      theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      {rec.inputText}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm truncate font-bold text-brand-500 dark:text-brand-400">
                      {rec.translatedText}
                    </p>
                  </div>
                </div>
              </div>

              {/* Side Quick Actions */}
              <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-white/5 justify-end">
                <button
                  onClick={() => handleSpeech(rec.translatedText, rec.targetLang)}
                  type="button"
                  className={`p-2.5 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-all text-slate-400 ${
                    speech.isSpeaking ? 'text-brand-400 bg-brand-500/5' : ''
                  }`}
                  title="Speak translation"
                >
                  <Volume2 className="h-4.5 w-4.5" />
                </button>
                <button
                  onClick={() => handleCopy(rec.translatedText, rec.id)}
                  type="button"
                  className="p-2.5 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-all text-slate-400"
                  title="Copy translation"
                >
                  {copiedId === rec.id ? <Check className="h-4.5 w-4.5 text-emerald-400" /> : <Copy className="h-4.5 w-4.5" />}
                </button>
                <button
                  onClick={() => onToggleFavorite(rec.id, !rec.isFavorite)}
                  type="button"
                  className={`p-2.5 rounded-xl border transition-all ${
                    rec.isFavorite 
                      ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' 
                      : 'border-transparent text-slate-400 hover:bg-slate-500/10 hover:text-amber-500'
                  }`}
                  title="Save to favorites"
                >
                  <Star className={`h-4.5 w-4.5 ${rec.isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => onDeleteRecord(rec.id)}
                  type="button"
                  className="p-2.5 rounded-xl border border-transparent text-slate-400 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 transition-all cursor-pointer"
                  title="Delete record"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>

            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="p-12 flex flex-col items-center justify-center text-center">
          <Globe className="h-10 w-10 text-slate-500 mb-3 animate-pulse-slow" />
          <p className="text-sm font-semibold text-slate-400">No matching history logs found.</p>
          <p className="text-xs text-slate-500 mt-1">Start translating texts inside the workspace to build your history log!</p>
        </GlassCard>
      )}
    </div>
  );
};
export default HistoryTable;
