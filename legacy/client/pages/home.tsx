import { translations } from "@/lib/translations";
import { LanguageKey } from "@/lib/translations";
import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Settings, HelpCircle, Mic, Search, FileText, Phone, Download, Volume2, VolumeX, User, LogIn, LayoutDashboard, MessageCircle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import LanguageSelector from "@/components/language-selector";
import VoiceInterface, { VoiceInterfaceRef } from "@/components/voice-interface";
import UserProfileComponent from "@/components/user-profile";
import SchemeCard from "@/components/scheme-card";
import SchemeFilters from "@/components/scheme-filters";
import ChatAssistant, { ChatButton } from "@/components/ChatAssistant";
import { useSpeech } from "@/hooks/use-speech";
import type { Scheme, UserProfile } from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/use-toast";

type ScoredScheme = Scheme & { score: number };

export default function Home() {
  const [, setLocation] = useLocation();
  const { language: selectedLanguage, setLanguage } = useLanguage();
  const { userProfile, updateProfile } = useUserProfile();
  const { user, isAuthenticated } = useAuth();
  
  const [currentSchemes, setCurrentSchemes] = useState<Scheme[]>([]);
  const [displaySchemes, setDisplaySchemes] = useState<Scheme[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const [isTalkBackEnabled, setIsTalkBackEnabled] = useState<boolean>(true);

  const { speak } = useSpeech(selectedLanguage as LanguageKey);
  // Sweeter voice parameters
  const sweetVoiceOptions = { pitch: 1.3, rate: 1.12, volume: 0.92 };
  const t = translations[selectedLanguage as LanguageKey] || translations.en;
  const voiceInterfaceRef = useRef<VoiceInterfaceRef>(null);

  const speakWithTalkBack = useCallback((text: string, forceSpeak = false) => {
    if ((isTalkBackEnabled || forceSpeak) && text) {
      speak(text, selectedLanguage as LanguageKey, sweetVoiceOptions);
    }
  }, [isTalkBackEnabled, speak, selectedLanguage]);

  const toggleTalkBack = useCallback(() => {
    const newState = !isTalkBackEnabled;
    setIsTalkBackEnabled(newState);
    
    // No cancelSpeech needed
    
    const message = newState 
      ? t.talkBackEnabled || "Talk back enabled."
      : t.talkBackDisabled || "Talk back disabled.";
    
    speak(message, selectedLanguage as LanguageKey, sweetVoiceOptions);
    
    toast({ description: newState ? "Talk Back Enabled" : "Talk Back Disabled" });
  }, [isTalkBackEnabled, speak, selectedLanguage, t]);

  const { data: allSchemes = [], isLoading, error } = useQuery<Scheme[]>({
    queryKey: ['/api/schemes'],
    queryFn: async () => {
      const response = await fetch('/api/schemes');
      if (!response.ok) throw new Error('Failed to fetch schemes');
      return response.json();
    }
  });

  useEffect(() => {
    if (allSchemes.length > 0) {
      setCurrentSchemes(allSchemes);
      speakWithTalkBack(`${allSchemes.length} ${t.schemesLoaded || 'schemes loaded'}`);
    }
    if (error) {
      speakWithTalkBack(t.errorLoadingSchemes || 'Error loading schemes.');
    }
  }, [allSchemes, error, t.schemesLoaded, t.errorLoadingSchemes, speakWithTalkBack]);

  const searchMutation = useMutation<ScoredScheme[], Error, { query: string, language: string }>({
    mutationFn: async ({ query, language }) => {
        const response = await fetch('/api/schemes/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, language }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
    },
    onSuccess: (data) => {
      setCurrentSchemes(data);
      const response = data.length > 0
        ? `${t.foundSchemes || "Found"} ${data.length} ${t.matchingSchemes || "matching schemes"}.`
        : t.searchResultNotFound || "Sorry, I couldn't find any matching schemes.";
      speakWithTalkBack(response);
    },
    onError: () => {
      speakWithTalkBack(t.searchError || "Sorry, an error occurred while searching.");
    }
  });

  const handleVoiceInput = useCallback(async (transcript: string) => {
    if (transcript) {
      speakWithTalkBack(`${t.searchingFor || "Searching for"}: ${transcript}`);
      searchMutation.mutate({ query: transcript, language: selectedLanguage });
    }
  }, [selectedLanguage, searchMutation, speakWithTalkBack, t]);

  const handleFilteredSchemesChange = useCallback((filteredSchemes: Scheme[]) => {
    setDisplaySchemes(filteredSchemes);
  }, []);
  
  const handleSearchSchemesClick = async () => {
    toast({ description: `${t.quickActionSearchSchemesTitle}: ${t.quickActionSearchSchemesDesc}` });
    await speak("Hello, how can I help you find a scheme today?", selectedLanguage as LanguageKey, sweetVoiceOptions);
    voiceInterfaceRef.current?.startListening();
  };

  const handleApplicationStatusClick = () => { 
    // Implementation for application status
    console.log("Application status clicked");
  };
  
  const handleHelplineClick = () => { 
    // Implementation for helpline
    console.log("Helpline clicked");
  };
  
  const handleDownloadsClick = () => { 
    // Implementation for downloads
    console.log("Downloads clicked");
  };

  const quickActions = [
    { icon: Search, label: t.searchSchemes, color: 'text-gov-blue', onClick: handleSearchSchemesClick },
    { icon: FileText, label: t.applicationStatus, color: 'text-gov-orange', onClick: handleApplicationStatusClick },
    { icon: Phone, label: t.helpline, color: 'text-gov-green', onClick: handleHelplineClick },
    { icon: Download, label: t.downloads, color: 'text-gov-purple', onClick: handleDownloadsClick }
  ];
  
  useEffect(() => {
    const timer = setTimeout(() => {
        speakWithTalkBack(t.welcomeMessage || "Welcome to VoiceSathi.");
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [speakWithTalkBack, t.welcomeMessage]);

  // Set initial display schemes when current schemes change
  useEffect(() => {
    if (currentSchemes.length > 0 && displaySchemes.length === 0) {
      setDisplaySchemes(currentSchemes);
    }
  }, [currentSchemes, displaySchemes.length]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gov-blue text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-lg"><Mic className="text-gov-blue text-xl" /></div>
            <div>
              <h1 className="text-xl font-bold">{t.headerTitle}</h1>
              <p className="text-blue-200 text-sm">{t.headerSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-blue-600 rounded-lg transition-colors"
              onClick={toggleTalkBack}
              title={isTalkBackEnabled ? "Disable Talk Back" : "Enable Talk Back"}
            >
              {isTalkBackEnabled ? <Volume2 className="text-white" /> : <VolumeX className="text-white" />}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-2 hover:bg-blue-600 rounded-lg transition-colors"
              onClick={() => setLocation('/help')}
            >
              <HelpCircle className="text-white" />
            </Button>
            
            {isAuthenticated ? (
              <Button 
                variant="ghost" 
                size="sm" 
                className="hover:bg-blue-600 rounded-lg transition-colors flex items-center space-x-2"
                onClick={() => setLocation('/dashboard')}
              >
                <LayoutDashboard className="text-white w-4 h-4" />
                <span className="hidden md:inline text-white">{user?.username}</span>
              </Button>
            ) : (
              <Button 
                variant="ghost" 
                size="sm" 
                className="hover:bg-blue-600 rounded-lg transition-colors flex items-center space-x-2"
                onClick={() => setLocation('/login')}
              >
                <LogIn className="text-white w-4 h-4" />
                <span className="hidden md:inline text-white">Login</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <button
          onClick={() => setLocation('/apply')}
          data-testid="apply-by-voice"
          className="w-full mb-6 rounded-2xl p-5 md:p-6 text-left text-white shadow-xl bg-gradient-to-r from-orange-500 via-pink-500 to-gov-blue hover:shadow-2xl hover:scale-[1.01] transition flex items-center gap-5"
        >
          <div className="shrink-0 w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
            <Mic className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <div className="text-xl md:text-2xl font-bold">🗣️ Bolo aur Bharo · बोलो और भरो</div>
            <div className="text-white/90 text-sm md:text-base">
              Apply for PM-KISAN, Ration Card or Ayushman card just by speaking, in Hindi, English, Tamil or Telugu. No typing, no forms.
            </div>
          </div>
          <span className="hidden md:inline bg-white text-gov-blue font-semibold px-4 py-2 rounded-full">Start →</span>
        </button>
        <LanguageSelector
          selectedLanguage={selectedLanguage}
          onLanguageChange={setLanguage}
        />
        <VoiceInterface 
          ref={voiceInterfaceRef} 
          language={selectedLanguage as LanguageKey}
          onVoiceInput={handleVoiceInput}
          isProcessing={searchMutation.isPending}
        />
        <UserProfileComponent />

        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6" onMouseEnter={() => speakWithTalkBack(t.schemesTitle)}>
            <FileText className="text-gov-blue text-xl" />
            <h3 className="text-xl font-semibold text-gray-800">{t.schemesTitle}</h3>
          </div>
          
          <SchemeFilters 
            schemes={currentSchemes} // Make sure SchemeFilters accepts an array
            onFilteredSchemesChange={handleFilteredSchemesChange} 
            language={selectedLanguage as LanguageKey}
            userProfile={userProfile}
          />
          
          {isLoading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <div key={i} className="animate-pulse"><div className="bg-gray-200 h-64 rounded-xl"></div></div>)}
            </div>
          ) : (
            displaySchemes.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-600">{t.noSchemesFound}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displaySchemes.map((scheme, index) => (
                  <div 
                    key={scheme.id}
                    onMouseEnter={() => {
                        const title = (scheme.title as any)[selectedLanguage] || scheme.title.en;
                        speakWithTalkBack(`${t.schemeNumber || "Scheme"} ${index + 1}: ${title}`);
                    }}
                  >
                    <SchemeCard
                      scheme={scheme}
                      language={selectedLanguage as LanguageKey}
                    />
                  </div>
                ))}
              </div>
            )
          )}

          <div className="mt-8 pt-6 border-t">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">{t.quickActions}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  className="p-4 h-auto flex flex-col items-center space-y-2 hover:bg-gray-50"
                  onClick={action.onClick}
                  onMouseEnter={() => speakWithTalkBack(action.label)}
                >
                  <action.icon className={`text-xl ${action.color}`} />
                  <span className="text-sm font-medium text-gray-700">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>
      
      <footer className="bg-gray-800 text-white mt-12">
          <div className="container mx-auto px-4 py-8 text-center">
            <p className="text-gray-400 text-sm">{t.copyrightText}</p>
          </div>
      </footer>

      {/* Chat Assistant */}
      {!isChatOpen && <ChatButton onClick={() => setIsChatOpen(true)} />}
      <ChatAssistant isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}