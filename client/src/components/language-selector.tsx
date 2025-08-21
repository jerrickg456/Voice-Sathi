// client/src/components/language-selector.tsx

import { Button } from "@/components/ui/button";
import { translations } from "@/lib/translations";
import React from "react";

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

export default function LanguageSelector({ selectedLanguage, onLanguageChange }: LanguageSelectorProps) {
  const t = translations[selectedLanguage] || translations.en;

  const getLanguageLabel = (langCode: string) => {
    const labels: Record<string, Record<string, string>> = {
      hi: { hi: "हिंदी", en: "Hindi", ta: "இந்தி", te: "హిందీ" },
      en: { hi: "अंग्रेजी", en: "English", ta: "ஆங்கிலம்", te: "ఆంగ్లం" },
      ta: { hi: "तमिल", en: "Tamil", ta: "தமிழ்", te: "తమిళ్" },
      te: { hi: "तेलुगू", en: "Telugu", ta: "తెలుగు", te: "తెలుగు" }
    };
    return labels[langCode][selectedLanguage] || labels[langCode]['en'];
  };

  const languages = [
    { label: getLanguageLabel('hi'), value: 'hi', flag: '🇮🇳' },
    { label: getLanguageLabel('en'), value: 'en', flag: '🇬🇧' },
    { label: getLanguageLabel('ta'), value: 'ta', flag: '🇮🇳' },
    { label: getLanguageLabel('te'), value: 'te', flag: '🇮🇳' },
  ];

  const handleButtonClick = (langValue: string) => {
    console.log("LANGUAGE_SELECTOR: handleButtonClick called for:", langValue);
    console.log("LANGUAGE_SELECTOR: Current selectedLanguage before change:", selectedLanguage);
    console.log("LANGUAGE_SELECTOR: Calling onLanguageChange with:", langValue);
    onLanguageChange(langValue);
    console.log("LANGUAGE_SELECTOR: onLanguageChange called");
  };

  console.log("LANGUAGE_SELECTOR: Component is rendering. Current selectedLanguage prop:", selectedLanguage);
  console.log("LANGUAGE_SELECTOR: Available translations:", Object.keys(translations));
  console.log("LANGUAGE_SELECTOR: Current translation object:", t);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-1">
            {t.languageTitle}
          </h2>
          <p className="text-sm text-gray-600">
            {t.languageSubtitle}
          </p>
        </div>
      </div>

      {/* Language Selection Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {languages.map((lang) => (
          <Button
            key={lang.value}
            variant={selectedLanguage === lang.value ? "default" : "outline"}
            onClick={() => handleButtonClick(lang.value)}
            className={`
              h-12 flex items-center justify-center space-x-2 rounded-md transition-all duration-200
              ${selectedLanguage === lang.value 
                ? "bg-blue-600 text-white border-blue-600 shadow-md" 
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
              }
            `}
          >
            <span role="img" aria-label={lang.label} className="text-lg">
              {lang.flag}
            </span>
            <span className="font-medium text-sm">{lang.label}</span>
          </Button>
        ))}
      </div>

      {/* Optional Help Text */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center">
          {selectedLanguage === 'hi' 
            ? "आप किसी भी समय भाषा बदल सकते हैं" 
            : "You can change the language at any time"
          }
        </p>
      </div>
    </div>
  );
}