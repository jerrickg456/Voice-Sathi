import { useState, useRef, useCallback } from 'react';
import { getLanguageCode } from '@/lib/translations';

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
  speak: (text: string, language: string) => void;
  isSupported: boolean;
}

export function useSpeech(language: string = 'en'): UseSpeechReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  // Check if speech recognition is supported
  const isSupported = typeof window !== 'undefined' && 
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Initialize speech recognition
  const initializeRecognition = useCallback(() => {
    if (!isSupported) return null;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1; // Faster processing with single alternative
    recognition.lang = getLanguageCode(language);

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPart;
        } else {
          interimTranscript += transcriptPart;
        }
      }

      setTranscript(finalTranscript + interimTranscript);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return recognition;
  }, [language, isSupported]);

  // Initialize speech synthesis
  const initializeSynthesis = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      return window.speechSynthesis;
    }
    return null;
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition is not supported in this browser');
      return;
    }

    recognitionRef.current = initializeRecognition();
    if (recognitionRef.current) {
      setTranscript('');
      setError(null);
      recognitionRef.current.start();
    }
  }, [initializeRecognition, isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const speak = useCallback((text: string, lang: string = language) => {
    try {
      if (!synthesisRef.current) {
        synthesisRef.current = initializeSynthesis();
      }

      if (synthesisRef.current && text.trim()) {
        // Cancel any ongoing speech immediately
        synthesisRef.current.cancel();

        // Small delay to ensure cancellation completes
        setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = getLanguageCode(lang);
          utterance.rate = 1.0; // Faster speech for better responsiveness
          utterance.pitch = 1;
          utterance.volume = 0.9;

          // Handle speech synthesis errors with retry logic
          utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error || 'Unknown error');
            // Retry once on interrupt errors (common with fast interactions)
            if (event.error === 'interrupted' || event.error === 'canceled') {
              setTimeout(() => {
                if (synthesisRef.current && !synthesisRef.current.speaking) {
                  synthesisRef.current.speak(utterance);
                }
              }, 100);
            }
          };

          utterance.onend = () => {
            console.log('Speech synthesis completed');
          };

          utterance.onstart = () => {
            console.log('Speech synthesis started');
          };

          synthesisRef.current!.speak(utterance);
        }, 20); // Minimal delay for better performance
      }
    } catch (error) {
      console.error('Error in speak function:', error);
    }
  }, [language, initializeSynthesis]);

  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    speak,
    isSupported
  };
}
