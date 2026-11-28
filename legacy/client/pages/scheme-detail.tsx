import { useParams, Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Download, Gift, UserCheck, FileText, ClipboardList, Globe, Phone, BookmarkIcon, BookmarkCheck, PlayCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Scheme } from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";
import { translations } from "@/lib/translations";
import { useAuth } from "@/contexts/AuthContext";
import { useBookmarks } from "@/contexts/BookmarkContext";
import { useApplications } from "@/contexts/ApplicationContext";
import { toast } from "@/components/ui/use-toast";

// Define a type for our language keys for type safety
type LanguageKey = keyof Scheme['title'];

export default function SchemeDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { language: selectedLanguage } = useLanguage();
  const { isAuthenticated } = useAuth();
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks();
  const { addApplication, getApplicationByScheme } = useApplications();
  const t = translations[selectedLanguage] || translations.en;

  const existingApplication = id ? getApplicationByScheme(id) : undefined;
  const bookmarked = id ? isBookmarked(id) : false;

  const handleBookmark = () => {
    if (!isAuthenticated) {
      toast({ title: "Login Required", description: "Please login to save schemes", variant: "destructive" });
      setLocation('/login');
      return;
    }
    if (id) {
      if (bookmarked) {
        removeBookmark(id);
        toast({ title: "Removed", description: "Scheme removed from saved list" });
      } else {
        addBookmark(id);
        toast({ title: "Saved!", description: "Scheme added to your saved list" });
      }
    }
  };

  const handleApply = (schemeName: string) => {
    if (!isAuthenticated) {
      toast({ title: "Login Required", description: "Please login to apply for schemes", variant: "destructive" });
      setLocation('/login');
      return;
    }
    if (id && !existingApplication) {
      const application = addApplication(id, schemeName);
      toast({ 
        title: "Application Started!", 
        description: `Tracking ID: ${application.trackingId}. Go to Dashboard to complete.`
      });
      setLocation('/dashboard');
    }
  };

  const { data: scheme, isLoading, error } = useQuery<Scheme>({
    queryKey: ['scheme', id],
    queryFn: async () => {
      const response = await fetch(`/api/schemes/${id}`);
      if (!response.ok) {
        throw new Error(`Scheme with ID ${id} not found`);
      }
      return response.json();
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gov-blue"></div>
      </div>
    );
  }

  if (error || !scheme) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{t.schemesTitle} Not Found</h1> {/* Use translation */}
          <p className="text-gray-600 mb-6">{t.noSchemesFound || "The requested scheme could not be found."}</p> {/* Use translation */}
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t.backToHome || "Back to Home"} {/* Use translation */}
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  // --- UPDATED: Select the text based on the selectedLanguage from context ---
  const langKey: LanguageKey = selectedLanguage as LanguageKey; // Cast to LanguageKey
  
  // Safely access translated properties, falling back to English if missing
  const title = scheme.title[langKey] || scheme.title.en;
  const type = scheme.type[langKey] || scheme.type.en;
  const description = scheme.description[langKey] || scheme.description.en;
  const benefits = scheme.benefits[langKey] || scheme.benefits.en;
  const eligibility = scheme.eligibility[langKey] || scheme.eligibility.en;
  const documents = scheme.documents[langKey] || scheme.documents.en;
  const applicationProcess = scheme.applicationProcess[langKey] || scheme.applicationProcess.en;


  const getSchemeColor = (category: string) => {
    const colors = {
      farmer: 'bg-green-500', general: 'bg-blue-500', bpl: 'bg-purple-500', default: 'bg-gray-500'
    };
    return colors[category as keyof typeof colors] || colors.default;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gov-blue text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:bg-blue-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.back || "Back"} {/* Use translation */}
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{title}</h1>
              <p className="text-blue-200">{type}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full ${getSchemeColor(scheme.category)}`}></div>
                <Badge variant="secondary" className="capitalize">{scheme.category}</Badge>
                <Badge className="bg-blue-100 text-blue-800">{type}</Badge>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">{title}</h2>
            <p className="text-gray-700 leading-relaxed">{description}</p>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Gift className="text-gov-green text-xl" />
                <h3 className="text-xl font-semibold text-gray-800">{t.benefitsTitle || "Benefits"}</h3> {/* Use translation */}
              </div>
              <ul className="space-y-3">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-gov-green rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <UserCheck className="text-gov-orange text-xl" />
                <h3 className="text-xl font-semibold text-gray-800">{t.eligibilityCriteria || "Eligibility Criteria"}</h3> {/* Use translation */}
              </div>
              <ul className="space-y-3">
                {eligibility.map((criteria, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-gov-orange rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{criteria}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <FileText className="text-gov-purple text-xl" />
              <h3 className="text-xl font-semibold text-gray-800">{t.requiredDocuments || "Required Documents"}</h3> {/* Use translation */}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((doc, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <FileText className="text-gov-purple text-sm" />
                  <span className="text-gray-700 text-sm">{doc}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <ClipboardList className="text-gov-blue text-xl" />
              <h3 className="text-xl font-semibold text-gray-800">{t.applicationProcessTitle || "Application Process"}</h3> {/* Use translation */}
            </div>
            <div className="space-y-4">
              {applicationProcess.map((step, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="bg-gov-blue text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </div>
                  <p className="text-gray-700 pt-1">{step}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Globe className="text-gov-blue text-xl" />
                <h3 className="text-lg font-semibold text-gray-800">{t.officialWebsite || "Official Website"}</h3> {/* Use translation */}
              </div>
              <a href={scheme.officialWebsite || '#'} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-words">
                {scheme.officialWebsite}
              </a>
            </Card>

            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Phone className="text-gov-green text-xl" />
                <h3 className="text-lg font-semibold text-gray-800">{t.helpline || "Helpline"}</h3> {/* Use translation */}
              </div>
              <a href={`tel:${scheme.helpline}`} className="text-green-600 hover:underline font-mono text-lg">
                {scheme.helpline}
              </a>
            </Card>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            {existingApplication ? (
              <Button 
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4"
                onClick={() => setLocation('/dashboard')}
              >
                <CheckCircle2 className="w-5 h-5 mr-2" />
                Application Started - View in Dashboard
              </Button>
            ) : (
              <Button 
                className="flex-1 bg-gov-blue hover:bg-blue-600 text-white py-4"
                onClick={() => handleApply(title)}
              >
                <PlayCircle className="w-5 h-5 mr-2" />
                {t.applyOnline || "Apply Now"}
              </Button>
            )}
            <Button 
              variant={bookmarked ? "default" : "outline"}
              className={`flex-1 py-4 ${bookmarked ? 'bg-gov-orange hover:bg-orange-600 text-white' : ''}`}
              onClick={handleBookmark}
            >
              {bookmarked ? (
                <>
                  <BookmarkCheck className="w-5 h-5 mr-2" />
                  Saved
                </>
              ) : (
                <>
                  <BookmarkIcon className="w-5 h-5 mr-2" />
                  Save Scheme
                </>
              )}
            </Button>
          </div>

          {scheme.officialWebsite && (
            <div className="text-center">
              <a 
                href={scheme.officialWebsite} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gov-blue hover:underline flex items-center justify-center"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit Official Website
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}