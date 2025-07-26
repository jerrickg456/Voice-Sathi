import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Settings, HelpCircle, Mic, Filter, ArrowUpDown, Search, FileText, Phone, Download } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import LanguageSelector from "@/components/language-selector";
import VoiceInterface from "@/components/voice-interface";
import UserProfile from "@/components/user-profile";
import SchemeCard from "@/components/scheme-card";
import SchemeFilters from "@/components/scheme-filters";
import { translations } from "@/lib/translations";
import { useSpeech } from "@/hooks/use-speech";
import type { Scheme } from "@shared/schema";

export default function Home() {
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [highlightedSchemeId, setHighlightedSchemeId] = useState<string | null>(null);
  const [filteredSchemes, setFilteredSchemes] = useState<Scheme[]>([]);
  const { speak } = useSpeech(selectedLanguage);
  
  const t = translations[selectedLanguage] || translations.en;

  const { data: schemes = [], isLoading } = useQuery<Scheme[]>({
    queryKey: ['/api/schemes'],
  });

  // Update filtered schemes when schemes change
  useEffect(() => {
    setFilteredSchemes(schemes);
  }, [schemes]);

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
  };

  const analyzeVoiceInput = (input: string): string => {
    const lowerInput = input.toLowerCase();
    const responses = {
      en: {
        default: "I understand you're looking for government schemes. I've highlighted the most relevant options for you.",
        farmer: "I see you're asking about farming schemes. PM-KISAN scheme provides financial support to farmers.",
        pan: "For PAN card related queries, I've highlighted the PAN card services for you.",
        voter: "For voter ID related services, please check the highlighted voter registration options.",
        aadhaar: "For Aadhaar card services, I've shown the relevant options including enrollment and updates.",
        ration: "For ration card services, I've highlighted the food security schemes for you.",
        health: "For health insurance, I've highlighted the Ayushman Bharat scheme which provides ₹5 lakh health cover.",
        cooking: "For cooking gas connections, I've highlighted the Ujjwala Yojana for free LPG connections.",
        business: "For business loans, I've highlighted the Mudra Yojana which provides collateral-free loans up to ₹10 lakh.",
        banking: "For banking services, I've highlighted the Jan Dhan Yojana for zero balance bank accounts."
      },
      hi: {
        default: "मैं समझ गया हूं कि आप सरकारी योजनाओं की तलाश कर रहे हैं। मैंने आपके लिए सबसे उपयुक्त विकल्प हाइलाइट किए हैं।",
        farmer: "मैं देख रहा हूं कि आप किसान योजनाओं के बारे में पूछ रहे हैं। पीएम-किसान योजना किसानों को वित्तीय सहायता प्रदान करती है।",
        pan: "पैन कार्ड संबंधी प्रश्नों के लिए, मैंने आपके लिए पैन कार्ड सेवाओं को हाइलाइट किया है।",
        voter: "वोटर आईडी संबंधी सेवाओं के लिए, कृपया हाइलाइट किए गए वोटर पंजीकरण विकल्पों को देखें।",
        aadhaar: "आधार कार्ड सेवाओं के लिए, मैंने नामांकन और अपडेट सहित संबंधित विकल्प दिखाए हैं।",
        ration: "राशन कार्ड सेवाओं के लिए, मैंने आपके लिए खाद्य सुरक्षा योजनाओं को हाइलाइट किया है।",
        health: "स्वास्थ्य बीमा के लिए, मैंने आयुष्मान भारत योजना को हाइलाइट किया है जो ₹5 लाख का स्वास्थ्य कवर प्रदान करती है।",
        cooking: "खाना पकाने की गैस कनेक्शन के लिए, मैंने मुफ्त एलपीजी कनेक्शन के लिए उज्ज्वला योजना को हाइलाइट किया है।",
        business: "व्यापार ऋण के लिए, मैंने मुद्रा योजना को हाइलाइट किया है जो ₹10 लाख तक की बिना गारंटी ऋण प्रदान करती है।",
        banking: "बैंकिंग सेवाओं के लिए, मैंने जीरो बैलेंस बैंक खातों के लिए जन धन योजना को हाइलाइट किया है।"
      },
      ta: {
        default: "அரசின் திட்டங்களைத் தேடுகிறீர்கள் என்று புரிந்துகொள்கிறேன். உங்களுக்கு மிகவும் பொருத்தமான விকल்பங்களை நான் முன்னிலைப்படுத்தியுள்ளேன்.",
        farmer: "விவசாய திட்டங்களைப் பற்றி கேட்கிறீர்கள் என்று பார்க்கிறேன். பிஎம்-கிசான் திட்டம் விவசாயிகளுக்கு நிதி உதவி வழங்குகிறது.",
        pan: "பான் கார்டு தொடர்பான கேள்விகளுக்கு, உங்களுக்காக பான் கார்டு சேவைகளை முன்னிலைப்படுத்தியுள்ளேன்.",
        voter: "வாக்காளர் அடையாள அட்டை தொடர்பான சேவைகளுக்கு, முன்னிலைப்படுத்தப்பட்ட வாக்காளர் பதிவு விருப்பங்களைப் பாருங்கள்.",
        aadhaar: "ஆதார் கார்டு சேவைகளுக்கு, பதிவு மற்றும் புதுப்பிப்பு உட்பட தொடர்புடைய விருப்பங்களைக் காட்டியுள்ளேன்.",
        ration: "ரேஷன் கார்டு சேவைகளுக்கு, உங்களுக்காக உணவு பாதுகாப்பு திட்டங்களை முன்னிலைப்படுத்தியுள்ளேன்.",
        health: "சுகாதாரக் காப்பீட்டுக்கு, ₹5 லட்சம் சுகாதார பாதுகாப்பு அளிக்கும் ஆயுஷ்மான் பாரத் திட்டத்தை முன்னிலைப்படுத்தியுள்ளேன்.",
        cooking: "சமையல் எரிவாயு இணைப்புக்கு, இலவச எல்பிஜி இணைப்புக்கான உஜ்வலா யோஜனாவை முன்னிலைப்படுத்தியுள்ளேன்.",
        business: "வணிக கடனுக்கு, ₹10 லட்சம் வரை உத்தரவாதமில்லாத கடன் அளிக்கும் முத்ரா யோஜனாவை முன்னிலைப்படுத்தியுள்ளேன்.",
        banking: "வங்கி சேவைகளுக்கு, பூஜ்ஜிய மீதி வங்கி கணக்குகளுக்கான ஜன் தன் யோஜனாவை முன்னிலைப்படுத்தியுள்ளேன்."
      },
      te: {
        default: "మీరు ప్రభుత్వ పథకాలను వెతుకుతున్నారని అర్థమవుతుంది. మీకు అత్యంత అనుకూలమైన ఎంపికలను నేను హైలైట్ చేశాను.",
        farmer: "మీరు వ్యవసాయ పథకాల గురించి అడుగుతున్నారని చూస్తున్నాను. PM-KISAN పథకం రైతులకు ఆర్థిక సహాయం అందిస్తుంది.",
        pan: "PAN కార్డ్ సంబంధిత ప్రశ్నలకు, మీ కోసం PAN కార్డ్ సేవలను హైలైట్ చేశాను.",
        voter: "వోటర్ ID సంబంధిత సేవలకు, హైలైట్ చేయబడిన వోటర్ రిజిస్ట్రేషన్ ఎంపికలను చూడండి.",
        aadhaar: "ఆధార్ కార్డ్ సేవలకు, నమోదు మరియు అప్‌డేట్‌లతో సహా సంబంధిత ఎంపికలను చూపించాను.",
        ration: "రేషన్ కార్డ్ సేవలకు, మీ కోసం ఆహార భద్రత పథకాలను హైలైట్ చేశాను.",
        health: "ఆరోగ్య బీమా కోసం, ₹5 లక్షల ఆరోగ్య రక్షణ అందించే ఆయుష్మాన్ భారత్ పథకాన్ని హైలైట్ చేశాను.",
        cooking: "వంట గ్యాస్ కనెక్షన్ కోసం, ఉచిత ఎల్పిజి కనెక్షన్ కోసం ఉజ్వలా యోజనాను హైలైట్ చేశాను.",
        business: "వ్యాపార రుణం కోసం, ₹10 లక్షల వరకు హామీ లేని రుణం అందించే ముద్రా యోజనాను హైలైట్ చేశాను.",
        banking: "బ్యాంకింగ్ సేవల కోసం, జీరో బ్యాలెన్స్ బ్యాంక్ ఖాతాల కోసం జన్ ధన్ యోజనాను హైలైట్ చేశాను."
      }
    };

    const currentResponses = responses[selectedLanguage as keyof typeof responses] || responses.en;

    // Determine which scheme to highlight and response to give
    let responseKey = 'default';
    let schemeToHighlight = null;

    if (lowerInput.includes('farm') || lowerInput.includes('किसान') || lowerInput.includes('कृषि') || 
        lowerInput.includes('விவசாய') || lowerInput.includes('రైతు') || lowerInput.includes('వ్యవసాయ')) {
      responseKey = 'farmer';
      schemeToHighlight = 'pm-kisan';
    } else if (lowerInput.includes('health') || lowerInput.includes('hospital') || lowerInput.includes('बीमा') || 
        lowerInput.includes('स्वास्थ्य') || lowerInput.includes('காப்பீடு') || lowerInput.includes('ஆரோக்கியம்') || 
        lowerInput.includes('బీమా') || lowerInput.includes('ఆరోగ్యం') || lowerInput.includes('ayushman')) {
      responseKey = 'health';
      schemeToHighlight = 'ayushman-bharat';
    } else if (lowerInput.includes('cooking') || lowerInput.includes('gas') || lowerInput.includes('lpg') || 
        lowerInput.includes('गैस') || lowerInput.includes('उज्ज्वला') || lowerInput.includes('எரிவாயு') || 
        lowerInput.includes('గ్యాస్') || lowerInput.includes('ujjwala')) {
      responseKey = 'cooking';
      schemeToHighlight = 'ujjwala-yojana';
    } else if (lowerInput.includes('business') || lowerInput.includes('loan') || lowerInput.includes('mudra') || 
        lowerInput.includes('व्यापार') || lowerInput.includes('ऋण') || lowerInput.includes('வணிகம்') || 
        lowerInput.includes('వ్యాపారం') || lowerInput.includes('రుణం')) {
      responseKey = 'business';
      schemeToHighlight = 'mudra-yojana';
    } else if (lowerInput.includes('bank') || lowerInput.includes('account') || lowerInput.includes('jan dhan') || 
        lowerInput.includes('बैंक') || lowerInput.includes('खाता') || lowerInput.includes('வங்கி') || 
        lowerInput.includes('బ్యాంక్') || lowerInput.includes('జన్ధన్')) {
      responseKey = 'banking';
      schemeToHighlight = 'jan-dhan-yojana';
    } else if (lowerInput.includes('pan') || lowerInput.includes('पैन')) {
      responseKey = 'pan';
      schemeToHighlight = 'pan-card';
    } else if (lowerInput.includes('voter') || lowerInput.includes('वोट') || lowerInput.includes('வாக்காளர்') || lowerInput.includes('వోటర్')) {
      responseKey = 'voter';
      schemeToHighlight = 'voter-id';
    } else if (lowerInput.includes('aadhaar') || lowerInput.includes('आधार') || lowerInput.includes('ஆதார்') || lowerInput.includes('ఆధార్')) {
      responseKey = 'aadhaar';
      schemeToHighlight = 'aadhaar';
    } else if (lowerInput.includes('ration') || lowerInput.includes('राशन') || lowerInput.includes('ரேஷன்') || lowerInput.includes('రేషన్')) {
      responseKey = 'ration';
      schemeToHighlight = 'ration-card';
    }

    if (schemeToHighlight) {
      setHighlightedSchemeId(schemeToHighlight);
      // Clear highlight after 10 seconds
      setTimeout(() => setHighlightedSchemeId(null), 10000);
    }

    return currentResponses[responseKey as keyof typeof currentResponses];
  };

  const handleVoiceInput = (transcript: string) => {
    const response = analyzeVoiceInput(transcript);
    speak(response, selectedLanguage);
  };

  const quickActions = [
    { icon: Search, label: t.searchSchemes, color: 'text-gov-blue' },
    { icon: FileText, label: t.applicationStatus, color: 'text-gov-orange' },
    { icon: Phone, label: t.helpline, color: 'text-gov-green' },
    { icon: Download, label: t.downloads, color: 'text-gov-purple' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gov-blue text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-lg">
              <Mic className="text-gov-blue text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{t.headerTitle}</h1>
              <p className="text-blue-200 text-sm">{t.headerSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="p-2 hover:bg-blue-600 rounded-lg transition-colors">
              <Settings className="text-white" />
            </Button>
            <Button variant="ghost" size="sm" className="p-2 hover:bg-blue-600 rounded-lg transition-colors">
              <HelpCircle className="text-white" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Language Selector */}
        <LanguageSelector 
          selectedLanguage={selectedLanguage}
          onLanguageChange={handleLanguageChange}
        />

        {/* Voice Interface */}
        <VoiceInterface 
          language={selectedLanguage}
          onVoiceInput={handleVoiceInput}
        />

        {/* User Profile */}
        <UserProfile language={selectedLanguage} />

        {/* Schemes Section */}
        <Card className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <FileText className="text-gov-blue text-xl" />
            <h3 className="text-xl font-semibold text-gray-800">{t.schemesTitle}</h3>
          </div>

          {/* Filters Component */}
          <SchemeFilters 
            language={selectedLanguage}
            schemes={schemes}
            onFilteredSchemesChange={setFilteredSchemes}
          />

          {/* Schemes Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-64 rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSchemes.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  language={selectedLanguage}
                  isHighlighted={highlightedSchemeId === scheme.id}
                />
              ))}
            </div>
          )}

          {/* Quick Actions */}
          <div className="mt-8 pt-6 border-t">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">{t.quickActions}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="p-4 h-auto flex flex-col items-center space-y-2 hover:bg-gray-50"
                >
                  <action.icon className={`text-xl ${action.color}`} />
                  <span className="text-sm font-medium text-gray-700">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="bg-gov-blue p-3 rounded-lg inline-block mb-3">
                <Mic className="text-white text-xl" />
              </div>
              <h4 className="font-semibold mb-2">Voice Support</h4>
              <p className="text-gray-300 text-sm">Speak in your preferred language and get instant help</p>
            </div>
            <div>
              <div className="bg-gov-orange p-3 rounded-lg inline-block mb-3">
                <Settings className="text-white text-xl" />
              </div>
              <h4 className="font-semibold mb-2">Data Security</h4>
              <p className="text-gray-300 text-sm">Your information is secure and protected with us</p>
            </div>
            <div>
              <div className="bg-gov-green p-3 rounded-lg inline-block mb-3">
                <HelpCircle className="text-white text-xl" />
              </div>
              <h4 className="font-semibold mb-2">24/7 Access</h4>
              <p className="text-gray-300 text-sm">Access government services anytime, anywhere</p>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-8 pt-6 text-center">
            <p className="text-gray-400 text-sm">© 2024 VoiceSathi - Government of India. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
