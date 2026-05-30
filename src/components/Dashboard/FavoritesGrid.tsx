import React, { useState } from 'react';
import { 
  Star, 
  Volume2, 
  Copy, 
  Check, 
  ArrowRight,
  Bookmark
} from 'lucide-react';
import type { TranslationRecord } from '../../services/history';
import { getLanguageName } from '../../services/translation';
import { useSpeech } from '../../hooks/useSpeech';
import { useTheme } from '../../context/ThemeContext';
import GlassCard from '../UI/GlassCard';

interface FavoritesGridProps {
  records: TranslationRecord[];
  onToggleFavorite: (id: string, isFav: boolean) => void;
  loading: boolean;
}

export const FavoritesGrid: React.FC<FavoritesGridProps> = ({
  records,
  onToggleFavorite,
  loading,
}) => {
  const { theme } = useTheme();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const speech = useSpeech();

  // Filter only records that are marked as favorite
  const favoriteRecords = records.filter((rec) => rec.isFavorite);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeech = (text: string, lang: string) => {
    let cleanLang = lang;
    if (lang.startsWith('auto (')) {
      const match = lang.match(/auto \((.+)\)/);
      if (match) cleanLang = match[1];
    }
    speech.speak(text, cleanLang);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 py-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-slate-400/5 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : favoriteRecords.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {favoriteRecords.map((rec) => (
            <GlassCard key={rec.id} className="p-5 flex flex-col justify-between gap-4 hoverGlow h-full min-h-[200px]">
              
              {/* Card Contents */}
              <div className="flex flex-col gap-3">
                {/* Languages Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-brand-400 select-none">
                    <span>{getLanguageName(rec.sourceLang)}</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="text-fuchsia-400">{getLanguageName(rec.targetLang)}</span>
                  </div>

                  {/* Remove Favorite Button */}
                  <button
                    onClick={() => onToggleFavorite(rec.id, false)}
                    type="button"
                    className="p-1 rounded-lg text-amber-500 hover:bg-slate-500/10 cursor-pointer"
                    title="Remove from favorites"
                  >
                    <Star className="h-4.5 w-4.5 fill-current" />
                  </button>
                </div>

                {/* Texts Block */}
                <div className="flex flex-col gap-2">
                  <p className={`text-sm line-clamp-3 font-medium ${
                    theme === 'dark' ? 'text-slate-300' : 'text-slate-600'
                  }`}>
                    "{rec.inputText}"
                  </p>
                  
                  <div className="h-[1px] bg-slate-200 dark:bg-white/5 w-full my-1" />
                  
                  <p className="text-sm font-bold text-brand-500 dark:text-brand-400 line-clamp-3 leading-relaxed">
                    {rec.translatedText}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center gap-2 border-t border-slate-200 dark:border-white/5 pt-3 justify-end text-slate-400">
                <button
                  onClick={() => handleSpeech(rec.translatedText, rec.targetLang)}
                  type="button"
                  className="p-1.5 rounded-lg hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-colors"
                  title="Speak translation"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleCopy(rec.translatedText, rec.id)}
                  type="button"
                  className="p-1.5 rounded-lg hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-colors"
                  title="Copy translation"
                >
                  {copiedId === rec.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard className="p-12 flex flex-col items-center justify-center text-center">
          <Bookmark className="h-10 w-10 text-slate-500 mb-3 animate-pulse-slow" />
          <p className="text-sm font-semibold text-slate-400">No favorite translations saved yet.</p>
          <p className="text-xs text-slate-500 mt-1">Star your translations inside the workspace to save them here for quick lookup!</p>
        </GlassCard>
      )}
    </div>
  );
};
export default FavoritesGrid;
