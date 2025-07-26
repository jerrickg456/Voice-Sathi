import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, User, Calendar, IndianRupee, FileText } from "lucide-react";
import { Link } from "wouter";
import type { Scheme } from "@shared/schema";
import { translations } from "@/lib/translations";

interface SchemeCardProps {
  scheme: Scheme;
  language: string;
  isHighlighted?: boolean;
}

const getSchemeColor = (category: string) => {
  const colors = {
    farmer: 'bg-green-100 text-green-800',
    general: 'bg-blue-100 text-blue-800',
    bpl: 'bg-purple-100 text-purple-800',
    default: 'bg-gray-100 text-gray-800'
  };
  return colors[category as keyof typeof colors] || colors.default;
};

const getStatusBadge = (scheme: Scheme, language: string) => {
  const t = translations[language] || translations.en;
  
  if (scheme.category === 'farmer') {
    return <Badge className="bg-yellow-100 text-yellow-800">{t.speciallyEligible}</Badge>;
  }
  return <Badge className="bg-blue-100 text-blue-800">{t.essentialService}</Badge>;
};

export default function SchemeCard({ scheme, language, isHighlighted = false }: SchemeCardProps) {
  const t = translations[language] || translations.en;

  return (
    <Card className={`p-5 hover:shadow-lg transition-shadow cursor-pointer ${
      isHighlighted ? 'ring-2 ring-gov-blue bg-blue-50' : ''
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 rounded-lg ${getSchemeColor(scheme.category)}`}>
          <div className="w-3 h-3 rounded-full bg-current"></div>
        </div>
        {getStatusBadge(scheme, language)}
      </div>
      
      <h4 className="font-semibold text-gray-800 mb-2">{scheme.title}</h4>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{scheme.description}</p>
      
      <div className="space-y-2 text-xs text-gray-500 mb-4">
        <div className="flex items-center space-x-2">
          <User className="w-3 h-3" />
          <span>Target: {scheme.targetGroup}</span>
        </div>
        {scheme.ageRange && (
          <div className="flex items-center space-x-2">
            <Calendar className="w-3 h-3" />
            <span>{t.age}: {scheme.ageRange}</span>
          </div>
        )}
        {scheme.maxIncome && (
          <div className="flex items-center space-x-2">
            <IndianRupee className="w-3 h-3" />
            <span>{t.maxIncome}: ₹{scheme.maxIncome.toLocaleString()}</span>
          </div>
        )}
        <div className="flex items-center space-x-2">
          <FileText className="w-3 h-3" />
          <span>{t.documents}: {scheme.documentsRequired} required</span>
        </div>
      </div>
      
      <div className="border-t pt-3">
        <p className="text-xs text-gray-600 mb-3">
          <strong>{t.benefits}:</strong> {scheme.benefits[0]}
        </p>
        <Link href={`/scheme/${scheme.id}`}>
          <Button className="w-full bg-gov-blue text-white hover:bg-blue-600 transition-colors text-sm font-medium">
            <Eye className="w-4 h-4 mr-2" />
            {t.viewDetails}
          </Button>
        </Link>
      </div>
    </Card>
  );
}
