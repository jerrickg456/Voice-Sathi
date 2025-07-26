import { Card } from "@/components/ui/card";
import { User, Briefcase } from "lucide-react";
import { translations } from "@/lib/translations";

interface UserProfileProps {
  language: string;
  occupation?: string;
  category?: string;
}

export default function UserProfile({ language, occupation = "farmer", category = "farmer" }: UserProfileProps) {
  const t = translations[language] || translations.en;

  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center space-x-3 mb-4">
        <User className="text-gov-blue text-2xl" />
        <h3 className="text-lg font-semibold text-gray-800">{t.profileTitle}</h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
          <div className="bg-gov-green text-white p-2 rounded-lg">
            <span className="text-sm font-semibold">OC</span>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t.occupation}</div>
            <div className="font-medium capitalize">{occupation}</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
          <div className="bg-gov-orange text-white p-2 rounded-lg">
            <span className="text-sm font-semibold">CA</span>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t.category}</div>
            <div className="font-medium capitalize">{category}</div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-blue-700 text-sm">{t.profileInfo}</p>
      </div>
    </Card>
  );
}
