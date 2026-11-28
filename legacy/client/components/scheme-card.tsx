import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, User, Calendar, IndianRupee, FileText, BookmarkIcon, BookmarkCheck } from "lucide-react";
import { Link } from "wouter";
import type { Scheme } from "@shared/schema";
import { translations } from "@/lib/translations";
import { useBookmarks } from "@/contexts/BookmarkContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/components/ui/use-toast";

// Define a type for our language keys for type safety
type LanguageKey = keyof Scheme['title'];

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
  const langKey = language as LanguageKey;
  const { isAuthenticated } = useAuth();
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks();

  const title = scheme.title[langKey] || scheme.title.en;
  const description = scheme.description[langKey] || scheme.description.en;
  const benefits = scheme.benefits[langKey] || scheme.benefits.en;

  const bookmarked = isBookmarked(scheme.id);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to save schemes",
        variant: "destructive"
      });
      return;
    }

    if (bookmarked) {
      removeBookmark(scheme.id);
      toast({
        title: "Removed from Saved",
        description: `${title} has been removed from your saved schemes`
      });
    } else {
      addBookmark(scheme.id);
      toast({
        title: "Saved!",
        description: `${title} has been added to your saved schemes`
      });
    }
  };

  return (
    <Card
      className={`overflow-hidden hover:shadow-lg transition-shadow cursor-pointer flex flex-col bg-white relative ${
        isHighlighted ? 'ring-2 ring-gov-blue' : ''
      }`}
    >
      {/* --- Improved image placement and style --- */}
      <div className="relative w-full h-36 bg-white border-b border-gray-300 flex items-center justify-center" style={{background: '#f5f5f5'}}>
        {(scheme.image && scheme.image.trim() !== "") ? (
          <img
            src={scheme.image}
            alt={title}
            className="w-full h-36 object-cover border border-gray-200"
            style={{background: '#e0e0e0'}}
            onError={e => { e.currentTarget.src = 'https://via.placeholder.com/400x144?text=No+Image'; }}
          />
        ) : (
          <img
            src="https://via.placeholder.com/400x144?text=No+Image"
            alt="No image available"
            className="w-full h-36 object-cover border border-gray-200"
            style={{background: '#e0e0e0'}}
          />
        )}
        {/* Overlay category badge on image, with higher z-index */}
        <div className="absolute top-2 left-2 z-10">
          <Badge className={`capitalize text-xs px-3 py-1 shadow ${getSchemeColor(scheme.category)}`}>{scheme.category}</Badge>
        </div>
        {/* Bookmark button */}
        <button
          onClick={handleBookmarkClick}
          className={`absolute top-2 right-2 z-10 p-2 rounded-full shadow transition-all ${
            bookmarked 
              ? 'bg-gov-orange text-white hover:bg-orange-600' 
              : 'bg-white/90 text-gray-600 hover:bg-white hover:text-gov-orange'
          }`}
        >
          {bookmarked ? (
            <BookmarkCheck className="w-4 h-4" />
          ) : (
            <BookmarkIcon className="w-4 h-4" />
          )}
        </button>
      </div>
      {/* --- Main content --- */}
      <div className="p-5 flex-grow flex flex-col">
        <div className="flex items-start justify-between mb-3">
          {/* Status badge (e.g. essential/farmer) */}
          {getStatusBadge(scheme, language)}
        </div>
        <h4 className="font-semibold text-gray-800 mb-2 line-clamp-1">{title}</h4>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{description}</p>
        <div className="space-y-2 text-xs text-gray-500 mb-4 flex-grow">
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
            <strong>{t.benefits}:</strong>
            {benefits && benefits.length > 0 ? ` ${benefits[0]}` : ' N/A'}
          </p>
          <Link href={`/scheme/${scheme.id}`}>
            <Button className="w-full bg-gov-blue text-white hover:bg-blue-600 transition-colors text-sm font-medium">
              <Eye className="w-4 h-4 mr-2" />
              {t.viewDetails}
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}