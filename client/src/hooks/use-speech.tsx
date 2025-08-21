import { useState, useRef, useCallback, useEffect } from 'react';
import { getLanguageCode, translations } from '@/lib/translations';
import { LanguageKey } from '@/lib/translations';

// Type definitions for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
interface SpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
        confidence: number;
      };
    };
  };
}
interface SpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}
interface UseSpeechReturn {
  isListening: boolean;
  transcript: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  speak: (text: string, language: string) => void;
  isSupported: boolean;
}

export function useSpeech(language: string = 'en'): UseSpeechReturn {
  // Cancel speech synthesis immediately when language changes
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [language]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  const isSupported = typeof window !== 'undefined' && 
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Load available voices from the browser
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      synthesisRef.current = synth;

      const loadVoices = () => {
        const voiceList = synth.getVoices();
        if (voiceList.length > 0) {
          setVoices(voiceList);
          // You can check your browser's console (F12) to see which voices are installed
          console.log("Available TTS voices:", voiceList.map(v => ({ name: v.name, lang: v.lang })));
        }
      };

      loadVoices();
      if (synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const initializeRecognition = useCallback(() => {
    if (!isSupported) return null;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = getLanguageCode(language as LanguageKey);
    recognition.onstart = () => { setIsListening(true); setError(null); };
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) { finalTranscript += transcriptPart; } else { interimTranscript += transcriptPart; }
      }
      setTranscript(finalTranscript + interimTranscript);
    };
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => { setError(`Speech recognition error: ${event.error}`); setIsListening(false); };
    recognition.onend = () => { setIsListening(false); };
    return recognition;
  }, [language, isSupported]);
  
  const startListening = useCallback(() => {
    if (!isSupported) { setError('Speech recognition is not supported in this browser'); return; }
    recognitionRef.current = initializeRecognition();
    if (recognitionRef.current) { setTranscript(''); setError(null); recognitionRef.current.start(); }
  }, [initializeRecognition, isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) { recognitionRef.current.stop(); }
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  // Track if fallback has already been spoken for each language
  const fallbackSpokenRef = useRef<Record<string, boolean>>({});
  // This is the speak function with the smart fallback
  const speak = useCallback((text: string, lang: string, options?: { pitch?: number; rate?: number; volume?: number }) => {
    // Preferred female voice names for each language
    const preferredVoices: Record<string, string[]> = {
      'hi-IN': [
        'Google हिन्दी (भारत)', 'Google Hindi', 'Microsoft Heera - Hindi (India)', 'Microsoft Kalpana - Hindi (India)', 'Lekha', 'Meera', 'Aditi', 'Female', 'Hema', 'Sangeeta', 'Swara'
      ],
      'ta-IN': [
        'Google தமிழ்', 'Google Tamil', 'Microsoft Saranya - Tamil (India)', 'Kani', 'Priya', 'Sangeetha', 'Female', 'Meena', 'Anjali', 'Vaishnavi', 'Deepa', 'Kala', 'Sundari'
      ],
      'te-IN': [
        'Google తెలుగు', 'Google Telugu', 'Microsoft Chitra - Telugu (India)', 'Sravani', 'Sreeja', 'Female', 'Anitha', 'Sailaja', 'Padma', 'Jyothi', 'Lalitha', 'Suma'
      ],
      'en-IN': [
        'Google English (India)', 'Microsoft Neerja - English (India)', 'Female', 'Samantha', 'Karen', 'Tessa', 'Zira', 'Sonia'
      ]
    };

    const synth = synthesisRef.current;
    if (!synth || !text.trim() || voices.length === 0) return;

    const langCode = getLanguageCode(lang as LanguageKey);
    let voice: SpeechSynthesisVoice | undefined;
    let textToSpeak = text;

    // Try preferred female voices for the language, always prefer Google voices for Tamil/Telugu
    const preferredList = preferredVoices[langCode] || [];
    if (langCode === 'ta-IN' || langCode === 'te-IN') {
      voice = voices.find(v => v.lang === langCode && v.name.toLowerCase().includes('google'));
    }
    if (!voice) {
      for (const name of preferredList) {
        voice = voices.find(v => v.lang === langCode && v.name.toLowerCase().includes(name.toLowerCase()));
        if (voice) break;
      }
    }
    // If not found, try any female voice for the language
    if (!voice) {
      voice = voices.find(v => v.lang === langCode && v.name.toLowerCase().includes('female'));
    }
    // If still not found, try any voice for the language
    if (!voice) {
      voice = voices.find(v => v.lang === langCode);
    }

    // If no specific voice is found for the language, fall back to English (prefer female)
    if (!voice) {
      if (!fallbackSpokenRef.current[langCode]) {
        console.warn(`No voice found for ${langCode}. Falling back to English.`);
        if (langCode === 'ta-IN') {
          console.warn('No Tamil voice found. Your browser may not support Tamil voices.');
        }
        if (langCode === 'te-IN') {
          console.warn('No Telugu voice found. Your browser may not support Telugu voices.');
        }
        fallbackSpokenRef.current[langCode] = true;
      }
      const enList = preferredVoices['en-IN'] || [];
      for (const name of enList) {
        voice = voices.find(v => v.lang.startsWith('en-') && v.name.toLowerCase().includes(name.toLowerCase()));
        if (voice) break;
      }
      if (!voice) {
        voice = voices.find(v => v.lang.startsWith('en-') && v.name.toLowerCase().includes('female'));
      }
      if (!voice) {
        voice = voices.find(v => v.lang.startsWith('en-'));
      }
      // Only override with fallback message if the original text is the default searchResultFound
      const defaultMsg = translations[lang as LanguageKey]?.searchResultFound || translations.en.searchResultFound || "Here are the schemes I found for you.";
      if (text.trim() === defaultMsg.trim()) {
        textToSpeak = defaultMsg;
      } else {
        textToSpeak = text;
      }
    }

    if (!voice) {
      console.error("No suitable English voice found for fallback.");
      return;
    }

    try {
      // Always cancel and wait 800ms before starting a new utterance
      synth.cancel();
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        // Use sweet settings for Hindi, crisper for Tamil/Telugu
        if (langCode === 'hi-IN') {
          utterance.rate = options?.rate ?? 0.95;
          utterance.pitch = options?.pitch ?? 1.2;
        } else if (langCode === 'ta-IN' || langCode === 'te-IN') {
          utterance.rate = options?.rate ?? 1.25;
          utterance.pitch = options?.pitch ?? 1.15;
        } else {
          utterance.rate = options?.rate ?? 1.0;
          utterance.pitch = options?.pitch ?? 1.0;
        }
        utterance.volume = options?.volume ?? 1.0;
        utterance.onerror = (event) => console.error('Speech synthesis error:', event.error);
        synth.speak(utterance);
        // If engine is stuck, reload voices and retry once
        setTimeout(() => {
          if (!synth.speaking && !synth.pending) {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
              window.speechSynthesis.getVoices();
              synth.cancel();
              setTimeout(() => {
                synth.speak(utterance);
              }, 400);
            }
          }
        }, 1000);
      }, 800);
    } catch (error) {
      console.error('Error in speak function:', error);
    }
  }, [voices]);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
    speak,
    isSupported
  };
}