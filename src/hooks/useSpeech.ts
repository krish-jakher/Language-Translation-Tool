import { useState, useRef, useEffect } from 'react';

// BCP-47 Locale Dictionary mapping 2-letter language codes to standard speech locales.
const LOCALE_MAPPING: Record<string, string> = {
  af: 'af-ZA', sq: 'sq-AL', am: 'am-ET', ar: 'ar-SA', hy: 'hy-AM', as: 'as-IN', az: 'az-AZ', be: 'be-BY',
  bn: 'bn-IN', bs: 'bs-BA', bg: 'bg-BG', ca: 'ca-ES', zh: 'zh-CN', 'zh-CN': 'zh-CN', 'zh-TW': 'zh-TW',
  hr: 'hr-HR', cs: 'cs-CZ', da: 'da-DK', nl: 'nl-NL', en: 'en-US', et: 'et-EE', fil: 'fil-PH', fi: 'fi-FI',
  fr: 'fr-FR', gl: 'gl-ES', ka: 'ka-GE', de: 'de-DE', el: 'el-GR', gu: 'gu-IN', he: 'he-IL', hi: 'hi-IN',
  hu: 'hu-HU', is: 'is-IS', id: 'id-ID', ga: 'ga-IE', it: 'it-IT', ja: 'ja-JP', kn: 'kn-IN', kk: 'kk-KZ',
  km: 'km-KH', ko: 'ko-KR', ky: 'ky-KG', lo: 'lo-LA', lv: 'lv-LV', lt: 'lt-LT', mk: 'mk-MK', ms: 'ms-MY',
  ml: 'ml-IN', mt: 'mt-MT', mr: 'mr-IN', mn: 'mn-MN', my: 'my-MM', ne: 'ne-NP', no: 'no-NO', or: 'or-IN',
  fa: 'fa-IR', pl: 'pl-PL', pt: 'pt-PT', pa: 'pa-IN', ro: 'ro-RO', ru: 'ru-RU', sr: 'sr-RS', si: 'si-LK',
  sk: 'sk-SK', sl: 'sl-SI', so: 'so-SO', es: 'es-ES', sw: 'sw-KE', sv: 'sv-SE', ta: 'ta-IN', te: 'te-IN',
  th: 'th-TH', ti: 'ti-ER', tr: 'tr-TR', uk: 'uk-UA', ur: 'ur-PK', uz: 'uz-UZ', vi: 'vi-VN', cy: 'cy-GB',
  xh: 'xh-ZA', yi: 'yi-US', yo: 'yo-NG', zu: 'zu-ZA'
};

export const useSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const s = window.speechSynthesis;
      setVoices(s.getVoices());
      const handleVoicesChanged = () => setVoices(s.getVoices());
      s.addEventListener('voiceschanged', handleVoicesChanged);
      return () => {
        s.removeEventListener('voiceschanged', handleVoicesChanged);
        s.cancel();
      };
    }
  }, []);

  const chunkText = (text: string, maxLength: number): string[] => {
    const chunks: string[] = [];
    const words = text.split(' ');
    let currentChunk = '';

    words.forEach(word => {
      if ((currentChunk + word).length > maxLength) {
        chunks.push(currentChunk.trim());
        currentChunk = word + ' ';
      } else {
        currentChunk += word + ' ';
      }
    });
    if (currentChunk.trim()) chunks.push(currentChunk.trim());
    return chunks;
  };

  const playGoogleTTS = async (chunks: string[], langCode: string, index = 0) => {
    if (index >= chunks.length) {
      setIsSpeaking(false);
      return;
    }

    const chunk = chunks[index];
    const url = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${langCode}&q=${encodeURIComponent(chunk)}`;
    
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => {
      playGoogleTTS(chunks, langCode, index + 1);
    };

    audio.onerror = () => {
      console.warn('Google TTS failed, falling back to SpeechSynthesis');
      fallbackSpeak(chunk, langCode, () => playGoogleTTS(chunks, langCode, index + 1));
    };

    try {
      await audio.play();
    } catch (err) {
      console.warn('Audio playback failed', err);
      fallbackSpeak(chunk, langCode, () => playGoogleTTS(chunks, langCode, index + 1));
    }
  };

  const fallbackSpeak = (text: string, langCode: string, onEnd: () => void) => {
    if (!window.speechSynthesis) {
      onEnd();
      return;
    }
    
    const synth = window.speechSynthesis;
    const speechLang = LOCALE_MAPPING[langCode] || langCode;
    const primaryLang = speechLang.split('-')[0].toLowerCase();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLang;

    const activeVoices = voices.length > 0 ? voices : synth.getVoices();
    let matchingVoice = activeVoices.find(v => v.lang.toLowerCase() === speechLang.toLowerCase());
    if (!matchingVoice) {
      matchingVoice = activeVoices.find(v => v.lang.toLowerCase().startsWith(primaryLang));
    }
    if (!matchingVoice) {
      matchingVoice = activeVoices.find(v => v.lang.toLowerCase().includes(primaryLang));
    }

    if (matchingVoice) utterance.voice = matchingVoice;

    utterance.onend = onEnd;
    utterance.onerror = onEnd;

    synth.speak(utterance);
  };

  const speak = (text: string, langCode: string) => {
    if (!text.trim()) return;

    if (isSpeaking) {
      cancel();
      return;
    }

    setIsSpeaking(true);
    
    // Chunk text to respect Google TTS limits (~200 chars)
    const chunks = chunkText(text, 180);
    playGoogleTTS(chunks, langCode, 0);
  };

  const cancel = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return { speak, cancel, isSpeaking, hasSupport: true };
};
