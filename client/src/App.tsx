// client/src/App.tsx

import { useState, useEffect, useCallback } from "react"; // Added useCallback
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import SchemeDetail from "@/pages/scheme-detail";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { UserProfileProvider } from "@/contexts/UserProfileContext";
import IntroSplash from "@/components/IntroSplash";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/scheme/:id" component={SchemeDetail} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [showIntroContent, setShowIntroContent] = useState(true);
  const [isIntroComponentMounted, setIsIntroComponentMounted] = useState(true);

  useEffect(() => {
    const timerToStartFadeOut = setTimeout(() => {
      setShowIntroContent(false);
    }, 3000); 

    return () => clearTimeout(timerToStartFadeOut);
  }, []);

  const handleIntroFadeOutComplete = useCallback(() => {
    setIsIntroComponentMounted(false);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <UserProfileProvider>
            <Toaster />
            {isIntroComponentMounted && (
              <IntroSplash 
                show={showIntroContent} 
                onTransitionEnd={handleIntroFadeOutComplete} 
              />
            )}
            {!isIntroComponentMounted && <Router />} 
          </UserProfileProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;