import { useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Mic, Home, Search, HelpCircle, MessageCircle, Phone, Mail, 
  FileText, BookOpen, Video, ChevronRight, ExternalLink,
  Clock, CheckCircle2, Users, Globe
} from 'lucide-react';

const FAQ_CATEGORIES = [
  { id: 'general', label: 'General', icon: HelpCircle },
  { id: 'account', label: 'Account', icon: Users },
  { id: 'schemes', label: 'Schemes', icon: FileText },
  { id: 'applications', label: 'Applications', icon: Clock },
  { id: 'technical', label: 'Technical', icon: Globe }
];

const FAQS = {
  general: [
    {
      q: "What is VoiceSathi?",
      a: "VoiceSathi is a voice-enabled platform that helps Indian citizens discover and apply for government schemes. You can search for schemes using voice commands in multiple languages including Hindi, English, Tamil, and Telugu."
    },
    {
      q: "Is VoiceSathi free to use?",
      a: "Yes, VoiceSathi is completely free to use. It is designed to help citizens easily access information about government welfare schemes without any cost."
    },
    {
      q: "What languages are supported?",
      a: "VoiceSathi currently supports English, Hindi (हिंदी), Tamil (தமிழ்), and Telugu (తెలుగు). We are working on adding more regional languages soon."
    },
    {
      q: "How accurate is the scheme information?",
      a: "We regularly update our database with information from official government sources. However, we recommend verifying details on official government portals before applying."
    }
  ],
  account: [
    {
      q: "How do I create an account?",
      a: "Click on 'Sign Up' or 'Register' on the login page. Enter your username, email, and password. You can also use demo credentials to explore the platform."
    },
    {
      q: "I forgot my password. What should I do?",
      a: "Click on 'Forgot Password' on the login page. Enter your registered email address, and we'll send you a password reset link."
    },
    {
      q: "How do I update my profile?",
      a: "Go to your Dashboard and click on your profile section. You can update your occupation, category, and other details to get better scheme recommendations."
    },
    {
      q: "Is my data safe?",
      a: "Yes, we take data security seriously. Your personal information is encrypted and stored securely. We do not share your data with third parties."
    }
  ],
  schemes: [
    {
      q: "How do I find schemes relevant to me?",
      a: "Use the voice search feature or browse by category. Update your profile with your occupation and category to get personalized recommendations."
    },
    {
      q: "What documents are typically required?",
      a: "Common documents include Aadhaar Card, PAN Card, Income Certificate, Caste Certificate, and Bank Account details. Each scheme has specific requirements listed in its details."
    },
    {
      q: "How do I bookmark a scheme?",
      a: "Click the bookmark icon on any scheme card. Bookmarked schemes are saved to your dashboard for easy access later."
    },
    {
      q: "Can I compare multiple schemes?",
      a: "You can bookmark multiple schemes and view them in your dashboard. Compare their benefits, eligibility criteria, and documents required."
    }
  ],
  applications: [
    {
      q: "How do I apply for a scheme?",
      a: "View the scheme details and click 'Apply Online'. You'll be redirected to the official government portal or guided through our application process."
    },
    {
      q: "How do I track my application?",
      a: "Go to your Dashboard and click on 'My Applications'. You can see the status of all your applications and tracking IDs."
    },
    {
      q: "What do different application statuses mean?",
      a: "Draft: Not submitted yet. Submitted: Under initial review. Under Review: Being processed. Approved: Application successful. Rejected: Application not approved. Pending Documents: Additional documents needed."
    },
    {
      q: "How long does processing take?",
      a: "Processing times vary by scheme, typically 15-45 days. Check the scheme details for estimated processing times."
    }
  ],
  technical: [
    {
      q: "Voice search is not working. What should I do?",
      a: "Ensure your browser has microphone permissions enabled. VoiceSathi works best on Chrome, Firefox, and Safari. Check your internet connection as well."
    },
    {
      q: "The website is loading slowly. What can I do?",
      a: "Try clearing your browser cache, checking your internet connection, or using a different browser. If issues persist, contact support."
    },
    {
      q: "Can I use VoiceSathi on mobile?",
      a: "Yes, VoiceSathi is fully responsive and works on mobile browsers. We recommend using Chrome for the best experience."
    },
    {
      q: "How do I enable notifications?",
      a: "Allow notifications when prompted by your browser. You can manage notification preferences in your account settings."
    }
  ]
};

const TUTORIALS = [
  {
    title: "Getting Started with VoiceSathi",
    description: "Learn the basics of using VoiceSathi to find government schemes",
    duration: "5 min",
    type: "video"
  },
  {
    title: "Using Voice Search",
    description: "How to effectively use voice commands in multiple languages",
    duration: "3 min",
    type: "video"
  },
  {
    title: "Applying for Schemes",
    description: "Step-by-step guide to apply for government schemes",
    duration: "7 min",
    type: "article"
  },
  {
    title: "Document Vault Guide",
    description: "Securely store and manage your documents",
    duration: "4 min",
    type: "article"
  },
  {
    title: "Tracking Applications",
    description: "Monitor the status of your scheme applications",
    duration: "3 min",
    type: "video"
  },
  {
    title: "Profile Optimization",
    description: "Get better scheme recommendations with an optimized profile",
    duration: "5 min",
    type: "article"
  }
];

export default function Help() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('general');

  const filteredFaqs = FAQS[activeCategory as keyof typeof FAQS].filter(faq =>
    faq.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gov-blue text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setLocation('/')}>
            <div className="bg-white p-2 rounded-lg">
              <Mic className="text-gov-blue w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold">VoiceSathi</h1>
              <p className="text-blue-200 text-xs">Help & Support</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="text-white hover:bg-blue-600"
            onClick={() => setLocation('/')}
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-gov-blue to-blue-600 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">How can we help you?</h1>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Find answers to common questions or get in touch with our support team
          </p>
          
          {/* Search */}
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              className="w-full pl-12 pr-4 py-3 text-gray-900 rounded-lg"
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer text-center p-6" onClick={() => setLocation('/dashboard')}>
            <FileText className="w-8 h-8 text-gov-blue mx-auto mb-2" />
            <p className="font-medium">My Dashboard</p>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer text-center p-6" onClick={() => setLocation('/')}>
            <Search className="w-8 h-8 text-gov-orange mx-auto mb-2" />
            <p className="font-medium">Find Schemes</p>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer text-center p-6">
            <Phone className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="font-medium">Call Helpline</p>
            <p className="text-sm text-gray-500">1800-XXX-XXXX</p>
          </Card>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer text-center p-6">
            <MessageCircle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="font-medium">Live Chat</p>
            <p className="text-sm text-gray-500">Available 24/7</p>
          </Card>
        </div>

        <Tabs defaultValue="faq" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
            <TabsTrigger value="faq">FAQs</TabsTrigger>
            <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
            <TabsTrigger value="contact">Contact Us</TabsTrigger>
          </TabsList>

          {/* FAQs Tab */}
          <TabsContent value="faq">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Category Sidebar */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Categories</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {FAQ_CATEGORIES.map(cat => (
                      <Button
                        key={cat.id}
                        variant={activeCategory === cat.id ? 'secondary' : 'ghost'}
                        className="w-full justify-start"
                        onClick={() => setActiveCategory(cat.id)}
                      >
                        <cat.icon className="w-4 h-4 mr-2" />
                        {cat.label}
                      </Button>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* FAQ Content */}
              <div className="lg:col-span-3">
                <Card>
                  <CardHeader>
                    <CardTitle>{FAQ_CATEGORIES.find(c => c.id === activeCategory)?.label} FAQs</CardTitle>
                    <CardDescription>{filteredFaqs.length} questions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      {filteredFaqs.map((faq, index) => (
                        <AccordionItem key={index} value={`item-${index}`}>
                          <AccordionTrigger className="text-left">
                            {faq.q}
                          </AccordionTrigger>
                          <AccordionContent className="text-gray-600">
                            {faq.a}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Tutorials Tab */}
          <TabsContent value="tutorials">
            <Card>
              <CardHeader>
                <CardTitle>Tutorials & Guides</CardTitle>
                <CardDescription>Learn how to use VoiceSathi effectively</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {TUTORIALS.map((tutorial, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className={`p-3 rounded-lg ${tutorial.type === 'video' ? 'bg-red-100' : 'bg-blue-100'}`}>
                            {tutorial.type === 'video' ? (
                              <Video className={`w-6 h-6 ${tutorial.type === 'video' ? 'text-red-600' : 'text-blue-600'}`} />
                            ) : (
                              <BookOpen className="w-6 h-6 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold">{tutorial.title}</h4>
                            <p className="text-sm text-gray-500 mt-1">{tutorial.description}</p>
                            <div className="flex items-center mt-3 text-sm text-gray-400">
                              <Clock className="w-4 h-4 mr-1" />
                              {tutorial.duration}
                              <Badge variant="outline" className="ml-2">
                                {tutorial.type}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Tab */}
          <TabsContent value="contact">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>Reach out to us through any of these channels</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-100 p-3 rounded-full">
                      <Phone className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Toll-Free Helpline</p>
                      <p className="text-gray-600">1800-XXX-XXXX</p>
                      <p className="text-sm text-gray-400">Available 24/7</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <Mail className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Email Support</p>
                      <p className="text-gray-600">support@voicesathi.gov.in</p>
                      <p className="text-sm text-gray-400">Response within 24 hours</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="bg-purple-100 p-3 rounded-full">
                      <MessageCircle className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Live Chat</p>
                      <p className="text-gray-600">Chat with our support team</p>
                      <Button variant="link" className="p-0 h-auto text-gov-blue">
                        Start Chat <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Send us a Message</CardTitle>
                  <CardDescription>We'll get back to you as soon as possible</CardDescription>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Name</label>
                        <Input placeholder="Your name" />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Email</label>
                        <Input type="email" placeholder="Your email" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Subject</label>
                      <Input placeholder="How can we help?" />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Message</label>
                      <textarea 
                        className="w-full min-h-[120px] px-3 py-2 border rounded-md resize-none"
                        placeholder="Describe your issue or question..."
                      />
                    </div>
                    <Button className="w-full bg-gov-blue hover:bg-blue-700">
                      Send Message
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Additional Resources */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Additional Resources</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <a href="https://services.india.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <ExternalLink className="w-5 h-5 text-gov-blue mr-3" />
                    <div>
                      <p className="font-medium">National Portal of India</p>
                      <p className="text-sm text-gray-500">Official government services</p>
                    </div>
                  </a>
                  <a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <ExternalLink className="w-5 h-5 text-gov-blue mr-3" />
                    <div>
                      <p className="font-medium">MyScheme Portal</p>
                      <p className="text-sm text-gray-500">Government scheme finder</p>
                    </div>
                  </a>
                  <a href="https://www.digilocker.gov.in" target="_blank" rel="noopener noreferrer" className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <ExternalLink className="w-5 h-5 text-gov-blue mr-3" />
                    <div>
                      <p className="font-medium">DigiLocker</p>
                      <p className="text-sm text-gray-500">Digital document storage</p>
                    </div>
                  </a>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm">© 2024 VoiceSathi - Government Schemes Voice Assistant</p>
        </div>
      </footer>
    </div>
  );
}
