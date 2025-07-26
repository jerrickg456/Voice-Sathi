import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Download, Gift, UserCheck, FileText, ClipboardList, Globe, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Scheme } from "@shared/schema";

export default function SchemeDetail() {
  const { id } = useParams();
  
  const { data: scheme, isLoading, error } = useQuery<Scheme>({
    queryKey: ['/api/schemes', id],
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
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Scheme Not Found</h1>
          <p className="text-gray-600 mb-6">The requested scheme could not be found.</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const getSchemeColor = (category: string) => {
    const colors = {
      farmer: 'bg-green-500',
      general: 'bg-blue-500',
      bpl: 'bg-purple-500',
      default: 'bg-gray-500'
    };
    return colors[category as keyof typeof colors] || colors.default;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gov-blue text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-white hover:bg-blue-600">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{scheme.title}</h1>
              <p className="text-blue-200">{scheme.type}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="space-y-6">
          {/* Overview */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-4 h-4 rounded-full ${getSchemeColor(scheme.category)}`}></div>
                <Badge variant="secondary" className="capitalize">{scheme.category}</Badge>
                <Badge className="bg-blue-100 text-blue-800">{scheme.type}</Badge>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-3">{scheme.title}</h2>
            <p className="text-gray-700 leading-relaxed">{scheme.description}</p>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Benefits */}
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Gift className="text-gov-green text-xl" />
                <h3 className="text-xl font-semibold text-gray-800">Benefits</h3>
              </div>
              <ul className="space-y-3">
                {scheme.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-gov-green rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Eligibility */}
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <UserCheck className="text-gov-orange text-xl" />
                <h3 className="text-xl font-semibold text-gray-800">Eligibility Criteria</h3>
              </div>
              <ul className="space-y-3">
                {scheme.eligibility.map((criteria, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-gov-orange rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-700">{criteria}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Required Documents */}
          <Card className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <FileText className="text-gov-purple text-xl" />
              <h3 className="text-xl font-semibold text-gray-800">Required Documents</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scheme.documents.map((doc, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <FileText className="text-gov-purple text-sm" />
                  <span className="text-gray-700 text-sm">{doc}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Application Process */}
          <Card className="p-6">
            <div className="flex items-center space-x-3 mb-4">
              <ClipboardList className="text-gov-blue text-xl" />
              <h3 className="text-xl font-semibold text-gray-800">Application Process</h3>
            </div>
            <div className="space-y-4">
              {scheme.applicationProcess.map((step, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="bg-gov-blue text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {index + 1}
                  </div>
                  <p className="text-gray-700 pt-1">{step}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Globe className="text-gov-blue text-xl" />
                <h3 className="text-lg font-semibold text-gray-800">Official Website</h3>
              </div>
              <a 
                href={scheme.officialWebsite || '#'} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline break-words"
              >
                {scheme.officialWebsite}
              </a>
            </Card>

            <Card className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Phone className="text-gov-green text-xl" />
                <h3 className="text-lg font-semibold text-gray-800">Helpline</h3>
              </div>
              <a 
                href={`tel:${scheme.helpline}`}
                className="text-green-600 hover:underline font-mono text-lg"
              >
                {scheme.helpline}
              </a>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button className="flex-1 bg-gov-blue hover:bg-blue-600 text-white py-4">
              <ExternalLink className="w-5 h-5 mr-2" />
              Apply Online
            </Button>
            <Button variant="outline" className="flex-1 py-4">
              <Download className="w-5 h-5 mr-2" />
              Download Form
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
