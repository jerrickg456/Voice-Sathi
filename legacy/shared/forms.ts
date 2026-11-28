// shared/forms.ts
// Voice-fillable government application forms.
// Each field carries the spoken question in all supported languages plus the
// parser "kind" that tells the voice engine how to turn speech into a value.

export type Lang = "en" | "hi" | "ta" | "te";
export type L10n = Record<Lang, string>;

export type FieldKind =
  | "name"     // a person's name
  | "text"     // free text (village, district, address)
  | "number"   // integer / decimal amount (age, acres, members)
  | "money"    // rupee amount, understands lakh / hazaar / thousand
  | "phone"    // 10-digit Indian mobile
  | "aadhaar"  // 12-digit Aadhaar (stored masked)
  | "yesno"    // yes / no in any supported language
  | "choice";  // one of a fixed list of options

export interface ChoiceOption {
  value: string;
  label: L10n;
  synonyms: string[]; // lowercase words in any language that select this option
}

export interface FormField {
  id: string;
  kind: FieldKind;
  label: L10n;
  question: L10n;
  hint?: L10n; // short example spoken answer shown under the question
  min?: number;
  max?: number;
  options?: ChoiceOption[];
}

export interface VoiceForm {
  id: string;
  schemeId: string; // links to the scheme catalogue in server/storage.ts
  title: L10n;
  intro: L10n;
  keywords: string[]; // lowercase words that pick this form by voice
  fields: FormField[];
  documents: L10n[];
}

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry", "Chandigarh",
];

// Common native-script spellings so "उत्तर प्रदेश" or "தமிழ்நாடு" resolve to the canonical name.
export const STATE_ALIASES: Record<string, string> = {
  "up": "Uttar Pradesh", "उत्तर प्रदेश": "Uttar Pradesh", "यूपी": "Uttar Pradesh",
  "बिहार": "Bihar", "राजस्थान": "Rajasthan", "मध्य प्रदेश": "Madhya Pradesh", "एमपी": "Madhya Pradesh",
  "महाराष्ट्र": "Maharashtra", "गुजरात": "Gujarat", "हरियाणा": "Haryana", "पंजाब": "Punjab",
  "दिल्ली": "Delhi", "झारखंड": "Jharkhand", "छत्तीसगढ़": "Chhattisgarh", "उत्तराखंड": "Uttarakhand",
  "पश्चिम बंगाल": "West Bengal", "बंगाल": "West Bengal", "ओडिशा": "Odisha", "उड़ीसा": "Odisha",
  "असम": "Assam", "कर्नाटक": "Karnataka", "केरल": "Kerala", "तमिलनाडु": "Tamil Nadu",
  "हिमाचल प्रदेश": "Himachal Pradesh", "हिमाचल": "Himachal Pradesh", "गोवा": "Goa",
  "तेलंगाना": "Telangana", "आंध्र प्रदेश": "Andhra Pradesh",
  "தமிழ்நாடு": "Tamil Nadu", "தமிழ் நாடு": "Tamil Nadu", "கேரளா": "Kerala", "கர்நாடகா": "Karnataka",
  "புதுச்சேரி": "Puducherry", "ஆந்திரா": "Andhra Pradesh", "தெலுங்கானா": "Telangana",
  "తెలంగాణ": "Telangana", "ఆంధ్రప్రదేశ్": "Andhra Pradesh", "ఆంధ్ర ప్రదేశ్": "Andhra Pradesh",
  "కర్ణాటక": "Karnataka", "తమిళనాడు": "Tamil Nadu",
  "tamilnadu": "Tamil Nadu", "andhra": "Andhra Pradesh", "orissa": "Odisha", "bengal": "West Bengal",
};

// ---------- Fields shared by every form ----------
const fullName: FormField = {
  id: "fullName", kind: "name",
  label: { en: "Full name", hi: "पूरा नाम", ta: "முழு பெயர்", te: "పూర్తి పేరు" },
  question: {
    en: "What is your full name?",
    hi: "आपका पूरा नाम क्या है?",
    ta: "உங்கள் முழு பெயர் என்ன?",
    te: "మీ పూర్తి పేరు ఏమిటి?",
  },
  hint: { en: "My name is Ramesh Kumar", hi: "मेरा नाम रमेश कुमार है", ta: "என் பெயர் முருகன்", te: "నా పేరు రాము" },
};

const age: FormField = {
  id: "age", kind: "number", min: 1, max: 120,
  label: { en: "Age", hi: "उम्र", ta: "வயது", te: "వయస్సు" },
  question: { en: "How old are you?", hi: "आपकी उम्र कितनी है?", ta: "உங்கள் வயது என்ன?", te: "మీ వయస్సు ఎంత?" },
  hint: { en: "45 years", hi: "45 साल", ta: "45 வயது", te: "45 సంవత్సరాలు" },
};

const phone: FormField = {
  id: "phone", kind: "phone",
  label: { en: "Mobile number", hi: "मोबाइल नंबर", ta: "கைபேசி எண்", te: "మొబైల్ నంబర్" },
  question: {
    en: "Please tell me your 10 digit mobile number.",
    hi: "कृपया अपना 10 अंकों का मोबाइल नंबर बताइए।",
    ta: "உங்கள் 10 இலக்க கைபேசி எண்ணைச் சொல்லுங்கள்.",
    te: "దయచేసి మీ 10 అంకెల మొబైల్ నంబర్ చెప్పండి.",
  },
  hint: { en: "98765 43210", hi: "98765 43210", ta: "98765 43210", te: "98765 43210" },
};

const aadhaar: FormField = {
  id: "aadhaar", kind: "aadhaar",
  label: { en: "Aadhaar number", hi: "आधार नंबर", ta: "ஆதார் எண்", te: "ఆధార్ నంబర్" },
  question: {
    en: "What is your 12 digit Aadhaar number?",
    hi: "आपका 12 अंकों का आधार नंबर क्या है?",
    ta: "உங்கள் 12 இலக்க ஆதார் எண் என்ன?",
    te: "మీ 12 అంకెల ఆధార్ నంబర్ ఏమిటి?",
  },
  hint: { en: "1234 5678 9012", hi: "1234 5678 9012", ta: "1234 5678 9012", te: "1234 5678 9012" },
};

const state: FormField = {
  id: "state", kind: "text",
  label: { en: "State", hi: "राज्य", ta: "மாநிலம்", te: "రాష్ట్రం" },
  question: {
    en: "Which state do you live in?",
    hi: "आप किस राज्य में रहते हैं?",
    ta: "நீங்கள் எந்த மாநிலத்தில் வசிக்கிறீர்கள்?",
    te: "మీరు ఏ రాష్ట్రంలో నివసిస్తున్నారు?",
  },
  hint: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश", ta: "தமிழ்நாடு", te: "తెలంగాణ" },
};

const district: FormField = {
  id: "district", kind: "text",
  label: { en: "District", hi: "ज़िला", ta: "மாவட்டம்", te: "జిల్లా" },
  question: {
    en: "Which district?",
    hi: "कौन सा ज़िला?",
    ta: "எந்த மாவட்டம்?",
    te: "ఏ జిల్లా?",
  },
  hint: { en: "Sitapur", hi: "सीतापुर", ta: "மதுரை", te: "వరంగల్" },
};

const village: FormField = {
  id: "village", kind: "text",
  label: { en: "Village / Town", hi: "गाँव / कस्बा", ta: "கிராமம் / நகரம்", te: "గ్రామం / పట్టణం" },
  question: {
    en: "What is the name of your village or town?",
    hi: "आपके गाँव या कस्बे का नाम क्या है?",
    ta: "உங்கள் கிராமம் அல்லது நகரத்தின் பெயர் என்ன?",
    te: "మీ గ్రామం లేదా పట్టణం పేరు ఏమిటి?",
  },
};

const familyMembers: FormField = {
  id: "familyMembers", kind: "number", min: 1, max: 30,
  label: { en: "Family members", hi: "परिवार के सदस्य", ta: "குடும்ப உறுப்பினர்கள்", te: "కుటుంబ సభ్యులు" },
  question: {
    en: "How many people live in your family, including you?",
    hi: "आपको मिलाकर आपके परिवार में कितने लोग हैं?",
    ta: "உங்களையும் சேர்த்து உங்கள் குடும்பத்தில் எத்தனை பேர்?",
    te: "మీతో సహా మీ కుటుంబంలో ఎంత మంది ఉన్నారు?",
  },
  hint: { en: "5 members", hi: "5 लोग", ta: "5 பேர்", te: "5 మంది" },
};

const annualIncome: FormField = {
  id: "annualIncome", kind: "money", min: 0, max: 100000000,
  label: { en: "Annual family income (₹)", hi: "सालाना पारिवारिक आय (₹)", ta: "ஆண்டு குடும்ப வருமானம் (₹)", te: "వార్షిక కుటుంబ ఆదాయం (₹)" },
  question: {
    en: "What is your family's total income in a year?",
    hi: "आपके परिवार की साल भर की कुल कमाई कितनी है?",
    ta: "உங்கள் குடும்பத்தின் ஆண்டு மொத்த வருமானம் எவ்வளவு?",
    te: "మీ కుటుంబం యొక్క సంవత్సర మొత్తం ఆదాయం ఎంత?",
  },
  hint: { en: "80 thousand", hi: "80 हज़ार", ta: "80000", te: "80000" },
};

const yesNo = (en: string, hi: string, ta: string, te: string) => ({ en, hi, ta, te });

// ---------- Forms ----------
export const VOICE_FORMS: VoiceForm[] = [
  {
    id: "pm-kisan",
    schemeId: "pm-kisan",
    title: { en: "PM-KISAN registration", hi: "पीएम-किसान पंजीकरण", ta: "பிஎம்-கிசான் பதிவு", te: "పిఎం-కిసాన్ నమోదు" },
    intro: {
      en: "Let's register you for PM-KISAN, ₹6,000 a year for farmer families. I will ask a few questions.",
      hi: "चलिए पीएम-किसान के लिए आपका पंजीकरण करते हैं, किसान परिवारों को साल में ₹6,000 मिलते हैं। मैं कुछ सवाल पूछूँगी।",
      ta: "பிஎம்-கிசான் திட்டத்தில் உங்களைப் பதிவு செய்வோம். நான் சில கேள்விகள் கேட்கிறேன்.",
      te: "పిఎం-కిసాన్ కోసం మిమ్మల్ని నమోదు చేద్దాం. నేను కొన్ని ప్రశ్నలు అడుగుతాను.",
    },
    keywords: ["kisan", "pm kisan", "pm-kisan", "farmer", "farming", "kheti", "किसान", "खेती", "कृषि", "விவசாயி", "கிசான்", "రైతు", "కిసాన్"],
    fields: [
      fullName, age, phone, aadhaar, state, district, village,
      {
        id: "landAcres", kind: "number", min: 0, max: 1000,
        label: { en: "Land owned (acres)", hi: "ज़मीन (एकड़)", ta: "நிலம் (ஏக்கர்)", te: "భూమి (ఎకరాలు)" },
        question: {
          en: "How many acres of farm land do you own?",
          hi: "आपके नाम पर कितने एकड़ खेती की ज़मीन है?",
          ta: "உங்களுக்கு எத்தனை ஏக்கர் விவசாய நிலம் உள்ளது?",
          te: "మీకు ఎన్ని ఎకరాల వ్యవసాయ భూమి ఉంది?",
        },
        hint: { en: "2 acres", hi: "2 एकड़", ta: "2 ஏக்கர்", te: "2 ఎకరాలు" },
      },
      {
        id: "bankLinked", kind: "yesno",
        label: { en: "Bank account linked to Aadhaar", hi: "बैंक खाता आधार से जुड़ा", ta: "வங்கி கணக்கு ஆதாருடன் இணைப்பு", te: "బ్యాంక్ ఖాతా ఆధార్‌తో లింక్" },
        question: yesNo(
          "Is your bank account linked to your Aadhaar? Say yes or no.",
          "क्या आपका बैंक खाता आधार से जुड़ा है? हाँ या नहीं बोलिए।",
          "உங்கள் வங்கி கணக்கு ஆதாருடன் இணைக்கப்பட்டுள்ளதா? ஆம் அல்லது இல்லை சொல்லுங்கள்.",
          "మీ బ్యాంక్ ఖాతా ఆధార్‌తో లింక్ అయిందా? అవును లేదా కాదు చెప్పండి.",
        ),
      },
      {
        id: "incomeTaxPayer", kind: "yesno",
        label: { en: "Pays income tax", hi: "आयकर देते हैं", ta: "வருமான வரி செலுத்துபவர்", te: "ఆదాయపు పన్ను చెల్లిస్తారు" },
        question: yesNo(
          "Does anyone in your family pay income tax?",
          "क्या आपके परिवार में कोई आयकर भरता है?",
          "உங்கள் குடும்பத்தில் யாராவது வருமான வரி செலுத்துகிறார்களா?",
          "మీ కుటుంబంలో ఎవరైనా ఆదాయపు పన్ను చెల్లిస్తారా?",
        ),
      },
      {
        id: "govtEmployee", kind: "yesno",
        label: { en: "Government employee in family", hi: "परिवार में सरकारी कर्मचारी", ta: "குடும்பத்தில் அரசு ஊழியர்", te: "కుటుంబంలో ప్రభుత్వ ఉద్యోగి" },
        question: yesNo(
          "Is anyone in your family a government employee or pensioner?",
          "क्या आपके परिवार में कोई सरकारी कर्मचारी या पेंशनभोगी है?",
          "உங்கள் குடும்பத்தில் யாராவது அரசு ஊழியர் அல்லது ஓய்வூதியம் பெறுபவரா?",
          "మీ కుటుంబంలో ఎవరైనా ప్రభుత్వ ఉద్యోగి లేదా పెన్షనర్ ఉన్నారా?",
        ),
      },
    ],
    documents: [
      { en: "Aadhaar card", hi: "आधार कार्ड", ta: "ஆதார் அட்டை", te: "ఆధార్ కార్డ్" },
      { en: "Land ownership record (Khatauni / Patta)", hi: "ज़मीन का रिकॉर्ड (खतौनी)", ta: "நில உரிமை ஆவணம் (பட்டா)", te: "భూమి యాజమాన్య పత్రం (పట్టా)" },
      { en: "Bank passbook", hi: "बैंक पासबुक", ta: "வங்கி கணக்குப் புத்தகம்", te: "బ్యాంక్ పాస్‌బుక్" },
    ],
  },
  {
    id: "ration-card",
    schemeId: "ration-card",
    title: { en: "New ration card application", hi: "नया राशन कार्ड आवेदन", ta: "புதிய ரேஷன் கார்டு விண்ணப்பம்", te: "కొత్త రేషన్ కార్డ్ దరఖాస్తు" },
    intro: {
      en: "Let's apply for a new ration card for subsidised food grains. I will ask a few questions.",
      hi: "चलिए सस्ते राशन के लिए नए राशन कार्ड का आवेदन भरते हैं। मैं कुछ सवाल पूछूँगी।",
      ta: "மானிய விலை உணவு தானியங்களுக்கான புதிய ரேஷன் கார்டுக்கு விண்ணப்பிப்போம்.",
      te: "సబ్సిడీ ఆహార ధాన్యాల కోసం కొత్త రేషన్ కార్డ్‌కు దరఖాస్తు చేద్దాం.",
    },
    keywords: ["ration", "rashan", "food", "grain", "bpl", "राशन", "अनाज", "रेशन", "ரேஷன்", "உணவு", "రేషన్", "బియ్యం"],
    fields: [
      fullName, age, phone, aadhaar, state, district, village, familyMembers, annualIncome,
      {
        id: "lpgConnection", kind: "yesno",
        label: { en: "Has LPG gas connection", hi: "एलपीजी गैस कनेक्शन है", ta: "எல்பிஜி எரிவாயு இணைப்பு", te: "ఎల్పీజీ గ్యాస్ కనెక్షన్" },
        question: yesNo(
          "Does your family have an LPG gas connection?",
          "क्या आपके परिवार के पास एलपीजी गैस कनेक्शन है?",
          "உங்கள் குடும்பத்திற்கு எல்பிஜி எரிவாயு இணைப்பு உள்ளதா?",
          "మీ కుటుంబానికి ఎల్పీజీ గ్యాస్ కనెక్షన్ ఉందా?",
        ),
      },
    ],
    documents: [
      { en: "Aadhaar of all family members", hi: "परिवार के सभी सदस्यों का आधार", ta: "அனைத்து குடும்ப உறுப்பினர்களின் ஆதார்", te: "కుటుంబ సభ్యులందరి ఆధార్" },
      { en: "Address proof", hi: "पते का प्रमाण", ta: "முகவரி சான்று", te: "చిరునామా రుజువు" },
      { en: "Income certificate", hi: "आय प्रमाण पत्र", ta: "வருமான சான்றிதழ்", te: "ఆదాయ ధృవీకరణ పత్రం" },
      { en: "Passport size photo of head of family", hi: "परिवार के मुखिया की फोटो", ta: "குடும்பத் தலைவரின் புகைப்படம்", te: "కుటుంబ పెద్ద ఫోటో" },
    ],
  },
  {
    id: "ayushman",
    schemeId: "ayushman-bharat",
    title: { en: "Ayushman Bharat health card", hi: "आयुष्मान भारत हेल्थ कार्ड", ta: "ஆயுஷ்மான் பாரத் சுகாதார அட்டை", te: "ఆయుష్మాన్ భారత్ హెల్త్ కార్డ్" },
    intro: {
      en: "Let's check if your family can get the Ayushman card, free hospital treatment up to ₹5 lakh a year.",
      hi: "चलिए देखते हैं कि आपके परिवार को आयुष्मान कार्ड मिल सकता है या नहीं, इसमें साल में ₹5 लाख तक का मुफ़्त इलाज होता है।",
      ta: "ஆண்டுக்கு ₹5 லட்சம் வரை இலவச மருத்துவம் தரும் ஆயுஷ்மான் அட்டை உங்களுக்குக் கிடைக்குமா என்று பார்ப்போம்.",
      te: "సంవత్సరానికి ₹5 లక్షల వరకు ఉచిత వైద్యం ఇచ్చే ఆయుష్మాన్ కార్డ్ మీకు వస్తుందో చూద్దాం.",
    },
    keywords: ["ayushman", "health", "hospital", "treatment", "medical", "doctor", "आयुष्मान", "इलाज", "अस्पताल", "स्वास्थ्य", "ஆயுஷ்மான்", "மருத்துவம்", "மருத்துவமனை", "ఆయుష్మాన్", "ఆసుపత్రి", "వైద్యం"],
    fields: [
      fullName, age, phone, aadhaar, state, district, familyMembers, annualIncome,
      {
        id: "houseType", kind: "choice",
        label: { en: "House type", hi: "घर का प्रकार", ta: "வீட்டு வகை", te: "ఇంటి రకం" },
        question: {
          en: "Is your house kutcha or pucca?",
          hi: "आपका घर कच्चा है या पक्का?",
          ta: "உங்கள் வீடு குடிசையா அல்லது கான்கிரீட் வீடா?",
          te: "మీ ఇల్లు పూరిల్లా లేక పక్కా ఇల్లా?",
        },
        options: [
          { value: "kutcha", label: { en: "Kutcha", hi: "कच्चा", ta: "குடிசை", te: "పూరిల్లు" }, synonyms: ["kutcha", "kachcha", "kacha", "mud", "hut", "कच्चा", "कच्चे", "झोपड़ी", "குடிசை", "ஓலை", "పూరిల్లు", "గుడిసె"] },
          { value: "pucca", label: { en: "Pucca", hi: "पक्का", ta: "கான்கிரீட்", te: "పక్కా" }, synonyms: ["pucca", "pakka", "paka", "concrete", "brick", "पक्का", "पक्के", "கான்கிரீட்", "மாடி", "பக்கா", "పక్కా", "సిమెంట్"] },
        ],
      },
      {
        id: "occupation", kind: "choice",
        label: { en: "Main occupation", hi: "मुख्य काम", ta: "முக்கிய தொழில்", te: "ప్రధాన వృత్తి" },
        question: {
          en: "What work does the head of your family do? Farmer, daily wage labourer, street vendor, salaried, or other?",
          hi: "परिवार के मुखिया क्या काम करते हैं? किसान, दिहाड़ी मज़दूर, रेहड़ी-पटरी, नौकरी, या कुछ और?",
          ta: "குடும்பத் தலைவர் என்ன வேலை செய்கிறார்? விவசாயி, கூலித் தொழிலாளி, தெரு வியாபாரி, சம்பளம், அல்லது வேறு?",
          te: "కుటుంబ పెద్ద ఏ పని చేస్తారు? రైతు, కూలీ, వీధి వ్యాపారి, జీతం, లేదా ఇతరం?",
        },
        options: [
          { value: "farmer", label: { en: "Farmer", hi: "किसान", ta: "விவசாயி", te: "రైతు" }, synonyms: ["farmer", "farming", "kisan", "agriculture", "किसान", "खेती", "விவசாயி", "விவசாயம்", "రైతు", "వ్యవసాయం"] },
          { value: "labourer", label: { en: "Daily wage labourer", hi: "दिहाड़ी मज़दूर", ta: "கூலித் தொழிலாளி", te: "కూలీ" }, synonyms: ["labour", "labourer", "laborer", "labor", "daily wage", "worker", "mazdoor", "मज़दूर", "मजदूर", "दिहाड़ी", "கூலி", "தொழிலாளி", "కూలీ", "కార్మికుడు"] },
          { value: "vendor", label: { en: "Street vendor", hi: "रेहड़ी-पटरी", ta: "தெரு வியாபாரி", te: "వీధి వ్యాపారి" }, synonyms: ["vendor", "hawker", "shop", "thela", "rehdi", "रेहड़ी", "ठेला", "दुकान", "फेरीवाला", "வியாபாரி", "கடை", "వ్యాపారి", "దుకాణం"] },
          { value: "salaried", label: { en: "Salaried job", hi: "नौकरी", ta: "சம்பள வேலை", te: "జీతం ఉద్యోగం" }, synonyms: ["salaried", "salary", "job", "office", "service", "naukri", "नौकरी", "तनख्वाह", "सैलरी", "சம்பளம்", "வேலை", "ఉద్యోగం", "జీతం"] },
          { value: "other", label: { en: "Other", hi: "अन्य", ta: "மற்றவை", te: "ఇతరం" }, synonyms: ["other", "others", "nothing", "none", "अन्य", "और", "कुछ और", "மற்றவை", "வேறு", "ఇతరం", "వేరే"] },
        ],
      },
    ],
    documents: [
      { en: "Aadhaar card", hi: "आधार कार्ड", ta: "ஆதார் அட்டை", te: "ఆధార్ కార్డ్" },
      { en: "Ration card (for family details)", hi: "राशन कार्ड (परिवार की जानकारी के लिए)", ta: "ரேஷன் கார்டு", te: "రేషన్ కార్డ్" },
      { en: "Mobile number linked to Aadhaar", hi: "आधार से जुड़ा मोबाइल नंबर", ta: "ஆதாருடன் இணைந்த கைபேசி எண்", te: "ఆధార్‌తో లింక్ అయిన మొబైల్ నంబర్" },
    ],
  },
];

export function getForm(id: string): VoiceForm | undefined {
  return VOICE_FORMS.find((f) => f.id === id);
}

// ---------- Eligibility (indicative, based on published scheme rules) ----------
export interface EligibilityResult {
  eligible: boolean;
  label: L10n;
  reasons: L10n[];
  cardType?: string;
}

type Answers = Record<string, string | number | boolean | null | undefined>;

export function checkEligibility(formId: string, a: Answers): EligibilityResult {
  const reasons: L10n[] = [];
  const no = (en: string, hi: string, ta: string, te: string) => reasons.push({ en, hi, ta, te });
  const yes: L10n = { en: "Likely eligible", hi: "संभवतः पात्र", ta: "தகுதி இருக்க வாய்ப்பு", te: "అర్హత ఉండే అవకాశం" };
  const notYes: L10n = { en: "Likely not eligible", hi: "संभवतः पात्र नहीं", ta: "தகுதி இல்லாமல் இருக்கலாம்", te: "అర్హత లేకపోవచ్చు" };
  const num = (k: string) => Number(a[k] ?? 0);

  if (formId === "pm-kisan") {
    if (num("landAcres") <= 0) no("You must own cultivable land in your name.", "आपके नाम पर खेती योग्य ज़मीन होनी चाहिए।", "உங்கள் பெயரில் விவசாய நிலம் இருக்க வேண்டும்.", "మీ పేరు మీద సాగు భూమి ఉండాలి.");
    if (a.incomeTaxPayer === true) no("Families that pay income tax are excluded.", "आयकर देने वाले परिवार इस योजना से बाहर हैं।", "வருமான வரி செலுத்தும் குடும்பங்கள் விலக்கப்பட்டுள்ளன.", "ఆదాయపు పన్ను చెల్లించే కుటుంబాలు మినహాయించబడ్డాయి.");
    if (a.govtEmployee === true) no("Families with a government employee or pensioner are excluded.", "सरकारी कर्मचारी या पेंशनभोगी वाले परिवार बाहर हैं।", "அரசு ஊழியர் / ஓய்வூதியர் உள்ள குடும்பங்கள் விலக்கப்பட்டுள்ளன.", "ప్రభుత్వ ఉద్యోగి / పెన్షనర్ ఉన్న కుటుంబాలు మినహాయించబడ్డాయి.");
    if (a.bankLinked === false) reasons.push({ en: "Link your bank account to Aadhaar before payment can be released (not a rejection).", hi: "पैसा आने के लिए बैंक खाते को आधार से जोड़ें (यह अस्वीकृति नहीं है)।", ta: "பணம் வர வங்கி கணக்கை ஆதாருடன் இணைக்கவும்.", te: "డబ్బు రావడానికి బ్యాంక్ ఖాతాను ఆధార్‌తో లింక్ చేయండి." });
    const blocking = num("landAcres") <= 0 || a.incomeTaxPayer === true || a.govtEmployee === true;
    return { eligible: !blocking, label: blocking ? notYes : yes, reasons };
  }

  if (formId === "ration-card") {
    const perHead = num("annualIncome") / Math.max(1, num("familyMembers"));
    let cardType = "APL";
    if (num("annualIncome") <= 60000) cardType = "AAY (Antyodaya)";
    else if (num("annualIncome") <= 180000 || perHead <= 30000) cardType = "PHH (Priority household)";
    reasons.push({
      en: `Suggested card type: ${cardType}.`, hi: `सुझाया गया कार्ड: ${cardType}।`,
      ta: `பரிந்துரைக்கப்பட்ட அட்டை: ${cardType}.`, te: `సూచించిన కార్డ్: ${cardType}.`,
    });
    return { eligible: true, label: yes, reasons, cardType };
  }

  if (formId === "ayushman") {
    const senior = num("age") >= 70;
    const poor = num("annualIncome") <= 250000 || a.houseType === "kutcha" || a.occupation === "labourer" || a.occupation === "vendor";
    if (senior) reasons.push({ en: "Everyone aged 70+ is covered under Ayushman Vay Vandana.", hi: "70 साल से ऊपर के सभी लोग आयुष्मान वय वंदना में शामिल हैं।", ta: "70 வயதுக்கு மேற்பட்ட அனைவருக்கும் ஆயுஷ்மான் வய வந்தனா உண்டு.", te: "70 ఏళ్లు పైబడిన అందరికీ ఆయుష్మాన్ వయ వందన వర్తిస్తుంది." });
    if (!senior && !poor) no("Coverage is mainly for low-income, kutcha-house or informal-worker families.", "यह योजना मुख्यतः कम आय, कच्चे घर या असंगठित मज़दूर परिवारों के लिए है।", "குறைந்த வருமானம், குடிசை வீடு அல்லது முறைசாரா தொழிலாளர் குடும்பங்களுக்கானது.", "తక్కువ ఆదాయం, పూరిల్లు లేదా అసంఘటిత కార్మిక కుటుంబాల కోసం.");
    if (a.occupation === "salaried") reasons.push({ en: "Salaried families are usually covered by employer insurance instead.", hi: "नौकरीपेशा परिवार आमतौर पर नियोक्ता बीमा में आते हैं।", ta: "சம்பளம் பெறுபவர்கள் பொதுவாக நிறுவன காப்பீட்டில் வருவர்.", te: "జీతం పొందే కుటుంబాలు సాధారణంగా యజమాని బీమాలో ఉంటాయి." });
    const ok = senior || poor;
    return { eligible: ok, label: ok ? yes : notYes, reasons };
  }

  return { eligible: true, label: yes, reasons };
}
