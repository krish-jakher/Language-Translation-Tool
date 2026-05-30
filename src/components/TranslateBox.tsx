import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  ArrowLeftRight, 
  Star, 
  X, 
  Sparkles, 
  Globe, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { translateText, LANGUAGES, getLanguageName } from '../services/translation';
import { useSpeech } from '../hooks/useSpeech';
import { useDebounce } from '../hooks/useDebounce';
import { saveTranslationRecord } from '../services/history';
import GlassCard from './UI/GlassCard';
import Select from './UI/Select';


export const TranslateBox: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();

  // Core translation state
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [detectedLang, setDetectedLang] = useState('');
  const [engine, setEngine] = useState<'google' | 'libre' | 'microsoft'>('google');
  
  // UX UI States
  const [loading, setLoading] = useState(false);
  const [isCopiedSource, setIsCopiedSource] = useState(false);
  const [isCopiedTarget, setIsCopiedTarget] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  
  // Custom Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'warning' | 'info'>('success');

  // Debounced input for live translations
  const debouncedInputText = useDebounce(inputText, 500);

  // Speech synthesizers
  const sourceSpeech = useSpeech();
  const targetSpeech = useSpeech();

  // Show customized floating toast alert
  const showToast = (msg: string, type: 'success' | 'warning' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Run the translation engine
  const handleTranslate = async (textToTranslate: string) => {
    if (!textToTranslate.trim()) {
      setTranslatedText('');
      setDetectedLang('');
      setIsFavorite(false);
      setActiveRecordId(null);
      return;
    }

    setLoading(true);
    try {
      const response = await translateText(textToTranslate, sourceLang, targetLang, engine);
      setTranslatedText(response.translatedText);
      setDetectedLang(response.detectedSourceLanguage);
      setIsFavorite(false);
      setActiveRecordId(null);
    } catch (error) {
      console.error(error);
      showToast('Translation error. Checked network fallback.', 'warning');
    } finally {
      setLoading(false);
    }
  };

  // Trigger translation when debounced input or languages change
  useEffect(() => {
    handleTranslate(debouncedInputText);
  }, [debouncedInputText, sourceLang, targetLang, engine]);

  // Handle language swapping
  const handleSwap = () => {
    // If source language is 'auto', we swap to the detected language code or fallback
    const newSource = targetLang;
    const newTarget = sourceLang === 'auto' ? (detectedLang || 'en') : sourceLang;
    
    setSourceLang(newSource);
    setTargetLang(newTarget);

    // Swap texts as well
    if (translatedText) {
      setInputText(translatedText);
      setTranslatedText(inputText);
    }
  };

  // Trigger clipboard copying
  const handleCopy = (text: string, isSource: boolean) => {
    if (!text.trim()) return;
    navigator.clipboard.writeText(text);
    if (isSource) {
      setIsCopiedSource(true);
      setTimeout(() => setIsCopiedSource(false), 2000);
    } else {
      setIsCopiedTarget(true);
      setTimeout(() => setIsCopiedTarget(false), 2000);
    }
    showToast('Copied to clipboard!', 'success');
  };

  // Handle SpeechSynthesis audio
  const handleSpeech = (text: string, lang: string, isSource: boolean) => {
    if (!text.trim()) return;
    if (isSource) {
      sourceSpeech.speak(text, lang === 'auto' ? detectedLang : lang);
    } else {
      targetSpeech.speak(text, lang);
    }
  };

  // Toggle Favorite state
  const handleSaveFavorite = async () => {
    if (!inputText.trim() || !translatedText.trim()) return;

    // User must be signed in (either real firebase or local demo) to save history/favorites
    if (!user) {
      showToast('Please sign in to save translations!', 'warning');
      return;
    }

    try {
      if (isFavorite && activeRecordId) {
        // Toggle off is done on history grid normally, but we handle it cleanly here
        setIsFavorite(false);
        showToast('Removed from favorites!', 'info');
      } else {
        // Save entry into database
        const saved = await saveTranslationRecord(
          user.uid,
          sourceLang === 'auto' ? `auto (${detectedLang})` : sourceLang,
          targetLang,
          inputText,
          translatedText,
          true
        );
        setIsFavorite(true);
        setActiveRecordId(saved.id);
        showToast('Saved to Favorites!', 'success');
      }
    } catch (e) {
      console.error(e);
      showToast('Error saving favorite', 'warning');
    }
  };

  // Auto-save standard translation into history (not marked as favorite initially)
  // We automatically save once a translation remains unchanged for a few seconds to avoid cluttering
  useEffect(() => {
    let timer: any;
    if (debouncedInputText.trim() && translatedText.trim() && user && !activeRecordId) {
      timer = setTimeout(async () => {
        try {
          const saved = await saveTranslationRecord(
            user.uid,
            sourceLang === 'auto' ? `auto (${detectedLang})` : sourceLang,
            targetLang,
            debouncedInputText,
            translatedText,
            false
          );
          setActiveRecordId(saved.id);
        } catch (e) {
          console.warn('Silent history save failed:', e);
        }
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [debouncedInputText, translatedText, user]);

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 relative">
      
      {/* Floating Dynamic Custom Toast Notifications */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 border text-sm font-semibold select-none backdrop-blur-md ${
              toastType === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                : toastType === 'warning'
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                : 'bg-brand-500/10 border-brand-500/20 text-brand-400'
            }`}
          >
            {toastType === 'warning' ? <AlertCircle className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch relative">
        
        {/* Source Language Card */}
        <GlassCard className="flex flex-col min-h-[350px]">
          <div className="p-4 border-b border-white/5 dark:border-white/5 border-slate-100 flex items-center justify-between gap-4">
            <div className="flex-1 max-w-[200px]">
              <Select
                options={LANGUAGES}
                value={sourceLang}
                onChange={setSourceLang}
                showAutoDetect={true}
              />
            </div>
            
            {/* Auto Detect Tag */}
            {sourceLang === 'auto' && detectedLang && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-brand-500/10 text-brand-400 border border-brand-500/20 select-none">
                Detected: {getLanguageName(detectedLang)}
              </span>
            )}
          </div>

          {/* Source Input Box */}
          <div className="p-5 flex-1 flex flex-col gap-2 relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value.slice(0, 2000))}
              placeholder="Enter text to translate..."
              className={`w-full flex-1 bg-transparent resize-none focus:outline-none border-0 text-lg font-medium ${
                theme === 'dark' ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-500'
              }`}
            />
            {inputText && (
              <button
                type="button"
                onClick={() => {
                  setInputText('');
                  setTranslatedText('');
                }}
                className="absolute right-4 top-4 p-1 rounded-lg hover:bg-slate-500/10 text-slate-400 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Action Row */}
          <div className="p-4 border-t border-white/5 dark:border-white/5 border-slate-100 flex items-center justify-between text-slate-400 bg-slate-500/5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSpeech(inputText, sourceLang, true)}
                type="button"
                disabled={!inputText.trim()}
                className={`p-2 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-all ${
                  sourceSpeech.isSpeaking ? 'text-brand-400 bg-brand-500/5' : ''
                }`}
                title="Speak text"
              >
                {sourceSpeech.isSpeaking ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
              </button>
              <button
                onClick={() => handleCopy(inputText, true)}
                type="button"
                disabled={!inputText.trim()}
                className="p-2 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-all"
                title="Copy text"
              >
                {isCopiedSource ? <Check className="h-4.5 w-4.5 text-emerald-400" /> : <Copy className="h-4.5 w-4.5" />}
              </button>
            </div>
            
            <span className={`text-xs font-semibold select-none ${
              inputText.length >= 1900 ? 'text-red-400' : 'text-slate-400'
            }`}>
              {inputText.length} / 2000
            </span>
          </div>
        </GlassCard>

        {/* Floating Swap Button in Middle */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden md:block select-none">
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleSwap}
            type="button"
            className="p-3.5 rounded-full bg-gradient-to-tr from-brand-600 to-fuchsia-600 text-white shadow-xl shadow-brand-500/20 border border-white/10 hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer"
          >
            <ArrowLeftRight className="h-5 w-5" />
          </motion.button>
        </div>

        {/* Target Language Card */}
        <GlassCard className="flex flex-col min-h-[350px]">
          <div className="p-4 border-b border-white/5 dark:border-white/5 border-slate-100 flex items-center justify-between gap-4">
            <div className="flex-1 max-w-[200px]">
              <Select
                options={LANGUAGES}
                value={targetLang}
                onChange={setTargetLang}
                showAutoDetect={false}
              />
            </div>

            {/* Mobile Swap Trigger */}
            <button
              onClick={handleSwap}
              type="button"
              className="p-2 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-500/10 md:hidden flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          {/* Target Output Box */}
          <div className="p-5 flex-1 flex flex-col gap-2 relative bg-slate-500/2">
            {loading ? (
              <div className="flex flex-col gap-2 flex-grow justify-center py-6 animate-pulse">
                <div className="h-4 bg-slate-400/10 dark:bg-white/5 rounded-lg w-5/6" />
                <div className="h-4 bg-slate-400/10 dark:bg-white/5 rounded-lg w-full animate-delay-150" />
                <div className="h-4 bg-slate-400/10 dark:bg-white/5 rounded-lg w-2/3 animate-delay-300" />
              </div>
            ) : (
              <textarea
                readOnly
                value={translatedText}
                placeholder="Translation will appear here..."
                className={`w-full flex-1 bg-transparent resize-none focus:outline-none border-0 text-lg font-semibold ${
                  theme === 'dark' ? 'text-brand-100 placeholder-slate-500' : 'text-slate-900 placeholder-slate-500'
                }`}
              />
            )}
          </div>

          {/* Action Row */}
          <div className="p-4 border-t border-white/5 dark:border-white/5 border-slate-100 flex items-center justify-between text-slate-400 bg-slate-500/5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleSpeech(translatedText, targetLang, false)}
                type="button"
                disabled={!translatedText.trim()}
                className={`p-2 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-all ${
                  targetSpeech.isSpeaking ? 'text-brand-400 bg-brand-500/5' : ''
                }`}
                title="Speak translation"
              >
                {targetSpeech.isSpeaking ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
              </button>
              <button
                onClick={() => handleCopy(translatedText, false)}
                type="button"
                disabled={!translatedText.trim()}
                className="p-2 rounded-xl hover:bg-slate-500/10 hover:text-slate-800 dark:hover:text-white transition-all"
                title="Copy translation"
              >
                {isCopiedTarget ? <Check className="h-4.5 w-4.5 text-emerald-400" /> : <Copy className="h-4.5 w-4.5" />}
              </button>
            </div>

            {/* Favorite Star Button */}
            <button
              onClick={handleSaveFavorite}
              type="button"
              disabled={!translatedText.trim()}
              className={`p-2 rounded-xl border transition-all ${
                isFavorite 
                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' 
                  : 'border-transparent hover:bg-slate-500/10 hover:text-amber-500'
              }`}
              title="Save to favorites"
            >
              <Star className={`h-4.5 w-4.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </GlassCard>

      </div>

      {/* Engine Switcher / Custom Status Bar */}
      <GlassCard className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Globe className="h-4.5 w-4.5 text-brand-400 animate-pulse-slow" />
          <span className="text-xs font-semibold text-slate-400">Translation Engine:</span>
          
          <div className="flex items-center gap-1 rounded-xl bg-slate-500/5 p-1 border border-white/5">
            {(['google', 'libre', 'microsoft'] as const).map((eng) => (
              <button
                key={eng}
                onClick={() => setEngine(eng)}
                type="button"
                className={`px-3 py-1 rounded-lg text-xs font-bold capitalize select-none cursor-pointer transition-all ${
                  engine === eng
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                {eng}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <HelpCircle className="h-4 w-4" />
          <span>Real-time debounced auto translation active</span>
        </div>
      </GlassCard>

    </div>
  );
};
export default TranslateBox;
