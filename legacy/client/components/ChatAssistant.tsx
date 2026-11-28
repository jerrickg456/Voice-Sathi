import { useState, useRef, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  MessageCircle, X, Send, Mic, MicOff, Bot, User, 
  Loader2, Minimize2, Maximize2, Volume2
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { translations, LanguageKey } from '@/lib/translations';
import { useSpeech } from '@/hooks/use-speech';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  isLoading?: boolean;
}

// AI responses based on user queries
const AI_RESPONSES: Record<string, string[]> = {
  greeting: [
    "Hello! I'm your VoiceSathi assistant. How can I help you find government schemes today?",
    "Namaste! I'm here to help you discover government schemes that match your needs.",
    "Welcome! Ask me anything about government schemes, eligibility, or application processes."
  ],
  schemes: [
    "I can help you find schemes based on your category, occupation, or specific needs. Try asking about 'farmer schemes', 'health insurance', or 'housing schemes'.",
    "We have schemes for farmers, students, women, senior citizens, and many more. What category interests you?",
    "Popular schemes include PM-KISAN for farmers, Ayushman Bharat for health, and PMAY for housing. Would you like details on any?"
  ],
  eligibility: [
    "Eligibility varies by scheme. Generally, you'll need documents like Aadhaar card, income certificate, and category certificate. Which scheme's eligibility would you like to know?",
    "To check eligibility, I need to know your age, occupation, annual income, and category. You can update your profile for personalized recommendations.",
    "Most schemes require you to be an Indian citizen. Additional criteria depend on the specific scheme."
  ],
  documents: [
    "Common documents required are: Aadhaar Card, PAN Card, Bank Account Details, Income Certificate, and Passport-size Photos. Some schemes may need additional documents.",
    "You can store your documents securely in the Document Vault feature in your dashboard.",
    "For identity proof, you can use Aadhaar, Voter ID, Passport, or Driving License."
  ],
  application: [
    "To apply for a scheme, go to the scheme details page and click 'Apply Online'. You'll be guided through the process or redirected to the official portal.",
    "You can track your applications from the Dashboard. Each application gets a unique tracking ID.",
    "Most applications take 15-45 days to process. You'll receive notifications about status updates."
  ],
  help: [
    "I can help you with: Finding schemes, Checking eligibility, Understanding documents needed, Application process, and Tracking applications.",
    "You can also visit our Help & FAQ section for detailed guides and tutorials.",
    "For complex queries, contact our helpline at 1800-XXX-XXXX (24/7)."
  ],
  default: [
    "I understand you're asking about government schemes. Could you be more specific? For example, ask about 'pension schemes' or 'education loans'.",
    "I'm still learning! Try asking about specific schemes, eligibility criteria, or required documents.",
    "Let me help you better. Try questions like 'What schemes are available for farmers?' or 'How do I apply for Ayushman Bharat?'"
  ]
};

const getAIResponse = (query: string): string => {
  const lowerQuery = query.toLowerCase();
  
  if (lowerQuery.match(/hello|hi|namaste|hey|good (morning|afternoon|evening)/)) {
    return AI_RESPONSES.greeting[Math.floor(Math.random() * AI_RESPONSES.greeting.length)];
  }
  
  if (lowerQuery.match(/scheme|yojana|benefit|welfare|subsidy/)) {
    return AI_RESPONSES.schemes[Math.floor(Math.random() * AI_RESPONSES.schemes.length)];
  }
  
  if (lowerQuery.match(/eligible|eligibility|qualify|criteria|who can/)) {
    return AI_RESPONSES.eligibility[Math.floor(Math.random() * AI_RESPONSES.eligibility.length)];
  }
  
  if (lowerQuery.match(/document|paper|proof|certificate|aadhaar|pan|id/)) {
    return AI_RESPONSES.documents[Math.floor(Math.random() * AI_RESPONSES.documents.length)];
  }
  
  if (lowerQuery.match(/apply|application|register|how to|process|submit/)) {
    return AI_RESPONSES.application[Math.floor(Math.random() * AI_RESPONSES.application.length)];
  }
  
  if (lowerQuery.match(/help|support|assist|what can you/)) {
    return AI_RESPONSES.help[Math.floor(Math.random() * AI_RESPONSES.help.length)];
  }
  
  // Specific scheme responses
  if (lowerQuery.match(/pm.?kisan|farmer|kisan|agriculture|खेती|விவசாயி|రైతు/)) {
    return "PM-KISAN provides ₹6,000 per year to farming families in three installments. Eligibility: Land-holding farmers with valid Aadhaar and bank account. Would you like me to show you the full details?";
  }
  
  if (lowerQuery.match(/ayushman|health|medical|hospital|insurance|pmjay/)) {
    return "Ayushman Bharat provides health cover of ₹5 lakh per family per year for hospitalization. It covers 10.74 crore poor families. Check your eligibility at pmjay.gov.in.";
  }
  
  if (lowerQuery.match(/house|home|awas|pmay|housing/)) {
    return "Pradhan Mantri Awas Yojana provides affordable housing. Benefits include financial assistance up to ₹2.67 lakh for EWS/LIG categories. Interest subsidy on home loans is also available.";
  }
  
  if (lowerQuery.match(/pension|old age|senior|vridha/)) {
    return "For senior citizens, we have National Social Assistance Programme (NSAP) providing pension of ₹200-500 per month. Atal Pension Yojana is available for workers aged 18-40.";
  }
  
  if (lowerQuery.match(/education|student|scholarship|study|college|school/)) {
    return "Education schemes include: PM Vidya Lakshmi for education loans, Post-Matric Scholarships for SC/ST/OBC students, and PMKVY for skill development. Which one interests you?";
  }
  
  if (lowerQuery.match(/job|employment|work|rozgar|nrega|mgnrega/)) {
    return "MGNREGA guarantees 100 days of wage employment per year for rural households. Skill India (PMKVY) provides free training and placement assistance for youth.";
  }
  
  if (lowerQuery.match(/women|mahila|lady|ladies|female/)) {
    return "Schemes for women include: Beti Bachao Beti Padhao (education), PM Ujjwala Yojana (free LPG), Sukanya Samriddhi Yojana (savings), and Stand-Up India (business loans).";
  }
  
  if (lowerQuery.match(/loan|mudra|business|startup|entrepreneur/)) {
    return "PM MUDRA Yojana provides collateral-free loans up to ₹10 lakh for small businesses. Categories: Shishu (up to ₹50,000), Kishor (₹50,000-5 lakh), Tarun (₹5-10 lakh).";
  }
  
  return AI_RESPONSES.default[Math.floor(Math.random() * AI_RESPONSES.default.length)];
};

interface ChatAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ChatAssistant({ isOpen, onClose }: ChatAssistantProps) {
  const { language } = useLanguage();
  const { speak, isListening, startListening, stopListening, transcript, resetTranscript, isSupported } = useSpeech(language);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hello! I'm your VoiceSathi Assistant. I can help you find government schemes, check eligibility, and guide you through applications. How can I assist you today?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle voice transcript
  useEffect(() => {
    if (transcript && !isListening) {
      setInputValue(transcript);
      handleSendMessage(transcript);
      resetTranscript();
    }
  }, [transcript, isListening]);

  const handleSendMessage = async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Show typing indicator
    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1000));

    // Get AI response
    const response = getAIResponse(messageText);

    // Add bot message
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'bot',
      content: response,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, botMessage]);
    setIsTyping(false);

    // Speak the response
    speak(response, language as LanguageKey);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${isMinimized ? 'w-72' : 'w-96'}`}>
      <Card className="shadow-2xl overflow-hidden border-2 border-gov-blue">
        {/* Header */}
        <div className="bg-gov-blue text-white p-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Avatar className="w-8 h-8 bg-white">
              <AvatarFallback className="bg-gov-orange text-white">
                <Bot className="w-4 h-4" />
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm">VoiceSathi Assistant</p>
              <p className="text-xs text-blue-200">Online • AI Powered</p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-blue-600 p-1 h-8 w-8"
              onClick={() => setIsMinimized(!isMinimized)}
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-blue-600 p-1 h-8 w-8"
              onClick={onClose}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        {!isMinimized && (
          <>
            <ScrollArea className="h-80 p-4 bg-gray-50">
              <div className="space-y-4">
                {messages.map(message => (
                  <div 
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-2 max-w-[85%] ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <Avatar className="w-7 h-7 flex-shrink-0">
                        <AvatarFallback className={message.type === 'user' ? 'bg-gov-blue text-white' : 'bg-gov-orange text-white'}>
                          {message.type === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                        </AvatarFallback>
                      </Avatar>
                      <div 
                        className={`rounded-lg p-3 text-sm ${
                          message.type === 'user' 
                            ? 'bg-gov-blue text-white rounded-tr-none' 
                            : 'bg-white border shadow-sm rounded-tl-none'
                        }`}
                      >
                        <p>{message.content}</p>
                        <p className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Typing indicator */}
                {isTyping && (
                  <div className="flex items-start space-x-2">
                    <Avatar className="w-7 h-7">
                      <AvatarFallback className="bg-gov-orange text-white">
                        <Bot className="w-3 h-3" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-white border shadow-sm rounded-lg rounded-tl-none p-3">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-3 bg-white border-t">
              <div className="flex items-center space-x-2">
                <Input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1"
                  disabled={isTyping}
                />
                {isSupported && (
                  <Button
                    variant={isListening ? "destructive" : "outline"}
                    size="icon"
                    onClick={toggleVoice}
                    disabled={isTyping}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                )}
                <Button
                  size="icon"
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isTyping}
                  className="bg-gov-blue hover:bg-blue-700"
                >
                  {isTyping ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
              
              {/* Quick Actions */}
              <div className="flex flex-wrap gap-1 mt-2">
                {['Find schemes', 'Check eligibility', 'Required documents'].map(action => (
                  <Button
                    key={action}
                    variant="outline"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => {
                      setInputValue(action);
                      handleSendMessage(action);
                    }}
                    disabled={isTyping}
                  >
                    {action}
                  </Button>
                ))}
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

// Floating Chat Button Component
export function ChatButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      onClick={onClick}
      className="fixed bottom-4 right-4 z-40 w-14 h-14 rounded-full shadow-lg bg-gov-orange hover:bg-orange-600 text-white"
    >
      <MessageCircle className="w-6 h-6" />
    </Button>
  );
}
