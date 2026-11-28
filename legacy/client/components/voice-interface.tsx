import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'; // Added forwardRef, useImperativeHandle
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import { useSpeech } from "@/hooks/use-speech";
import { translations } from "@/lib/translations";

interface VoiceInterfaceProps {
  language: string;
  onVoiceInput: (transcript: string) => void;
  isProcessing: boolean;
}

// Define the ref type that this component will expose
export interface VoiceInterfaceRef {
  startListening: () => void;
  stopListening: () => void;
}

// Wrap the component with forwardRef
const VoiceInterface = forwardRef<VoiceInterfaceRef, VoiceInterfaceProps>(
  ({ language, onVoiceInput, isProcessing }, ref) => {
    const { isListening, transcript, error, startListening, stopListening, resetTranscript, speak, isSupported } = useSpeech(language);
    const t = translations[language] || translations.en;

    // Expose functions to the parent component via the ref
    useImperativeHandle(ref, () => ({
      startListening: () => {
        // Ensure to reset transcript before starting new listening session
        resetTranscript();
        startListening();
      },
      stopListening: () => {
        stopListening();
      },
    }));

    useEffect(() => {
      if (transcript && !isListening) {
        onVoiceInput(transcript);
        resetTranscript();
      }
    }, [transcript, isListening, onVoiceInput, resetTranscript]);

    const handleMicClick = () => {
      if (!isSupported) {
        alert('Voice recognition is not supported in your browser. Please use Chrome, Firefox, or Safari.');
        return;
      }
      
      if (isListening) {
        stopListening();
      } else {
        // When clicked directly, clear old transcript and start
        resetTranscript();
        startListening();
      }
    };

    const getStatusText = () => {
      if (error) return t.error;
      if (isProcessing) return t.processing;
      if (isListening) return t.listening;
      return t.voiceStatus;
    };

    return (
      <Card className="p-8 mb-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">
            {t.voiceTitle}
          </h2>
          <p className="text-gray-600">{t.voiceSubtitle}</p>
        </div>
        
        <div className="flex justify-center mb-6">
          <div className="relative">
            <Button
              onClick={handleMicClick}
              disabled={!isSupported || isProcessing}
              className={`relative bg-gov-orange hover:bg-orange-600 text-white rounded-full p-8 transition-all duration-300 transform hover:scale-105 shadow-lg ${
                isListening || isProcessing ? 'voice-pulse' : ''
              }`}
            >
              {isListening ? (
                <MicOff className="w-8 h-8" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </Button>
            
            {(isListening || isProcessing) && (
              <div className="absolute inset-0 rounded-full bg-gov-orange opacity-30 voice-wave" />
            )}
          </div>
        </div>
        
        <div className="text-center">
          <p className="text-gray-500 mb-4">{getStatusText()}</p>
          
          {transcript && !isProcessing && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg min-h-[60px] text-gray-700">
              {transcript}
            </div>
          )}
          
          {isProcessing && (
            <div className="mt-4">
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gov-blue"></div>
              </div>
            </div>
          )}
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
          
          {!isSupported && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700">
              Voice recognition is not supported in this browser. Please use Chrome, Firefox, or Safari.
            </div>
          )}
        </div>
      </Card>
    );
  }
);

export default VoiceInterface;