import { useState, useEffect } from 'react'; // Added useEffect
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Settings } from "lucide-react";
import { translations } from "@/lib/translations";
import { useUserProfile } from "@/contexts/UserProfileContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,

} from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";

export default function UserProfile() {
  const { language: selectedLanguage } = useLanguage();
  const { userProfile, isLoadingProfile, isUpdatingProfile, updateProfile } = useUserProfile();
  
  const t = translations[selectedLanguage] || translations.en;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // State for the form within the dialog - Initialized directly or with a function that runs once
  const [tempOccupation, setTempOccupation] = useState(userProfile?.occupation || '');
  const [tempCategory, setTempCategory] = useState(userProfile?.category || '');

  // --- CORRECTED: Use useEffect to update temp states when userProfile changes ---
  useEffect(() => {
    if (userProfile) {
      setTempOccupation(userProfile.occupation || '');
      setTempCategory(userProfile.category || '');
    } else {
      // Reset if userProfile becomes null (e.g., cleared)
      setTempOccupation('');
      setTempCategory('');
    }
  }, [userProfile]); // Dependency on userProfile

  const handleSaveProfile = async () => {
    if (!tempOccupation || !tempCategory) {
      toast({
        title: t.profileSaveError,
        description: t.profileFieldsRequired,
        variant: "destructive",
      });
      return;
    }

    try {
      await updateProfile({
        occupation: tempOccupation,
        category: tempCategory,
        language: selectedLanguage, 
      });
      toast({
        title: t.profileSavedSuccess,
        description: t.profileSavedMessage,
      });
      setIsDialogOpen(false); 
    } catch (e) {
      console.error("Failed to save profile:", e);
      toast({
        title: t.profileSaveError,
        description: t.profileErrorMessage,
        variant: "destructive",
      });
    }
  };

  if (isLoadingProfile) {
    return (
      <Card className="p-6 mb-6 flex items-center justify-center min-h-[150px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gov-blue"></div>
      </Card>
    );
  }

  const displayOccupation = userProfile?.occupation || t.defaultOccupation || "Not Set";
  const displayCategory = userProfile?.category || t.defaultCategory || "Not Set";

  const occupationOptions = [
    { value: 'farmer', label: t.occupationFarmer },
    { value: 'student', label: t.occupationStudent },
    { value: 'employee', label: t.occupationEmployee },
    { value: 'business', label: t.occupationBusiness },
    { value: 'other', label: t.occupationOther },
  ];

  const categoryOptions = [
    { value: 'general', label: t.categoryGeneral },
    { value: 'bpl', label: t.categoryBPL },
    { value: 'sc-st', label: t.categorySCST },
    { value: 'obc', label: t.categoryOBC },
    { value: 'minority', label: t.categoryMinority },
    { value: 'women', label: t.categoryWomen },
    { value: 'pwd', label: t.categoryPWD },
    { value: 'senior_citizen', label: t.categorySeniorCitizen },
    { value: 'other', label: t.categoryOther },
  ];

  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <User className="text-gov-blue text-2xl" />
          <h3 className="text-lg font-semibold text-gray-800">{t.profileTitle}</h3>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => {
            // Set temp states just before opening dialog to ensure they reflect current profile
            setTempOccupation(userProfile?.occupation || '');
            setTempCategory(userProfile?.category || '');
            setIsDialogOpen(true);
          }}
          disabled={isUpdatingProfile}
        >
          <Settings className="w-4 h-4 mr-2" />
          {t.changeProfile}
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
          <div className="bg-gov-green text-white p-2 rounded-lg">
            <span className="text-sm font-semibold">OC</span>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t.occupation}</div>
            <div className="font-medium capitalize">{displayOccupation}</div>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 p-3 bg-orange-50 rounded-lg">
          <div className="bg-gov-orange text-white p-2 rounded-lg">
            <span className="text-sm font-semibold">CA</span>
          </div>
          <div>
            <div className="text-sm text-gray-600">{t.category}</div>
            <div className="font-medium capitalize">{displayCategory}</div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-blue-700 text-sm">{t.profileInfo}</p>
      </div>

      {/* Profile Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t.editProfileTitle}</DialogTitle>
            <DialogDescription>{t.editProfileDescription}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="occupation" className="text-right">
                {t.occupation}
              </Label>
              <Select onValueChange={setTempOccupation} value={tempOccupation} disabled={isUpdatingProfile}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t.selectOccupation} />
                </SelectTrigger>
                <SelectContent>
                  {occupationOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="category" className="text-right">
                {t.category}
              </Label>
              <Select onValueChange={setTempCategory} value={tempCategory} disabled={isUpdatingProfile}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t.selectCategory} />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isUpdatingProfile}>
              {t.cancel}
            </Button>
            <Button onClick={handleSaveProfile} disabled={isUpdatingProfile}>
              {isUpdatingProfile ? t.saving : t.saveChanges}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}