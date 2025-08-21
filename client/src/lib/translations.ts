// shared/translations.ts
// Utility to map LanguageKey to BCP-47 language codes
export function getLanguageCode(lang: LanguageKey): string {
  switch (lang) {
    case "en": return "en-IN";
    case "hi": return "hi-IN";
    case "ta": return "ta-IN";
    case "te": return "te-IN";
    default: return "en-IN";
  }
}

// The LanguageKey is useful in other parts of the app
export type LanguageKey = "en" | "hi" | "ta" | "te";

// UPDATED: All new keys for the talkback feature have been added here
export interface Translation {
  headerTitle: string;
  headerSubtitle: string;
  languageTitle: string;
  languageSubtitle: string;
  voiceTitle: string;
  voiceSubtitle: string;
  voiceStatus: string;
  listening: string;
  processing: string;
  error: string;
  profileTitle: string;
  occupation: string;
  category: string;
  profileInfo: string;
  schemesTitle: string;
  filter: string;
  sort: string;
  viewDetails: string;
  speciallyEligible: string;
  essentialService: string;
  age: string;
  maxIncome: string;
  documents: string;
  benefits: string; 
  services: string;
  quickActions: string;
  searchSchemes: string;
  applicationStatus: string;
  helpline: string;
  downloads: string;
  searchResultFound: string;
  searchResultNotFound: string;
  searchError: string;
  noSchemesFound: string;
  backToHome: string;
  back: string;
  benefitsTitle: string;
  eligibilityCriteria: string;
  requiredDocuments: string;
  applicationProcessTitle: string;
  officialWebsite: string;
  applyOnline: string;
  downloadForm: string;
  changeProfile: string;
  defaultOccupation: string;
  defaultCategory: string;
  editProfileTitle: string;
  editProfileDescription: string;
  selectOccupation: string;
  selectCategory: string;
  cancel: string;
  saveChanges: string;
  saving: string;
  profileSaveError: string;
  profileFieldsRequired: string;
  profileErrorMessage: string;
  profileSavedSuccess: string;
  profileSavedMessage: string;
  occupationFarmer: string;
  occupationStudent: string;
  occupationEmployee: string;
  occupationBusiness: string;
  occupationOther: string;
  categoryGeneral: string;
  categoryBPL: string;
  categorySCST: string;
  categoryOBC: string;
  categoryMinority: string;
  categoryWomen: string;
  categoryPWD: string;
  categorySeniorCitizen: string;
  categoryOther: string;
  clearFilters: string;
  filterByCategory: string;
  sortBy: string;
  allSchemes: string;
  farmerSchemes: string;
  generalSchemes: string;
  bplSchemes: string;
  sortByName: string;
  sortByCategory: string;
  sortByDocumentsRequired: string;
  filteredByProfileCategory: string;
  sortByRelevance: string;
  quickActionSearchSchemesTitle: string;
  quickActionSearchSchemesDesc: string;
  quickActionApplicationStatusTitle: string;
  quickActionApplicationStatusDesc: string;
  quickActionHelplineTitle: string;
  quickActionHelplineDesc: string;
  helplineNumber: string;
  quickActionDownloadsTitle: string;
  quickActionDownloadsDesc: string;

  // --- NEW TALKBACK & ANNOUNCEMENT KEYS ---
  talkBackEnabled: string;
  talkBackDisabled: string;
  welcomeMessage: string;
  schemesLoaded: string;
  errorLoadingSchemes: string;
  profileBasedFiltering: string;
  foundSchemes: string;
  matchingSchemes: string;
  searchingFor: string;
  quickActionSearchSchemesAnnouncement: string;
  quickActionApplicationStatusAnnouncement: string;
  quickActionHelplineAnnouncement: string;
  quickActionDownloadsAnnouncement: string;
  schemeNumber: string;
  focusedOnScheme: string;
  quickAction: string;
  focusedOn: string;
  copyrightText: string;
  languageEnglish: string;
  languageHindi: string;
  languageTamil: string;
  languageTelugu: string;
  languageChangedTo: string;
}

export const translations: Record<LanguageKey, Translation> = {
  en: {
    // --- All your existing English translations ---
    headerTitle: "VoiceSathi",
    headerSubtitle: "Indian Government Voice Assistant",
    languageTitle: "Choose Language",
    languageSubtitle: "Select your preferred language",
    languageEnglish: "English",
    languageHindi: "Hindi",
    languageTamil: "Tamil",
    languageTelugu: "Telugu",
    voiceTitle: "Tell Us Your Problem",
    voiceSubtitle: "Press the mic and speak your query",
    voiceStatus: "Press the mic to start speaking",
    listening: "Listening...",
    processing: "Processing...",
    error: "Sorry, an error occurred.",
    profileTitle: "Your Profile",
    occupation: "Occupation",
    category: "Category",
    profileInfo: "We recommend schemes based on this profile.",
    schemesTitle: "Schemes for You",
    filter: "Filter",
    sort: "Sort",
    viewDetails: "View Details",
    searchSchemes: "Search Schemes",
    applicationStatus: "Application Status",
    helpline: "Helpline",
    downloads: "Downloads",
    searchResultFound: "Here are the schemes I found.",
    searchResultNotFound: "Sorry, no matching schemes were found.",
    searchError: "Sorry, an error occurred while searching.",
    noSchemesFound: "No schemes match the current filters.",
    speciallyEligible: "Specially Eligible",
    essentialService: "Essential Service",
    age: "Age",
    maxIncome: "Max Income",
    documents: "Documents",
    benefits: "Benefits",
    services: "Services",
    quickActions: "Quick Actions",
    backToHome: "Back to Home",
    back: "Back",
    benefitsTitle: "Benefits",
    eligibilityCriteria: "Eligibility Criteria",
    requiredDocuments: "Required Documents",
    applicationProcessTitle: "Application Process",
    officialWebsite: "Official Website",
    applyOnline: "Apply Online",
    downloadForm: "Download Form",
    changeProfile: "Change Profile",
    defaultOccupation: "Occupation",
    defaultCategory: "Category",
    editProfileTitle: "Edit Profile",
    editProfileDescription: "Edit your profile information.",
    selectOccupation: "Select Occupation",
    selectCategory: "Select Category",
    cancel: "Cancel",
    saveChanges: "Save Changes",
    saving: "Saving...",
    profileSaveError: "Error saving profile.",
    profileFieldsRequired: "All profile fields are required.",
    profileErrorMessage: "Please check your profile information.",
    profileSavedSuccess: "Profile saved successfully.",
    profileSavedMessage: "Your profile has been updated.",
    occupationFarmer: "Farmer",
    occupationStudent: "Student",
    occupationEmployee: "Employee",
    occupationBusiness: "Business",
    occupationOther: "Other",
    categoryGeneral: "General",
    categoryBPL: "BPL",
    categorySCST: "SC/ST",
    categoryOBC: "OBC",
    categoryMinority: "Minority",
    categoryWomen: "Women",
    categoryPWD: "PWD",
    categorySeniorCitizen: "Senior Citizen",
    categoryOther: "Other",
    clearFilters: "Clear Filters",
    filterByCategory: "Filter by Category",
    sortBy: "Sort By",
    allSchemes: "All Schemes",
    farmerSchemes: "Farmer Schemes",
    generalSchemes: "General Schemes",
    bplSchemes: "BPL Schemes",
    sortByName: "Sort by Name",
    sortByCategory: "Sort by Category",
    sortByDocumentsRequired: "Sort by Documents Required",
    filteredByProfileCategory: "Filtered by Profile Category",
    sortByRelevance: "Sort by Relevance",
    quickActionSearchSchemesTitle: "Search Schemes",
    quickActionSearchSchemesDesc: "Search for government schemes.",
    quickActionApplicationStatusTitle: "Application Status",
    quickActionApplicationStatusDesc: "Check your application status.",
    quickActionHelplineTitle: "Helpline",
    quickActionHelplineDesc: "Contact helpline.",
    helplineNumber: "Helpline Number",
    quickActionDownloadsTitle: "Downloads",
    quickActionDownloadsDesc: "Download forms and documents.",

    // --- NEW TALKBACK & ANNOUNCEMENT KEYS (ENGLISH) ---
    talkBackEnabled: "Talk back enabled. I will now read content aloud.",
    talkBackDisabled: "Talk back disabled.",
    welcomeMessage: "Welcome to VoiceSathi. Your government schemes assistant is ready.",
    schemesLoaded: "schemes loaded.",
    errorLoadingSchemes: "Error loading schemes. Please try again.",
    profileBasedFiltering: "Schemes filtered based on your profile information.",
    foundSchemes: "Found",
    matchingSchemes: "matching schemes",
    searchingFor: "Searching for",
    quickActionSearchSchemesAnnouncement: "Voice search activated. Please speak your query.",
    quickActionApplicationStatusAnnouncement: "Application status feature selected.",
    quickActionHelplineAnnouncement: "Connecting to helpline",
    quickActionDownloadsAnnouncement: "Downloads section accessed.",
    schemeNumber: "Scheme",
    focusedOnScheme: "Focused on scheme",
    quickAction: "Quick action",
    focusedOn: "Focused on",
    copyrightText: "© 2025 VoiceSathi - Government of India. All rights reserved.",
    languageChangedTo: "Language changed to",
  },
  hi: {
    // --- All your existing Hindi translations ---
    headerTitle: "VoiceSathi",
    headerSubtitle: "भारत सरकार आवाज सहायक",
    languageTitle: "भाषा चुनें",
    languageSubtitle: "अपनी पसंदीदा भाषा चुनें",
    languageEnglish: "अंग्रेज़ी",
    languageHindi: "हिंदी",
    languageTamil: "तामिल",
    languageTelugu: "तेलुगू",
    schemesTitle: "आपके लिए योजनाएं",
    voiceTitle: "Tell Us Your Problem",
    voiceSubtitle: "Press the mic and speak your query",
    voiceStatus: "Press the mic to start speaking",
    listening: "Listening...",
    processing: "Processing...",
    error: "Sorry, an error occurred.",
    profileTitle: "आपकी प्रोफ़ाइल",
    occupation: "पेशा",
    category: "वर्ग",
    profileInfo: "हम इस प्रोफ़ाइल के आधार पर योजनाओं की अनुशंसा करते हैं.",
    filter: "फ़िल्टर",
    sort: "Sort",
    viewDetails: "View Details",
    speciallyEligible: "Specially Eligible",
    essentialService: "Essential Service",
    age: "Age",
    maxIncome: "Max Income",
    documents: "Documents",
    benefits: "Benefits",
    services: "Services",
    quickActions: "Quick Actions",
    searchSchemes: "Search Schemes",
    applicationStatus: "Application Status",
    helpline: "Helpline",
    downloads: "Downloads",
    searchResultFound: "Here are the schemes I found.",
    searchResultNotFound: "Sorry, no matching schemes were found.",
    searchError: "Sorry, an error occurred while searching.",
    noSchemesFound: "No schemes match the current filters.",
    backToHome: "Back to Home",
    back: "Back",
    benefitsTitle: "Benefits",
    eligibilityCriteria: "Eligibility Criteria",
    requiredDocuments: "Required Documents",
    applicationProcessTitle: "Application Process",
    officialWebsite: "Official Website",
    applyOnline: "Apply Online",
    downloadForm: "Download Form",
    changeProfile: "Change Profile",
    defaultOccupation: "Occupation",
    defaultCategory: "Category",
    editProfileTitle: "Edit Profile",
    editProfileDescription: "Edit your profile information.",
    selectOccupation: "Select Occupation",
    selectCategory: "Select Category",
    cancel: "Cancel",
    saveChanges: "Save Changes",
    saving: "Saving...",
    profileSaveError: "Error saving profile.",
    profileFieldsRequired: "All profile fields are required.",
    profileErrorMessage: "Please check your profile information.",
    profileSavedSuccess: "Profile saved successfully.",
    profileSavedMessage: "Your profile has been updated.",
    occupationFarmer: "Farmer",
    occupationStudent: "Student",
    occupationEmployee: "Employee",
    occupationBusiness: "Business",
    occupationOther: "Other",
    categoryGeneral: "General",
    categoryBPL: "BPL",
    categorySCST: "SC/ST",
    categoryOBC: "OBC",
    categoryMinority: "Minority",
    categoryWomen: "Women",
    categoryPWD: "PWD",
    categorySeniorCitizen: "Senior Citizen",
    categoryOther: "Other",
    clearFilters: "Clear Filters",
    filterByCategory: "Filter by Category",
    sortBy: "Sort By",
    allSchemes: "All Schemes",
    farmerSchemes: "Farmer Schemes",
    generalSchemes: "General Schemes",
    bplSchemes: "BPL Schemes",
    sortByName: "Sort by Name",
    sortByCategory: "Sort by Category",
    sortByDocumentsRequired: "Sort by Documents Required",
    filteredByProfileCategory: "Filtered by Profile Category",
    sortByRelevance: "Sort by Relevance",
    quickActionSearchSchemesTitle: "Search Schemes",
    quickActionSearchSchemesDesc: "Search for government schemes.",
    quickActionApplicationStatusTitle: "Application Status",
    quickActionApplicationStatusDesc: "Check your application status.",
    quickActionHelplineTitle: "Helpline",
    quickActionHelplineDesc: "Contact helpline.",
    helplineNumber: "Helpline Number",
    quickActionDownloadsTitle: "Downloads",
    quickActionDownloadsDesc: "Download forms and documents.",

    // --- NEW TALKBACK KEYS (HINDI - PLACEHOLDER) ---
    talkBackEnabled: "टॉक बैक सक्षम। अब मैं सामग्री को जोर से पढ़ूंगा।",
    talkBackDisabled: "टॉक बैक अक्षम।",
    welcomeMessage: "वॉइस-साथी में आपका स्वागत है।",
    schemesLoaded: "योजनाएं लोड हो गईं।",
    errorLoadingSchemes: "योजनाएं लोड करने में त्रुटि हुई।",
    profileBasedFiltering: "आपकी प्रोफ़ाइल के आधार पर योजनाएं फ़िल्टर की गईं।",
    foundSchemes: "मिल गया",
    matchingSchemes: "मिलान योजनाएं",
    searchingFor: "खोज रहा है",
    quickActionSearchSchemesAnnouncement: "आवाज खोज सक्रिय। कृपया अपनी क्वेरी बोलें।",
    quickActionApplicationStatusAnnouncement: "आवेदन स्थिति सुविधा चयनित।",
    quickActionHelplineAnnouncement: "हेल्पलाइन से कनेक्ट हो रहा है",
    quickActionDownloadsAnnouncement: "डाउनलोड अनुभाग तक पहुँचा गया।",
    schemeNumber: "योजना",
    focusedOnScheme: "योजना पर ध्यान केंद्रित किया",
    quickAction: "त्वरित कार्रवाई",
    focusedOn: "पर ध्यान केंद्रित",
    copyrightText: "© 2025 वॉइस-साथी - भारत सरकार। सर्वाधिकार सुरक्षित।",
    languageChangedTo: "भाषा इसमें बदल गई है",
  },
  ta: {
    // --- All your existing Tamil translations ---
    headerTitle: "VoiceSathi",
    headerSubtitle: "இந்திய அரசு குரல் உதவியாளர்",
    languageTitle: "மொழியைத் தேர்ந்தெடுக்கவும்",
    languageSubtitle: "உங்களுக்கு விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்",
    languageEnglish: "ஆங்கிலம்",
    languageHindi: "இந்தி",
    languageTamil: "தமிழ்",
    languageTelugu: "தெலுங்கு",
    schemesTitle: "உங்களுக்கான திட்டங்கள்",
    voiceTitle: "Tell Us Your Problem",
    voiceSubtitle: "Press the mic and speak your query",
    voiceStatus: "Press the mic to start speaking",
    listening: "Listening...",
    processing: "Processing...",
    error: "Sorry, an error occurred.",
    profileTitle: "Your Profile",
    occupation: "Occupation",
    category: "Category",
    profileInfo: "We recommend schemes based on this profile.",
    filter: "Filter",
    sort: "Sort",
    viewDetails: "View Details",
    speciallyEligible: "Specially Eligible",
    essentialService: "Essential Service",
    age: "Age",
    maxIncome: "Max Income",
    documents: "Documents",
    benefits: "Benefits",
    services: "Services",
    quickActions: "Quick Actions",
    searchSchemes: "Search Schemes",
    applicationStatus: "Application Status",
    helpline: "Helpline",
    downloads: "Downloads",
    searchResultFound: "Here are the schemes I found.",
    searchResultNotFound: "Sorry, no matching schemes were found.",
    searchError: "Sorry, an error occurred while searching.",
    noSchemesFound: "No schemes match the current filters.",
    backToHome: "Back to Home",
    back: "Back",
    benefitsTitle: "Benefits",
    eligibilityCriteria: "Eligibility Criteria",
    requiredDocuments: "Required Documents",
    applicationProcessTitle: "Application Process",
    officialWebsite: "Official Website",
    applyOnline: "Apply Online",
    downloadForm: "Download Form",
    changeProfile: "Change Profile",
    defaultOccupation: "Occupation",
    defaultCategory: "Category",
    editProfileTitle: "Edit Profile",
    editProfileDescription: "Edit your profile information.",
    selectOccupation: "Select Occupation",
    selectCategory: "Select Category",
    cancel: "Cancel",
    saveChanges: "Save Changes",
    saving: "Saving...",
    profileSaveError: "Error saving profile.",
    profileFieldsRequired: "All profile fields are required.",
    profileErrorMessage: "Please check your profile information.",
    profileSavedSuccess: "Profile saved successfully.",
    profileSavedMessage: "Your profile has been updated.",
    occupationFarmer: "Farmer",
    occupationStudent: "Student",
    occupationEmployee: "Employee",
    occupationBusiness: "Business",
    occupationOther: "Other",
    categoryGeneral: "General",
    categoryBPL: "BPL",
    categorySCST: "SC/ST",
    categoryOBC: "OBC",
    categoryMinority: "Minority",
    categoryWomen: "Women",
    categoryPWD: "PWD",
    categorySeniorCitizen: "Senior Citizen",
    categoryOther: "Other",
    clearFilters: "Clear Filters",
    filterByCategory: "Filter by Category",
    sortBy: "Sort By",
    allSchemes: "All Schemes",
    farmerSchemes: "Farmer Schemes",
    generalSchemes: "General Schemes",
    bplSchemes: "BPL Schemes",
    sortByName: "Sort by Name",
    sortByCategory: "Sort by Category",
    sortByDocumentsRequired: "Sort by Documents Required",
    filteredByProfileCategory: "Filtered by Profile Category",
    sortByRelevance: "Sort by Relevance",
    quickActionSearchSchemesTitle: "Search Schemes",
    quickActionSearchSchemesDesc: "Search for government schemes.",
    quickActionApplicationStatusTitle: "Application Status",
    quickActionApplicationStatusDesc: "Check your application status.",
    quickActionHelplineTitle: "Helpline",
    quickActionHelplineDesc: "Contact helpline.",
    helplineNumber: "Helpline Number",
    quickActionDownloadsTitle: "Downloads",
    quickActionDownloadsDesc: "Download forms and documents.",
    
    // --- NEW TALKBACK KEYS (TAMIL - PLACEHOLDER) ---
    talkBackEnabled: "பேச்சு மீண்டும் இயக்கப்பட்டது. நான் இப்போது உரக்கப் படிப்பேன்.",
    talkBackDisabled: "பேச்சு மீண்டும் முடக்கப்பட்டது.",
    welcomeMessage: "வாய்ஸ்-சாத்திக்கு வரவேற்கிறோம்.",
    schemesLoaded: "திட்டங்கள் ஏற்றப்பட்டன.",
    errorLoadingSchemes: "திட்டங்களை ஏற்றுவதில் பிழை ஏற்பட்டது.",
    profileBasedFiltering: "உங்கள் சுயவிவரத்தின் அடிப்படையில் திட்டங்கள் வடிகட்டப்பட்டன.",
    foundSchemes: "கண்டறியப்பட்டது",
    matchingSchemes: "பொருந்தும் திட்டங்கள்",
    searchingFor: "தேடுகிறது",
    quickActionSearchSchemesAnnouncement: "குரல் தேடல் செயல்படுத்தப்பட்டது. உங்கள் வினவலைப் பேசவும்.",
    quickActionApplicationStatusAnnouncement: "விண்ணப்ப நிலை அம்சம் தேர்ந்தெடுக்கப்பட்டது.",
    quickActionHelplineAnnouncement: "உதவி எண்ணுடன் இணைக்கிறது",
    quickActionDownloadsAnnouncement: "பதிவிறக்கங்கள் பகுதி அணுகப்பட்டது.",
    schemeNumber: "திட்டம்",
    focusedOnScheme: "திட்டத்தில் கவனம் செலுத்துகிறது",
    quickAction: "விரைவான நடவடிக்கை",
    focusedOn: "கவனம் செலுத்துகிறது",
    copyrightText: "© 2025 வாய்ஸ்-சாத்தி - இந்திய அரசு. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
    languageChangedTo: "மொழி மாற்றப்பட்டது",
  },
  te: {
    // --- All your existing Telugu translations ---
    headerTitle: "వాయిస్-సాథి",
    headerSubtitle: "భారత ప్రభుత్వ వాయిస్ అసిస్టెంట్",
    languageTitle: "భాషను ఎంచుకోండి",
    languageSubtitle: "మీకు ఇష్టమైన భాషను ఎంచుకోండి",
    languageEnglish: "ఆంగ్ల",
    languageHindi: "హిందీ",
    languageTamil: "తమిళం",
    languageTelugu: "తెలుగు",
    schemesTitle: "మీ కోసం పథకాలు",
    voiceTitle: "Tell Us Your Problem",
    voiceSubtitle: "Press the mic and speak your query",
    voiceStatus: "Press the mic to start speaking",
    listening: "Listening...",
    processing: "Processing...",
    error: "Sorry, an error occurred.",
    profileTitle: "Your Profile",
    occupation: "Occupation",
    category: "Category",
    profileInfo: "We recommend schemes based on this profile.",
    filter: "Filter",
    sort: "Sort",
    viewDetails: "View Details",
    speciallyEligible: "Specially Eligible",
    essentialService: "Essential Service",
    age: "Age",
    maxIncome: "Max Income",
    documents: "Documents",
    benefits: "Benefits",
    services: "Services",
    quickActions: "Quick Actions",
    searchSchemes: "Search Schemes",
    applicationStatus: "Application Status",
    helpline: "Helpline",
    downloads: "Downloads",
    searchResultFound: "Here are the schemes I found.",
    searchResultNotFound: "Sorry, no matching schemes were found.",
    searchError: "Sorry, an error occurred while searching.",
    noSchemesFound: "No schemes match the current filters.",
    backToHome: "Back to Home",
    back: "Back",
    benefitsTitle: "Benefits",
    eligibilityCriteria: "Eligibility Criteria",
    requiredDocuments: "Required Documents",
    applicationProcessTitle: "Application Process",
    officialWebsite: "Official Website",
    applyOnline: "Apply Online",
    downloadForm: "Download Form",
    changeProfile: "Change Profile",
    defaultOccupation: "Occupation",
    defaultCategory: "Category",
    editProfileTitle: "Edit Profile",
    editProfileDescription: "Edit your profile information.",
    selectOccupation: "Select Occupation",
    selectCategory: "Select Category",
    cancel: "Cancel",
    saveChanges: "Save Changes",
    saving: "Saving...",
    profileSaveError: "Error saving profile.",
    profileFieldsRequired: "All profile fields are required.",
    profileErrorMessage: "Please check your profile information.",
    profileSavedSuccess: "Profile saved successfully.",
    profileSavedMessage: "Your profile has been updated.",
    occupationFarmer: "Farmer",
    occupationStudent: "Student",
    occupationEmployee: "Employee",
    occupationBusiness: "Business",
    occupationOther: "Other",
    categoryGeneral: "General",
    categoryBPL: "BPL",
    categorySCST: "SC/ST",
    categoryOBC: "OBC",
    categoryMinority: "Minority",
    categoryWomen: "Women",
    categoryPWD: "PWD",
    categorySeniorCitizen: "Senior Citizen",
    categoryOther: "Other",
    clearFilters: "Clear Filters",
    filterByCategory: "Filter by Category",
    sortBy: "Sort By",
    allSchemes: "All Schemes",
    farmerSchemes: "Farmer Schemes",
    generalSchemes: "General Schemes",
    bplSchemes: "BPL Schemes",
    sortByName: "Sort by Name",
    sortByCategory: "Sort by Category",
    sortByDocumentsRequired: "Sort by Documents Required",
    filteredByProfileCategory: "Filtered by Profile Category",
    sortByRelevance: "Sort by Relevance",
    quickActionSearchSchemesTitle: "Search Schemes",
    quickActionSearchSchemesDesc: "Search for government schemes.",
    quickActionApplicationStatusTitle: "Application Status",
    quickActionApplicationStatusDesc: "Check your application status.",
    quickActionHelplineTitle: "Helpline",
    quickActionHelplineDesc: "Contact helpline.",
    helplineNumber: "Helpline Number",
    quickActionDownloadsTitle: "Downloads",
    quickActionDownloadsDesc: "Download forms and documents.",

    // --- NEW TALKBACK KEYS (TELUGU - PLACEHOLDER) ---
    talkBackEnabled: "టాక్ బ్యాక్ ప్రారంభించబడింది. నేను ఇప్పుడు గట్టిగా చదువుతాను.",
    talkBackDisabled: "టాక్ బ్యాక్ నిలిపివేయబడింది.",
    welcomeMessage: "వాయిస్-సాథికి స్వాగతం.",
    schemesLoaded: "పథకాలు లోడ్ చేయబడ్డాయి.",
    errorLoadingSchemes: "పథకాలను లోడ్ చేయడంలో లోపం జరిగింది.",
    profileBasedFiltering: "మీ ప్రొఫైల్ ఆధారంగా పథకాలు ఫిల్టర్ చేయబడ్డాయి.",
    foundSchemes: "కనుగొనబడింది",
    matchingSchemes: "సరిపోలే పథకాలు",
    searchingFor: "వెతుకుతోంది",
    quickActionSearchSchemesAnnouncement: "వాయిస్ శోధన సక్రియం చేయబడింది. దయచేసి మీ ప్రశ్నను మాట్లాడండి.",
    quickActionApplicationStatusAnnouncement: "అప్లికేషన్ స్థితి ఫీచర్ ఎంచుకోబడింది.",
    quickActionHelplineAnnouncement: "హెల్ప్‌లైన్‌కు కనెక్ట్ అవుతోంది",
    quickActionDownloadsAnnouncement: "డౌన్‌లోడ్‌ల విభాగాన్ని యాక్సెస్ చేసారు.",
    schemeNumber: "పథకం",
    focusedOnScheme: "పథకంపై దృష్టి పెట్టారు",
    quickAction: "త్వరిత చర్య",
    focusedOn: "దృష్టి పెట్టారు",
    copyrightText: "© 2025 వాయిస్-సాథి - భారత ప్రభుత్వం. అన్ని హక్కులు ప్రత్యేకించబడ్డాయి.",
    languageChangedTo: "భాష దీనికి మార్చబడింది",
  },
};