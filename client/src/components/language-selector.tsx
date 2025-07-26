import { Card } from "@/components/ui/card";
import { translations } from "@/lib/translations";

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

const languages = [
  { code: 'hi', name: 'हिंदी', label: 'Hindi', country: 'IN' },
  { code: 'en', name: 'English', label: 'English', country: 'GB' },
  { code: 'ta', name: 'தமிழ்', label: 'Tamil', country: 'IN' },
  { code: 'te', name: 'తెలుగు', label: 'Telugu', country: 'IN' }
];

export default function LanguageSelector({ selectedLanguage, onLanguageChange }: LanguageSelectorProps) {
  const t = translations[selectedLanguage] || translations.en;

  return (
    <Card className="p-6 mb-6">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          {t.languageTitle}
        </h2>
        <p className="text-gray-600">{t.languageSubtitle}</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => onLanguageChange(lang.code)}
            className={`p-4 border-2 rounded-lg transition-colors ${
              selectedLanguage === lang.code
                ? 'border-gov-blue bg-gov-blue text-white'
                : 'border-gray-200 hover:border-gov-blue'
            }`}
          >
            <div className="text-center">
              <div className="text-lg font-semibold">
                {lang.country}
              </div>
              <div className="text-sm">{lang.name}</div>
              <div className="text-xs opacity-80">{lang.label}</div>
            </div>
          </button>
        ))}
      </div>
    </Card>
  );
}
