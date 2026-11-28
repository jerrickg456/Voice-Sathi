// client/src/components/IntroSplash.tsx

import React, { useState, useEffect } from 'react';
import voiceSathiLogo from '../voice-sathi-logo.png'; // Updated: Import your logo from client/src/

interface IntroSplashProps {
  show: boolean; 
  onTransitionEnd: () => void;
}

export default function IntroSplash({ show, onTransitionEnd }: IntroSplashProps) {
  const [opacityClass, setOpacityClass] = useState('opacity-100');

  useEffect(() => {
    if (!show) {
      const timer = setTimeout(() => {
        setOpacityClass('opacity-0');
      }, 50); 
      return () => clearTimeout(timer);
    } else {
      setOpacityClass('opacity-100');
    }
  }, [show]);

  const handleAnimationEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName === 'opacity' && !show) {
      onTransitionEnd();
    }
  };

  return (
    <div 
      className={`fixed inset-0 bg-gov-blue flex flex-col items-center justify-center text-white z-50 transition-opacity duration-1000 ${opacityClass}`}
      onTransitionEnd={handleAnimationEnd}
    >
      {/* UPDATED: Using your imported logo */}
      <img src={voiceSathiLogo} alt="VoiceSathi Logo" className="h-24 w-24 mb-6" />
      
      <h1 className="text-5xl font-bold mb-4">VoiceSathi</h1>
      <p className="text-xl">Your Voice, Your Services</p>
      
      <div className="mt-8 animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
    </div>
  );
}