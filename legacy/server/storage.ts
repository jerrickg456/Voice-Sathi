import { type User, type InsertUser, type Scheme, type InsertScheme, type UserProfile, type InsertUserProfile } from "@shared/schema";
import { randomUUID } from "crypto";

type LanguageKey = keyof Scheme['title'];

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllSchemes(): Promise<Scheme[]>;
  getScheme(id: string): Promise<Scheme | undefined>;
  getSchemesByCategory(category: string): Promise<Scheme[]>;
  createScheme(scheme: InsertScheme): Promise<Scheme>;
  searchSchemes(query: string, language: LanguageKey): Promise<(Scheme & { score: number })[]>;
  
  getUserProfile(id: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(id: string, profile: Partial<InsertUserProfile>): Promise<UserProfile | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private schemes: Map<string, Scheme>;
  private userProfiles: Map<string, UserProfile>;

  constructor() {
    this.users = new Map();
    this.schemes = new Map();
    this.userProfiles = new Map();
    this.initializeSchemes();
  }

  private initializeSchemes() {
    const initialSchemes: Scheme[] = [
      {
        id: "pm-kisan",
        title: { en: "PM-KISAN Scheme", hi: "पीएम-किसान योजना", ta: "பிஎம்-கிசான் திட்டம்", te: "పిఎం-కిసాన్ పథకం" },
        category: "farmer",
        type: { en: "Financial Assistance", hi: "वित्तीय सहायता", ta: "நிதி உதவி", te: "ఆర్థిక సహాయం" },
        description: { en: "Income support for land-holding farmer families.", hi: "भूमि-धारक किसान परिवारों को आय सहायता।", ta: "நிலம் வைத்திருக்கும் விவசாய குடும்பங்களுக்கு வருமான ஆதரவு.", te: "భూమి-హోల్డింగ్ రైతు కుటుంబాలకు ఆదాయ మద్దతు।" },
        benefits: { en: ["₹6,000 per year"], hi: ["प्रति वर्ष ₹6,000"], ta: ["ஆண்டுக்கு ₹6,000"], te: ["సంవత్సరానికి ₹6,000"] },
        eligibility: { en: ["Land-holding farmer families"], hi: ["भूमि-धारक किसान परिवार"], ta: ["நிலம் வைத்திருக்கும் விவசாய குடும்பங்கள்"], te: ["భూమి-హోల్డింగ్ రైతు కుటుంబాలు"] },
        documents: { en: ["Aadhaar Card"], hi: ["आधार कार्ड"], ta: ["ஆதார் அட்டை"], te: ["ఆధార్ కార్డ్"] },
        applicationProcess: { en: ["Visit PM-KISAN portal"], hi: ["पीएम-किसान पोर्टल पर जाएं"], ta: ["பிஎம்-கிசான் போர்ட்டலைப் பார்வையிடவும்"], te: ["పిఎం-కిసాన్ పోర్టల్‌ను సందర్శించండి"] },
        keywords: {
            en: ["farmer", "agriculture", "kisan", "pmkisan", "land", "financial", "income"],
            hi: ["किसान", "खेती", "कृषि", "पीएमकिसान", "भूमि", "वित्तीय", "आय"],
            ta: ["விவசாயி", "விவசாயம்", "கிசான்", "பிஎம்கிசான்", "நிலம்", "நிதி", "வருமானம்"],
            te: ["రైతు", "వ్యవసాయం", "కిసాన్", "పిఎంకిసాన్", "భూమి", "ఆర్థిక", "ఆదాయం"]
        },
        officialWebsite: "https://pmkisan.gov.in", helpline: "155261 / 011-24300606", targetGroup: "farmer", ageRange: "18+", maxIncome: 200000, documentsRequired: 3, status: "active",
        image:"/images/kisan.jpg"

      },
      {
        id: "ration-card",
        title: { en: "Ration Card Services", hi: "राशन कार्ड सेवाएं", ta: "ரேஷன் கார்டு சேவைகள்", te: "రేషన్ కార్డ్ సేవలు" },
        category: "bpl",
        type: { en: "Food Security", hi: "खाद्य सुरक्षा", ta: "உணவு பாதுகாப்பு", te: "ఆహార భద్రత" },
        description: { en: "Purchase subsidized food grains.", hi: "सब्सिडी वाले खाद्यान्न खरीदें।", ta: "மானிய விலையில் உணவு தானியங்களை வாங்கவும்.", te: "సబ్సిడీ ఆహార ధాన్యాలు కొనుగోలు చేయండి।" },
        benefits: { en: ["Subsidized food grains", "Identity and address proof"], hi: ["सब्सिडी वाले खाद्यान्न", "पहचान और पते का प्रमाण"], ta: ["மானிய விலையில் உணவு தானியங்கள்", "அடையாளம் மற்றும் முகவரி சான்று"], te: ["సబ్సిడీ ఆహార ధాన్యాలు", "గుర్తింపు మరియు చిరునామా రుజువు"] },
        eligibility: { en: ["Families below poverty line"], hi: ["गरीबी रेखा से नीचे के परिवार"], ta: ["வறுமைக் கோட்டிற்கு கீழ் உள்ள குடும்பங்கள்"], te: ["దారిத்ర్యరేఖకు దిగువన ఉన్న కుటుంబాలు"] },
        documents: { en: ["Address Proof", "Identity Proof", "Income Certificate"], hi: ["पते का प्रमाण", "पहचान पत्र", "आय प्रमाण पत्र"], ta: ["முகவரி சான்று", "அடையாள சான்று", "வருமான சான்றிதழ்"], te: ["చిరునామా రుజువు", "గుర్తింపు రుజువు", "ఆదాయ ధృవీకరణ పత్రం"] },
        applicationProcess: { en: ["Visit local Food & Civil Supplies office"], hi: ["स्थानीय खाद्य और नागरिक आपूर्ति कार्यालय पर जाएं"], ta: ["உள்ளூர் உணவு மற்றும் குடிமைப் பொருள் வழங்கல் அலுவலகத்தைப் பார்வையிடவும்"], te: ["స్థానిక ఆహార & పౌర సరఫరాల కార్యాలయాన్ని సందర్శించండి"] },
        keywords: {
            en: ["ration", "card", "food", "grains", "bpl", "poverty", "subsidized"],
            hi: ["राशन", "कार्ड", "भोजन", "अनाज", "बीपीएल", "गरीबी", "सब्सिडी"],
            ta: ["ரேஷன்", "கார்டு", "உணவு", "தானியங்கள்", "வறுமை", "மானியம்"],
            te: ["రేషన్", "కార్డ్", "ఆహారం", "ధాన్యాలు", "దారిద్ర్యం", "సబ్సిడీ"]
        },
        officialWebsite: "State Food Department websites", helpline: "State-specific helpline numbers", targetGroup: "poor_families", ageRange: "0+", maxIncome: null, documentsRequired: 2, status: "active",
        image:"/images/ration.jpg"
      },
      {
        id: "pmay",
        title: { en: "Pradhan Mantri Awas Yojana (PMAY)", hi: "प्रधानमंत्री आवास योजना (पीएमएवाई)", ta: "பிரதான் மந்திரி ஆவாஸ் யோஜனா (பிஎம்ஏஒய்)", te: "ప్రధానమంత్రి ఆవాస్ యోజన (పీఎంఏవై)" },
        category: "general",
        type: { en: "Housing & Urban Development", hi: "आवास एवं शहरी विकास", ta: "வீட்டுவசதி மற்றும் நகர்ப்புற மேம்பாடு", te: "గృహ మరియు పట్టణ అభివృద్ధి" },
        description: { en: "A government initiative to provide affordable housing to all eligible urban and rural poor by 2022.", hi: "2022 तक सभी पात्र शहरी और ग्रामीण गरीबों को किफायती आवास प्रदान करने के लिए एक सरकारी पहल।", ta: "2022க்குள் அனைத்து தகுதியான நகர்ப்புற மற்றும் கிராமப்புற ஏழைகளுக்கும் மலிவு விலை வீடுகளை வழங்குவதற்கான ஒரு அரசு முயற்சி.", te: "2022 నాటికి అర్హులైన పట్టణ మరియు గ్రామీణ పేదలందరికీ సరసమైన గృహాలను అందించడానికి ఒక ప్రభుత్వ కార్యక్రమం." },
        benefits: {
            en: ["Financial assistance for house construction or purchase", "Interest subsidy on home loans", "Affordable housing for all"],
            hi: ["घर निर्माण या खरीद के लिए वित्तीय सहायता", "गृह ऋण पर ब्याज सब्सिडी", "सभी के लिए किफायती आवास"],
            ta: ["வீடு கட்டுதல் அல்லது வாங்குவதற்கு நிதி உதவி", "வீட்டுக் கடன்களுக்கு வட்டி மானியம்", "அனைவருக்கும் மலிவு விலை வீடு"],
            te: ["గృహ నిర్మాణం లేదా కొనుగోలుకు ఆర్థిక సహాయం", "గృహ రుణాలపై వడ్డీ రాయితీ", "అందరికీ సరసమైన గృహాలు"]
        },
        eligibility: { en: ["Economically Weaker Section (EWS)", "Low Income Group (LIG)", "Middle Income Group (MIG)", "No pakka house in own name"], hi: ["आर्थिक रूप से कमजोर वर्ग (ईडब्ल्यूएस)", "निम्न आय वर्ग (एलआईजी)", "मध्यम आय वर्ग (एमआईजी)", "अपने नाम पर कोई पक्का घर नहीं"], ta: ["பொருளாதார ரீதியாக நலிந்த பிரிவு (EWS)", "குறைந்த வருவாய் பிரிவு (LIG)", "நடுத்தர வருவாய் பிரிவு (MIG)", "சொந்தமாக பக்கா வீடு இல்லாதவர்கள்"], te: ["ఆర్థికంగా బలహీన వర్గం (EWS)", "తక్కువ ఆదాయ వర్గం (LIG)", "మధ్య ఆదాయ వర్గం (MIG)", "స్వంత పేరున పక్కా ఇల్లు లేనివారు"] },
        documents: { en: ["Aadhaar Card", "Income Certificate", "Bank Account Details", "Address Proof"], hi: ["आधार कार्ड", "आय प्रमाण पत्र", "बैंक खाता विवरण", "पते का प्रमाण"], ta: ["ஆதார் அட்டை", "வருமான சான்றிதழ்", "வங்கி கணக்கு விவரங்கள்", "முகவரி சான்று"], te: ["ఆధార్ కార్డ్", "ఆదాయ ధృవీకరణ పత్రం", "బ్యాంకు ఖాతా వివరాలు", "చిరునామా రుజువు"] },
        applicationProcess: { en: ["Online application via PMAY website", "Offline via CSC or Banks"], hi: ["पीएमएवाई वेबसाइट के माध्यम से ऑनलाइन आवेदन", "सीएससी या बैंकों के माध्यम से ऑफलाइन"], ta: ["பிஎம்ஏஒய் வலைத்தளம் மூலம் ஆன்லைன் விண்ணப்பம்", "சிஎஸ்சி அல்லது வங்கிகள் மூலம் ஆஃப்லைன்"], te: ["పీఎంఏవై వెబ్‌సైట్ ద్వారా ఆన్‌లైన్ దరఖాస్తు", "సీఎస్‌సీ లేదా బ్యాంకుల ద్వారా ఆఫ్‌లైన్"] },
        keywords: {
            en: ["housing", "house", "home", "awas", "yojana", "loan", "subsidy", "construction", "urban", "rural", "shelter", "affordable"],
            hi: ["आवास", "घर", "योजना", "लोन", "सब्सिडी", "निर्माण", "शहरी", "ग्रामीण", "किफायती"],
            ta: ["வீட்டுவசதி", "வீடு", "திட்டம்", "கடன்", "மானியம்", "கட்டுமானம்", "நகர்ப்புற", "கிராமப்புற", "மலிவு"],
            te: ["గృహ", "ఇల్లు", "పథకం", "రుణం", "సబ్సిడీ", "నిర్మాణం", "పట్టణ", "గ్రామీణ", "సరసమైన"]
        },
        officialWebsite: "https://pmaymis.gov.in", helpline: "1800116163", targetGroup: "poor_families", ageRange: "18+", maxIncome: null, documentsRequired: 4, status: "active",
        image: "/images/awas-yojana.jpg"
      },
      {
        id: "sba",
        title: { en: "Swachh Bharat Abhiyan (SBA)", hi: "स्वच्छ भारत अभियान (एसबीए)", ta: "சுவச் பாரத் அபியான் (எஸ்.பி.ஏ)", te: "స్వచ్ఛ భారత్ అభియాన్ (ఎస్బీఏ)" },
        category: "general",
        type: { en: "Sanitation & Cleanliness", hi: "स्वच्छता और सफाई", ta: "சுகாதாரம் மற்றும் தூய்மை", te: "పారిసుధ్యం మరియు పరిశుభ్రత" },
        description: { en: "A nationwide campaign to achieve universal sanitation coverage and promote cleanliness in India.", hi: "भारत में सार्वभौमिक स्वच्छता कवरेज प्राप्त करने और सफाई को बढ़ावा देने के लिए एक राष्ट्रव्यापी अभियान।", ta: "இந்தியாவில் உலகளாவிய சுகாதார கவரேஜை அடைவதற்கும் தூய்மையை மேம்படுத்துவதற்கும் ஒரு நாடு தழுவிய பிரச்சாரம்.", te: "భారతదేశంలో సార్వత్రిక పారిశుధ్య కవరేజ్ సాధించడానికి మరియు పరిశుభ్రతను ప్రోత్సహించడానికి ఒక దేశవ్యాప్త ప్రచారం." },
        benefits: {
            en: ["Improved public health and quality of life", "Open Defecation Free (ODF) status for villages/cities", "Better waste management systems"],
            hi: ["बेहतर सार्वजनिक स्वास्थ्य और जीवन की गुणवत्ता", "ग्रामों/शहरों के लिए खुले में शौच मुक्त (ओडीएफ) स्थिति", "बेहतर अपशिष्ट प्रबंधन प्रणाली"],
            ta: ["மேம்படுத்தப்பட்ட பொது சுகாதாரம் மற்றும் வாழ்க்கைத் தரம்", "கிராமங்கள்/நகரங்களுக்கு திறந்தவெளி மலம் கழித்தல் இல்லாத (ODF) நிலை", "சிறந்த கழிவு மேலாண்மை அமைப்புகள்"],
            te: ["మెరుగైన ప్రజారోగ్యం మరియు జీవన నాణ్యత", "గ్రామాలు/నగరాలకు బహిరంగ మలవిసర్జన రహిత (ODF) స్థితి", "మెరుగైన వ్యర్థాల నిర్వహణ వ్యవస్థలు"]
        },
        eligibility: { en: ["All citizens (for participation and awareness)", "Households (for individual household latrine construction incentives)"], hi: ["सभी नागरिक (भागीदारी और जागरूकता के लिए)", "परिवार (व्यक्तिगत घरेलू शौचालय निर्माण प्रोत्साहन के लिए)"], ta: ["அனைத்து குடிமக்கள் (பங்கேற்பு மற்றும் விழிப்புணர்வுக்காக)", "குடும்பங்கள் (தனிநபர் வீட்டுக் கழிப்பறை கட்டுமான ஊக்கத்தொகைக்காக)"], te: ["అందరూ పౌరులు (పాల్గొనడం మరియు అవగాహన కోసం)", "కుటుంబాలు (వ్యక్తిగత గృహ మరుగుదొడ్డి నిర్మాణ ప్రోత్సాహకాల కోసం)"] },
        documents: { en: ["Aadhaar Card (for incentives)", "Application form (for individual latrine construction)"], hi: ["आधार कार्ड (प्रोत्साहन के लिए)", "आवेदन पत्र (व्यक्तिगत शौचालय निर्माण के लिए)"], ta: ["ஆதார் அட்டை (ஊக்கத்தொகைக்கு)", "விண்ணப்ப படிவம் (தனிநபர் கழிப்பறை கட்டுமானத்திற்கு)"], te: ["ఆధార్ కార్డ్ (ప్రోత్సాహకాల కోసం)", "దరఖాస్తు ఫారమ్ (వ్యక్తిగత మరుగుదొడ్డి నిర్మాణం కోసం)"] },
        applicationProcess: { en: ["No direct application for general public; incentives via local bodies or specific campaigns"], hi: ["आम जनता के लिए कोई सीधा आवेदन नहीं; स्थानीय निकायों या विशिष्ट अभियानों के माध्यम से प्रोत्साहन"], ta: ["பொதுமக்களுக்கு நேரடி விண்ணப்பம் இல்லை; உள்ளூர் அமைப்புகள் அல்லது குறிப்பிட்ட பிரச்சாரங்கள் மூலம் ஊக்கத்தொகை"], te: ["సాధారణ ప్రజలకు ప్రత్యక్ష దరఖాస్తు లేదు; స్థానిక సంస్థలు లేదా నిర్దిட்ட ప్రచారాల ద్వారా ప్రోత్సాహకాలు"] },
        keywords: {
            en: ["clean", "cleanliness", "swachh", "swachhata", "toilet", "sanitation", "waste", "garbage", "health", "india", "mission", "abhijan"],
            hi: ["स्वच्छ", "सफाई", "शौचालय", "स्वच्छता", "कचरा", "स्वास्थ्य", "भारत", "अभियान"],
            ta: ["சுத்தமான", "சுகாதாரம்", "கழிப்பறை", "துப்புரவு", "கழிவு", "ஆரோக்கியம்", "இந்தியா", "பணி", "அபியான்"],
            te: ["స్వచ్ఛ", "పరిశుభ్రత", "టాయిలెట్", "పారిశుధ్యం", "వ్యర్థాలు", "ఆరోగ్యం", "భారత్", "మిషన్", "అభియాన్"]
        },
        officialWebsite: "https://swachhbharatmission.gov.in", helpline: "1800111115", targetGroup: "all_citizens", ageRange: "0+", maxIncome: null, documentsRequired: 1, status: "active",
        image:"/images/swach-bharat.jpg"
      },
      {
        id: "pan-card",
        title: { en: "PAN Card Services", hi: "पैन कार्ड सेवाएं", ta: "பான் கார்டு சேவைகள்", te: "పాన్ కార్డ్ సేవలు" },
        category: "general",
        type: { en: "Identity Document", hi: "पहचान दस्तावेज़", ta: "அடையாள ஆவணம்", te: "గుర్తింపు పత్రం" },
        description: { en: "Permanent Account Number (PAN) is a unique ten-character alphanumeric identifier issued by the Income Tax Department.", hi: "स्थायी खाता संख्या (पैन) आयकर विभाग द्वारा जारी एक अद्वितीय दस-वर्ण का अल्फ़ान्यूमेरिक पहचानकर्ता है।", ta: "நிரந்தர கணக்கு எண் (பான்) என்பது வருமான வரித் துறையால் வழங்கப்படும் ஒரு தனித்துவமான பத்து எழுத்துக்கள் கொண்ட எண்ணெழுத்து அடையாளங்காட்டி ஆகும்.", te: "శాశ్వత ఖాతా సంఖ్య (పాన్) అనేది ఆదాయపు పన్ను శాఖ జారీ చేసిన ప్రత్యేకమైన పది-అక్షరాల ఆల్ఫాన్యూమరిక్ ఐడెంటిఫైయర్." },
        benefits: { en: ["Unique identity for tax purposes", "Required for financial transactions"], hi: ["कर उद्देश्यों के लिए अद्वितीय पहचान", "वित्तीय लेनदेन के लिए आवश्यक"], ta: ["வரி நோக்கங்களுக்கான தனித்துவமான அடையாளம்", "நிதி பரிவர்த்தனைகளுக்குத் தேவைப்படும்"], te: ["పన్ను ప్రయోజనాల కోసం ప్రత్యేక గుర్తింపు", "ఆర్థిక లావాదేవీలకు అవసరం"] },
        eligibility: { en: ["Indian citizens and foreign nationals", "Any age (for minors, parents can apply)"], hi: ["भारतीय नागरिक और विदेशी नागरिक", "कोई भी उम्र (नाबालिगों के लिए, माता-पिता आवेदन कर सकते हैं)"], ta: ["இந்திய குடிமக்கள் மற்றும் வெளிநாட்டு நாட்டவர்கள்", "எந்த வயதிலும் (சிறார்களுக்கு, பெற்றோர்கள் விண்ணப்பிக்கலாம்)"], te: ["భారతీయ పౌరులు మరియు విదేశీ పౌరులు", "ఏ వయస్సు వారైనా (మైనర్లకు, తల్లిదండ్రులు దరఖాస్తు చేసుకోవచ్చు)"] },
        documents: { en: ["Identity Proof (Aadhaar/Passport)", "Address Proof (Aadhaar/Utility Bills)"], hi: ["पहचान प्रमाण (आधार/पासपोर्ट)", "पता प्रमाण (आधार/यूटिलिटी बिल)"], ta: ["அடையாளச் சான்று (ஆதார்/பாஸ்போர்ட்)", "முகவரிச் சான்று (ஆதார்/பயன்பாட்டு பில்கள்)"], te: ["గుర్తింపు రుజువు (ఆధార్/పాస్‌పోర్ట్)", "చిరునామా రుజువు (ఆధార్/యుటిలిటీ బిల్లులు)"] },
        applicationProcess: { en: ["Visit NSDL/UTIITSL website", "Fill Form 49A", "Submit required documents"], hi: ["एनएसडीएल/यूटीआईआईटीएसएल वेबसाइट पर जाएं", "फॉर्म 49ए भरें", "आवश्यक दस्तावेज़ जमा करें"], ta: ["என்எஸ்.டி.எல்/யூ.டி.ஐ.ஐ.டி.எஸ்.எல் வலைத்தளத்தைப் பார்வையிடவும்", "படிவம் 49ஏ ஐ நிரப்பவும்", "தேவையான ஆவணங்களைச் சமர்ப்பிக்கவும்"], te: ["ఎన్‌ఎస్‌డిఎల్/యుటిఐఐటిఎస్ఎల్ వెబ్‌సైట్‌ను సందర్శించండి", "ఫారం 49ఎ నింపండి", "పత్రాలను సమర్పించండి"] },
        keywords: { en: ["pan", "card", "income tax", "tax", "financial", "identity"], hi: ["पैन", "कार्ड", "आयकर", "कर", "वित्तीय", "पहचान"], ta: ["பான்", "கார்டு", "வருமான வரி", "வரி", "நிதி", "அடையாளம்"], te: ["పాన్", "కార్డ్", "ఆదాయపు పన్ను", "పన్ను", "ఆర్థిక", "గుర్తింపు"] },
        officialWebsite: "https://www.incometax.gov.in", helpline: "020-27218080", targetGroup: "citizens", ageRange: "Any", maxIncome: null, documentsRequired: 2, status: "active",
        image: "/images/pan.jpg"
      },
      {
        id: "voter-id",
        title: { en: "Voter ID Services", hi: "वोटर आईडी सेवाएं", ta: "வாக்காளர் அடையாள அட்டை சேவைகள்", te: "వోటర్ ఐడి సేవలు" },
        category: "general",
        type: { en: "Identity Document", hi: "पहचान दस्तावेज़", ta: "அடையாள ஆவணம்", te: "గుర్తింపు పత్రం" },
        description: { en: "Voter Identity Card (EPIC) is an identity document issued by the Election Commission of India to eligible voters.", hi: "वोटर पहचान पत्र (ईपीआईसी) भारत निर्वाचन आयोग द्वारा पात्र मतदाताओं को जारी किया गया एक पहचान दस्तावेज़ है।", ta: "வாக்காளர் அடையாள அட்டை (EPIC) என்பது இந்திய தேர்தல் ஆணையத்தால் தகுதியுள்ள வாக்காளர்களுக்கு வழங்கப்படும் ஒரு அடையாள ஆவணம் ஆகும்.", te: "వోటర్ ఐడెంటిటీ కార్డ్ (EPIC) అనేది భారత ఎన్నికల సంఘం ద్వారా అర్హులైన ఓటర్లకు జారీ చేయబడిన గుర్తింపు పత్రం." },
        benefits: { en: ["Right to vote in elections", "Valid identity proof"], hi: ["चुनावों में वोट देने का अधिकार", "वैध पहचान प्रमाण"], ta: ["தேர்தல்களில் வாக்களிக்கும் உரிமை", "சரியான அடையாளச் சான்று"], te: ["ఓటు హక్కు", "గుర్తింపు రుజువు"] },
        eligibility: { en: ["Indian citizens only", "Age: 18+ years", "Resident of the constituency"], hi: ["केवल भारतीय नागरिक", "आयु: 18+ वर्ष", "निर्वाचन क्षेत्र का निवासी"], ta: ["இந்திய குடிமக்கள் மட்டுமே", "வயது: 18+ ஆண்டுகள்", "தொகுதியின் குடியிருப்பாளர்"], te: ["భారతీయ పౌరులు మరియు విదేశీ పౌరులు", "ఏ వయస్సు వారైనా (మైనర్లకు, తల్లిదండ్రులు దరఖాస్తు చేసుకోవచ్చు)"] },
        documents: { en: ["Age Proof (Birth Certificate)", "Address Proof (Aadhaar/Utility Bills)"], hi: ["आयु प्रमाण (जन्म प्रमाण पत्र)", "पता प्रमाण (आधार/यूटिलिटी बिल)"], ta: ["வயதுச் சான்று (பிறப்புச் சான்றிதழ்)", "முகவரிச் சான்று (ஆதார்/பயன்பாட்டு பில்கள்)"], te: ["వయస్సు రుజువు (పుట్టిన సర్టిఫికేట్)", "చిరునామా రుజువు (ఆధార్/యుటిలిటీ బిల్లులు)"] },
        applicationProcess: { en: ["Visit National Voters Service Portal", "Fill Form 6", "Submit documents"], hi: ["राष्ट्रीय मतदाता सेवा पोर्टल पर जाएं", "फॉर्म 6 भरें", "दस्तावेज़ जमा करें"], ta: ["தேசிய வாக்காளர் சேவை போர்ட்டலைப் பார்வையிடவும்", "படிவம் 6ஐ நிரப்பவும்", "ஆவணங்களைச் சமர்ப்பிக்கவும்"], te: ["జాతీయ ఓటర్ల సేవ పోర్టల్‌ను సందర్శించండి", "ఫారం 6 నింపండి", "పత్రాలను సమర్పించండి"] },
        keywords: { en: ["voter", "id", "election", "vote", "epic"], hi: ["वोटर", "आईडी", "चुनाव", "वोट", "ईपीआईसी"], ta: ["வாக்காளர்", "அடையாள அட்டை", "தேர்தல்", "வாக்கு"], te: ["వోటర్", "ఐడి", "ఎన్నికలు", "ఓటు"] },
        officialWebsite: "https://voters.eci.gov.in", helpline: "1950", targetGroup: "citizens", ageRange: "18+", maxIncome: null, documentsRequired: 2, status: "active",
        image: "/images/voter.jpg"
      },
      {
        id: "aadhaar",
        title: { en: "Aadhaar Card Services", hi: "आधार कार्ड सेवाएं", ta: "ஆதார் அட்டை சேவைகள்", te: "ఆధార్ కార్డ్ సేవలు" },
        category: "general",
        type: { en: "Identity Document", hi: "पहचान दस्तावेज़", ta: "அடையாள ஆவணம்", te: "గుర్తింపు పత్రం" },
        description: { en: "Aadhaar is a 12-digit unique identity number issued by UIDAI to residents of India based on biometric and demographic data.", hi: "आधार भारतीय निवासियों को यूआईडीएआई द्वारा बायोमेट्रिक और जनसांख्यिकीय डेटा के आधार पर जारी किया गया 12-अंकीय अद्वितीय पहचान संख्या है।", ta: "ஆதார் என்பது பயோமெட்ரிக் மற்றும் மக்கள்தொகை தரவுகளின் அடிப்படையில் இந்திய குடியிருப்பாளர்களுக்கு UIDAI ஆல் வழங்கப்படும் 12 இலக்க தனித்துவமான அடையாள எண் ஆகும்.", te: "ఆధార్ అనేది బయోமெட்ரிக் మరియు జనాభా సంబంధిత డేటా ఆధారంగా భారతదేశ నివాసితులకు UIDAI జారీ చేసిన 12-అంకెల ప్రత్యేక గుర్తింపు సంఖ్య." },
        benefits: { en: ["Unique identity for residents", "Digital identity verification", "Access to government services"], hi: ["निवासियों के लिए अद्वितीय पहचान", "डिजिटल पहचान सत्यापन", "सरकारी सेवाओं तक पहुंच"], ta: ["குடியிருப்பாளர்களுக்கான தனித்துவமான அடையாளம்", "டிஜிட்டல் அடையாள சரிபார்ப்பு", "அரசு சேவைகளுக்கான அணுகல்"], te: ["నివాసితులకు ప్రత్యేక గుర్తింపు", "డిజిటల్ గుర్తింపు ధృవీకరణ", "ప్రభుత్వ సేవలకు ప్రాప్యత"] },
        eligibility: { en: ["All residents of India", "Any age (including infants)"], hi: ["भारत के सभी निवासी", "कोई भी उम्र (शिशुओं सहित)"], ta: ["இந்தியாவின் அனைத்து குடியிருப்பாளர்கள்", "எந்த வயதிலும் (குழந்தைகள் உட்பட)"], te: ["భారతదేశంలోని అందరూ నివాసితులు", "ఏ వయస్సు వారైనా (శిశువులతో సహా)"] },
        documents: { en: ["Proof of Identity (POI)", "Proof of Address (POA)"], hi: ["पहचान का प्रमाण (पीओआई)", "पते का प्रमाण (पीओए)"], ta: ["அடையாளச் சான்று (POI)", "முகவரிச் சான்று (POA)"], te: ["గుర్తింపు రుజువు (POI)", "చిరునామా రుజువు (POA)"] },
        applicationProcess: { en: ["Visit nearest Aadhaar enrollment center", "Fill enrollment form", "Provide biometric data"], hi: ["निकटतम आधार नामांकन केंद्र पर जाएं", "नामांकन फॉर्म भरें", "बायोमेट्रिक डेटा प्रदान करें"], ta: ["அருகிலுள்ள ஆதார் பதிவு மையத்தைப் பார்வையிடவும்", "பதிவுப் படிவத்தை நிரப்பவும்", "பயோமெட்ரிக் தரவை வழங்கவும்"], te: ["సమీప ఆధార్ నమోదు కేంద్రాన్ని సందర్శించండి", "నమోదు ఫారమ్ నింపండి", "బయోమెట్రిక్ డేటాను అందించండి"] },
        keywords: { en: ["aadhaar", "card", "uidai", "identity", "biometric"], hi: ["आधार", "कार्ड", "यूआईडीएआई", "पहचान", "बायोमेट्रिक"], ta: ["ஆதார்", "கார்டு", "யுஐடிஏஐ", "அடையாளம்"], te: ["ఆధార్", "కార్డ్", "యుఐడిఎఐ", "గుర్తింపు"] },
        officialWebsite: "https://uidai.gov.in", helpline: "1947", targetGroup: "all_citizens", ageRange: "0+", maxIncome: null, documentsRequired: 2, status: "active",
        image:  "/images/aadhar.jpg"
      },
      {
        id: "ayushman-bharat",
        title: { en: "Ayushman Bharat - PMJAY", hi: "आयुष्मान भारत - पीएमजेएवाई", ta: "ஆயுஷ்மான் பாரத் - பிஎம்ஜேஏஒய்", te: "ఆయుష్మాన్ భారత్ - పిఎంజెఎవై" },
        category: "bpl",
        type: { en: "Health Insurance", hi: "स्वास्थ्य बीमा", ta: "சுகாதாரக் காப்பீடு", te: "ఆరోగ్య బీమా" },
        description: { en: "World's largest health insurance scheme providing health cover of ₹5 lakh per family per year for secondary and tertiary care hospitalization.", hi: "विश्व की सबसे बड़ी स्वास्थ्य बीमा योजना जो माध्यमिक और तृतीयक देखभाल अस्पताल में भर्ती के लिए प्रति परिवार प्रति वर्ष ₹5 लाख का स्वास्थ्य कवर प्रदान करती है।", ta: "இரண்டாம் நிலை மற்றும் மூன்றாம் நிலை மருத்துவமனை சிகிச்சைக்கு ஒரு குடும்பத்திற்கு ஆண்டுக்கு ₹5 லட்சம் சுகாதாரப் பாதுகாப்பு வழங்கும் உலகின் மிகப்பெரிய சுகாதார காப்பீட்டு திட்டம்.", te: "సెకండరీ మరియు టెర్షియరీ కేర్ హాస్పిటలైజేషన్ కోసం కుటుంబానికి సంవత్సరానికి ₹5 లక్షల ఆరోగ్య కవరేజీని అందించే ప్రపంచంలోనే అతిపెద్ద ఆరోగ్య బీమా పథకం." },
        benefits: { en: ["Health cover of ₹5 lakh per family per year", "Cashless and paperless access to services"], hi: ["प्रति परिवार प्रति वर्ष ₹5 लाख का स्वास्थ्य कवर", "सेवाओं तक कैशलेस और पेपरलेस पहुंच"], ta: ["ஒரு குடும்பத்திற்கு ஆண்டுக்கு ₹5 லட்சம் சுகாதாரப் பாதுகாப்பு", "சேவைகளுக்கு பணமில்லா மற்றும் காகிதமில்லா அணுகல்"], te: ["కుటుంబానికి సంవత్సరానికి ₹5 లక్షల ఆరోగ్య కవరేజ్", "సేవలకు నగదు రహిత మరియు కాగిత రహిత ప్రాప్యత"] },
        eligibility: { en: ["Families identified as per SECC 2011 database", "No age limit for family members"], hi: ["एसईसीसी 2011 डेटाबेस के अनुसार पहचाने गए परिवार", "परिवार के सदस्यों के लिए कोई आयु सीमा नहीं"], ta: ["SECC 2011 தரவுத்தளத்தின்படி அடையாளம் காணப்பட்ட குடும்பங்கள்", "குடும்ப உறுப்பினர்களுக்கு வயது வரம்பு இல்லை"], te: ["SECC 2011 డేటాబేస్ ప్రకారం గుర్తించబడిన కుటుంబాలు", "కుటుంబ సభ్యులకు వయోపరిమితి లేదు"] },
        documents: { en: ["Aadhaar Card", "SECC 2011 data verification"], hi: ["आधार कार्ड", "एसईसीसी 2011 डेटा सत्यापन"], ta: ["ஆதார் அட்டை", "SECC 2011 தரவு சரிபார்ப்பு"], te: ["ఆధార్ కార్డ్", "SECC 2011 డేటా ధృవీకరణ"] },
        applicationProcess: { en: ["Verification of eligibility through SECC 2011", "Generation of e-Cards at CSC"], hi: ["एसईसीसी 2011 के माध्यम से पात्रता का सत्यापन", "सीएससी पर ई-कार्ड का निर्माण"], ta: ["SECC 2011 மூலம் தகுதி சரிபார்ப்பு", "CSC இல் இ-கார்டுகளை உருவாக்குதல்"], te: ["SECC 2011 ద్వారా అర్హత ధிருப்புரவு", "CSC వద్ద ఇ-కార్డుల ఉత్పత్తి"] },
        keywords: { en: ["health", "insurance", "ayushman", "pmjay", "medical", "hospital", "bpl"], hi: ["स्वास्थ्य", "बीमा", "आयुष्मान", "पीएमजेएवाई", "चिकित्सा", "अस्पताल", "बीपीएल"], ta: ["சுகாதாரம்", "காப்பீடு", "ஆயுஷ்மான்", "பிஎம்ஜேஏஒய்", "மருத்துவம்", "மருத்துவமனை", "வறுமை"], te: ["ఆరోగ్యం", "బీమా", "ఆయుష్మాన్", "పిఎంజెఎవై", "వైద్య", "ఆసుపత్రి", "బీపీఎల్"] },
        officialWebsite: "https://pmjay.gov.in", helpline: "14555", targetGroup: "poor_families", ageRange: "0+", maxIncome: null, documentsRequired: 2, status: "active",
        image: "/images/Ayushman-Bharat-Yojana-PMJAY.jpg"
      },
      {
        id: "ujjwala-yojana",
        title: { en: "Pradhan Mantri Ujjwala Yojana", hi: "प्रधानमंत्री उज्ज्वला योजना", ta: "பிரதான் மந்திரி உஜ்வலா யோஜனா", te: "ప్రధానమంత్రి ఉజ్వల యోజన" },
        category: "bpl",
        type: { en: "Cooking Gas Subsidy", hi: "खाना पकाने की गैस सब्सिडी", ta: "சமையல் எரிவாயு மானியம்", te: "వంట గ్యాస్ సబ్సిడీ" },
        description: { en: "A scheme to provide LPG connections to women from BPL households for ensuring universal coverage of cooking gas in the country.", hi: "देश में खाना पकाने की गैस के सार्वभौमिक कवरेज को सुनिश्चित करने के लिए बीपीएल परिवारों की महिलाओं को एलपीजी कनेक्शन प्रदान करने की एक योजना।", ta: "நாட்டில் சமையல் எரிவாயுவின் உலகளாவிய கவரேஜை உறுதி செய்வதற்காக வறுமைக் கோட்டிற்கு கீழ் உள்ள குடும்பங்களைச் சேர்ந்த பெண்களுக்கு LPG இணைப்புகளை வழங்கும் திட்டம்.", te: "దేశంలో వంట గ్యాస్ సార్వత్రిక కవరేజీని నిర్ధారించడానికి బిపిఎల్ గృహాలలోని మహిళలకు ఎల్పిజి కనెక్షన్లను అందించే పథకం." },
        benefits: { en: ["Free LPG connection to BPL households", "Financial assistance for security deposit"], hi: ["बीपीएल परिवारों को मुफ्त एलपीजी कनेक्शन", "सुरक्षा जमा के लिए वित्तीय सहायता"], ta: ["வறுமைக் கோட்டிற்கு கீழ் உள்ள குடும்பங்களுக்கு இலவச LPG இணைப்பு", "பாதுகாப்பு வைப்புத்தொகைக்கு நிதி உதவி"], te: ["బిపిఎల్ గృహాలకు ఉచిత ఎల్పిజి కనెక్షన్", "భద్రతా డిపాజిట్ కోసం ఆర్థిక సహాయం"] },
        eligibility: { en: ["Women belonging to BPL families", "Age: 18+ years", "Should not have LPG connection in household"], hi: ["बीपीएल परिवारों से संबंधित महिलाएं", "आयु: 18+ वर्ष", "घर में एलपीजी कनेक्शन नहीं होना चाहिए"], ta: ["வறுமைக் கோட்டிற்கு கீழ் உள்ள குடும்பங்களைச் சேர்ந்த பெண்கள்", "வயது: 18+ ஆண்டுகள்", "குடும்பத்தில் LPG இணைப்பு இருக்கக்கூடாது"], te: ["బిపిఎల్ గృహాలకు చెందిన మహిళలు", "వయస్సు: 18+ సంవత్సరాలు", "గృహంలో ఎల్పిజి కనెక్షన్ ఉండకూడదు"] },
        documents: { en: ["BPL Ration Card", "Aadhaar Card", "Bank Account Details"], hi: ["बीपीएल राशन कार्ड", "आधार कार्ड", "बैंक खाता विवरण"], ta: ["வறுமைக் கோட்டிற்கு கீழ் உள்ள ரேஷன் கார்டு", "ஆதார் அட்டை", "வங்கி கணக்கு விவரங்கள்"], te: ["బిపిఎల్ రేషన్ కార్డ్", "ఆధార్ కార్డ్", "బ్యాంకు ఖాతా వివరాలు"] },
        applicationProcess: { en: ["Fill application form at LPG distributor", "Submit required documents", "KYC completion"], hi: ["एलपीजी वितरक पर आवेदन पत्र भरें", "आवश्यक दस्तावेज़ जमा करें", "केवाईसी पूरा करें"], ta: ["LPG விநியோகஸ்தரிடம் விண்ணப்பப் படிவத்தை நிரப்பவும்", "தேவையான ஆவணங்களைச் சமர்ப்பிக்கவும்", "KYC ஐ முடிக்கவும்"], te: ["ఎల్పిజి పంపిణీదారు వద్ద దరఖాசி నింపండి", "అవసరమైన పత్రాలను సమర్పించండి", "KYC పూర్తి చేయండి"] },
        keywords: { en: ["cooking", "gas", "lpg", "ujjwala", "bpl", "fuel", "women"], hi: ["खाना पकाने", "गैस", "एलपीजी", "उज्ज्वला", "बीपीएल", "ईंधन", "महिलाएं"], ta: ["சமையல்", "எரிவாயு", "LPG", "உஜ்வலா", "வறுமை", "எரிபொருள்", "பெண்கள்"], te: ["వంట", "గ్యాస్", "ఎల్పిజి", "ఉజ్వల", "బీపీఎల్", "ఇంధనం", "మహిళలు"] },
        officialWebsite: "https://pmuy.gov.in", helpline: "1906", targetGroup: "women_bpl", ageRange: "18+", maxIncome: null, documentsRequired: 4, status: "active",
        image:"/images/pradan.jpg"
      },
      {
        id: "mudra-yojana",
        title: { en: "Pradhan Mantri Mudra Yojana", hi: "प्रधानमंत्री मुद्रा योजना", ta: "பிரதான் மந்திரி முத்ரா யோஜனா", te: "ప్రధాన మంత్రి ముద్ర యోజన" },
        category: "general",
        type: { en: "Business Loan", hi: "व्यापार ऋण", ta: "வணிக கடன்", te: "వ్యాపార రుణం" },
        description: { en: "A scheme to provide loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises for income generating activities.", hi: "गैर-कॉर्पोरेट, गैर-कृषि लघु/सूक्ष्म उद्यमों को आय सृजन गतिविधियों के लिए ₹10 लाख तक का ऋण प्रदान करने की एक योजना।", ta: "வருமானம் ஈட்டும் நடவடிக்கைகளுக்காக கார்ப்பரேட் அல்லாத, விவசாயம் அல்லாத சிறு/குறு நிறுவனங்களுக்கு ₹10 லட்சம் வரை கடன் வழங்கும் திட்டம்.", te: "ఆదాయాన్ని సృష్టించే కార్యకలాపాల కోసం నాన్-కార్పొరేట్, నాన్-ఫార్మ్ చిన్న/సూక్ష్మ సంస్థలకు ₹10 లక్షల వరకు రుణాలు అందించే పథకం।" },
        benefits: { en: ["Collateral-free loans up to ₹10 lakh", "Support for income generating activities"], hi: ["₹10 लाख तक के बिना गारंटी वाले ऋण", "आय सृजन गतिविधियों के लिए सहायता"], ta: ["₹10 லட்சம் வரை அடமானமில்லாத கடன்கள்", "வருமானம் ஈட்டும் நடவடிக்கைகளுக்கான ஆதரவு"], te: ["₹10 లక్షల వరకు హామీ లేని రుణాలు", "ఆదాయాన్ని సృష్టించే కార్యకలాపాలకు మద్దతు"] },
        eligibility: { en: ["Non-corporate, non-farm small/micro enterprises", "Valid business plan required"], hi: ["गैर-कॉर्पोరేట్, गैर-कृषि लघु/सूक्ष्म उद्यम", "वैध व्यापार योजना आवश्यक"], ta: ["கார்ப்பரேட் அல்லாத, விவசாயம் அல்லாத சிறு/குறு நிறுவனங்கள்", "சரியான வணிகத் திட்டம் தேவை"], te: ["నాన్-కార్పొరేట్, నాన్-ఫార్మ్ చిన్న/సూక్ష్మ సంస్థలు", "చెల్లుబాటు అయ్యే వ్యాపార ప్రణాళిక అవసరం"] },
        documents: { en: ["Identity Proof", "Address Proof", "Business Plan", "Bank Statements"], hi: ["पहचान प्रमाण", "पता प्रमाण", "व्यापार योजना", "बैंक स्टेटमेंट"], ta: ["அடையாளச் சான்று", "முகவரிச் சான்று", "வணிகத் திட்டம்", "வங்கி அறிக்கைகள்"], te: ["గుర్తింపు రుజువు", "చిరునామా రుజువు", "వ్యాపార ప్రణాళిక", "బ్యాంకు స్టేట్‌మెంట్‌లు"] },
        applicationProcess: { en: ["Approach any bank or financial institution", "Fill loan application form", "Submit business plan and documents"], hi: ["किसी भी बैंक या वित्तीय संस्थान से संपर्क करें", "ऋण आवेदन पत्र भरें", "व्यापार योजना और दस्तावेज़ जमा करें"], ta: ["ஏதேனும் ஒரு வங்கி அல்லது நிதி நிறுவனத்தை அணுகவும்", "கடன் விண்ணப்பப் படிவத்தை நிரப்பவும்", "வணிகத் திட்டம் மற்றும் ஆவணங்களைச் சமர்ப்பிக்கவும்"], te: ["ఏదైనా బ్యాంకు లేదా ఆర్థిక సంస్థను సంప్రదించండి", "రుణ దరఖాస్తు ఫారం నింపండి", "వ్యాపార ప్రణాళిక మరియు పత్రాలను సమర్పించండి"] },
        keywords: { en: ["business", "loan", "mudra", "entrepreneur", "small business", "micro enterprise"], hi: ["व्यापार", "ऋण", "मुद्रा", "उद्यमी", "लघु व्यवसाय", "सूक्ष्म उद्यम"], ta: ["வணிகம்", "கடன்", "முத்ரா", "தொழிலதிபர்", "சிறு வணிகம்", "குறுந்தொழில்"], te: ["వ్యాపారం", "రుణం", "ముద్ర", "వ్యాపారవేత్త", "చిన్న వ్యాపారం", "సూక్ష్మ సంస్థ"] },
        officialWebsite: "https://mudra.org.in", helpline: "1800-180-1111", targetGroup: "entrepreneurs", ageRange: "18+", maxIncome: null, documentsRequired: 5, status: "active",
        image: "/images/Pradhan-Mantri-Mudra-Yojana.jpg"
      },
      {
        id: "jan-dhan-yojana",
        title: { en: "Pradhan Mantri Jan Dhan Yojana", hi: "प्रधानमंत्री जन धन योजना", ta: "பிரதான் மந்திரி ஜன் தன் யோஜனா", te: "ప్రధాన మంత్రి జన్ ధన్ యోజన" },
        category: "general",
        type: { en: "Banking Service", hi: "बैंकिंग सेवा", ta: "வங்கி சேவை", te: "బ్యాంకింగ్ సేవ" },
        description: { en: "National Mission for Financial Inclusion to ensure access to financial services like banking, savings, deposit accounts, remittance, credit and insurance.", hi: "बैंकिंग, बचत, जमा खातों, प्रेषण, ऋण और बीमा जैसी वित्तीय सेवाओं तक पहुंच सुनिश्चित करने के लिए वित्तीय समावेशन के लिए राष्ट्रीय मिशन।", ta: "வங்கி, சேமிப்பு, வைப்பு கணக்குகள், பணம் அனுப்புதல், கடன் மற்றும் காப்பீடு போன்ற நிதி சேவைகளுக்கான அணுகலை உறுதி செய்ய நிதி உள்ளடக்கத்திற்கான தேசிய பணி.", te: "బ్యాంకింగ్, పొదుపులు, డిపాజిట్ ఖాతాలు, రెమిటెన్స్, క్రెడిట్ మరియు బీమా వంటి ఆర్థిక సేవలకు ప్రాప్యతను నిర్ధారించడానికి ఆర్థిక చేరిక కోసం జాతీయ మిషన్." },
        benefits: { en: ["Zero balance bank account", "RuPay Debit Card with accident insurance", "Overdraft facility"], hi: ["शून्य शेष बैंक खाता", "दुर्घटना बीमा के साथ रुपे डेबिट कार्ड", "ओवरड्राफ्ट सुविधा"], ta: ["பூஜ்ஜிய இருப்பு வங்கி கணக்கு", "விபத்துக் காப்பீட்டுடன் ரூபே டெபிட் கார்டு", "ஓவர் டிராஃப்ட் வசதி"], te: ["జీరో బ్యాలెన్స్ బ్యాంకు ఖాతా", "ప్రమాద బీమాతో RuPay డెబిట్ కార్డ్", "ఓవర్‌డ్రాఫ్ట్ సౌకర్యం"] },
        eligibility: { en: ["All Indian citizens", "Age: 10+ years", "No minimum balance requirement"], hi: ["सभी भारतीय नागरिक", "आयु: 10+ वर्ष", "कोई न्यूनतम शेष राशि की आवश्यकता नहीं"], ta: ["அனைத்து இந்திய குடிமக்கள்", "வயது: 10+ ஆண்டுகள்", "குறைந்தபட்ச இருப்புத் தேவை இல்லை"], te: ["భారతదేశంలోని అందరూ నివాసితులు", "ఏ వయస్సు వారైనా (శిశువులతో సహా)"] },
        documents: { en: ["Aadhaar Card (preferred)", "Alternative: Voter ID, Driving License, PAN Card"], hi: ["आधार कार्ड (पसंदीदा)", "विकल्प: वोटर आईडी, ड्राइविंग लाइसेंस, पैन कार्ड"], ta: ["ஆதார் அட்டை (விருப்பமானது)", "மாற்று: வாக்காளர் அடையாள அட்டை, ஓட்டுநர் உரிமம், பான் கார்டு"], te: ["ఆధార్ కార్డ్ (ప్రాధాన్యత)", "ప్రత్యామ్నాయం: వోటర్ ID, డ్రైవింగ్ లైసెన్స్, పాన్ కార్డ్"] },
        applicationProcess: { en: ["Visit any bank branch", "Fill account opening form", "Submit documents for verification"], hi: ["किसी भी बैंक शाखा पर जाएं", "खाता खोलने का फॉर्म भरें", "सत्यापन के लिए दस्तावेज़ जमा करें"], ta: ["ஏதேனும் ஒரு வங்கி கிளையைப் பார்வையிடவும்", "கணக்கு திறக்கும் படிவத்தை நிரப்பவும்", "சரிபார்ப்பிற்கான ஆவணங்களைச் சமர்ப்பிக்கவும்"], te: ["ఏదైనా బ్యాంకు శాఖను సందర్శించండి", "ఖాతా తెరవడానికి ఫారం నింపండి", "ధృవీకరణ కోసం పత్రాలను సమర్పించండి"] },
        keywords: { en: ["bank", "account", "jan dhan", "banking", "financial inclusion", "rupay"], hi: ["बैंक", "खाता", "जन धन", "बैंकिंग", "वित्तीय समावेशन", "रुपे"], ta: ["வங்கி", "கணக்கு", "ஜன் தன்", "வங்கி சேவை", "நிதி உள்ளடக்க", "ரூபே"], te: ["బ్యాంకు", "ఖాతా", "జన్ ధన్", "బ్యాంకింగ్", "ఆర్థిక చేరిక", "రూపే"] },
        officialWebsite: "https://pmjdy.gov.in", helpline: "1800-11-0001", targetGroup: "all_citizens", ageRange: "10+", maxIncome: null, documentsRequired: 2, status: "active",
        image: "/images/jan-dhan.jpg"
      },
      {
        id: "mgnrega",
        title: { en: "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)", hi: "महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम (मनरेगा)", ta: "மகாத்மா காந்தி தேசிய ஊரக வேலை உறுதி சட்டம் (MGNREGA)", te: "మహాత్మా గాంధీ జాతీయ గ్రామీణ ఉపాధి హామీ చట్టం (MNREGA)" },
        category: "general",
        type: { en: "Rural Employment Guarantee", hi: "ग्रामीण रोजगार गारंटी", ta: "ஊரக வேலை உறுதி", te: "గ్రామీణ ఉపాధి హామీ" },
        description: { en: "A social security measure that aims to guarantee the 'right to work' by providing a minimum of 100 days of wage employment in a financial year to at least one member of every rural household whose adult members volunteer to do unskilled manual work.", hi: "एक सामाजिक सुरक्षा उपाय जिसका उद्देश्य प्रत्येक ग्रामीण परिवार के कम से कम एक सदस्य को वित्तीय वर्ष में न्यूनतम 100 दिनों का मजदूरी रोजगार प्रदान करके 'काम के अधिकार' की गारंटी देना है, जिसके वयस्क सदस्य अकुशल शारीरिक कार्य करने के लिए स्वेच्छा से आगे आते हैं।", ta: "ஒவ்வொரு கிராமப்புறக் குடும்பத்திலும் ஒரு வயது வந்த உறுப்பினர் ஒரு நிதியாண்டில் குறைந்தபட்சம் 100 நாட்கள் ஊதிய வேலைவாய்ப்பை வழங்குவதன் மூலம் 'வேலை செய்யும் உரிமை'க்கு உத்தரவாதம் அளிக்கும் ஒரு சமூகப் பாதுகாப்பு நடவடிக்கை.", te: "ఒక ఆర్థిక సంవత్సరంలో ప్రతి గ్రామీణ కుటుంబంలో కనీసం ఒక సభ్యుడికి కనీసం 100 రోజుల వేతన ఉపాధిని అందించడం ద్వారా 'పని చేసే హక్కు'కు హామీ ఇవ్వడం లక్ష్యంగా పెట్టుకున్న సామాజిక భద్రతా కొలమానం." },
        benefits: {
            en: ["Guaranteed wage employment for 100 days", "Livelihood security in rural areas", "Women empowerment"],
            hi: ["100 दिनों का गारंटीड मजदूरी रोजगार", "ग्रामीण क्षेत्रों में आजीविका सुरक्षा", "महिला सशक्तिकरण"],
            ta: ["100 நாட்களுக்கு உறுதிசெய்யப்பட்ட ஊதிய வேலைவாய்ப்பு", "கிராமப்புறங்களில் வாழ்வாதாரப் பாதுகாப்பு", "பெண்கள் மேம்பாடு"],
            te: ["100 రోజుల హామీ వేతన ఉపాధి", "గ్రామీణ ప్రాంతాల్లో జీవనోపాధి భద్రత", "మహిళా సాధికారత"]
        },
        eligibility: { en: ["Adult member of a rural household", "Volunteer to do unskilled manual work"], hi: ["ग्रामीण परिवार का वयस्क सदस्य", "अकुशल शारीरिक कार्य करने के लिए स्वेच्छा से आगे आएं"], ta: ["கிராமப்புறக் குடும்பத்தின் வயது வந்த உறுப்பினர்", "அன்ஸ்கில்டு கையேடு வேலை செய்ய தன்னார்வலர்"], te: ["గ్రామీణ కుటుంబంలో వయోజన సభ్యుడు", "నైపుణ్యం లేని శారీరక పని చేయడానికి స్వచ్ఛందంగా ముందుకు రావాలి"] },
        documents: { en: ["Job Card", "Aadhaar Card", "Bank Account Details"], hi: ["जॉब कार्ड", "आधार कार्ड", "बैंक खाता विवरण"], ta: ["வேலை அட்டை", "ஆதார் அட்டை", "வங்கி கணக்கு விவரங்கள்"], te: ["జాబ్ కార్డ్", "ఆధార్ కార్డ్", "బ్యాంకు ఖాతా వివరాలు"] },
        applicationProcess: { en: ["Apply to Gram Panchayat", "Obtain Job Card", "Request work", "Receive wages"], hi: ["ग्राम पंचायत में आवेदन करें", "जॉब कार्ड प्राप्त करें", "काम का अनुरोध करें", "मजदूरी प्राप्त करें"], ta: ["கிராம் பஞ்சாயத்தில் விண்ணப்பிக்கவும்", "வேலை அட்டையைப் பெறவும்", "வேலை கேட்கவும்", "கூலியைப் பெறவும்"], te: ["గ్రామ పంచాయతీకి దరఖాస్తు చేయండి", "జాబ్ కార్డ్ పొందండి", "పని అడగండి", "వేతనాలు పొందండి"] },
        keywords: {
            en: ["employment", "job", "rural", "guarantee", "work", "nrega", "mgnrega", "welfare", "livelihood", "poor", "labour"],
            hi: ["रोजगार", "काम", "ग्रामीण", "गारंटी", "मनरेगा", "नरेगा", "मजदूरी", "गरीबी"],
            ta: ["வேலைவாய்ப்பு", "வேலை", "கிராமப்புற", "உறுதி", "ஊரக", "நரேகா", "மகாத்மா காந்தி", "வறுமை"],
            te: ["ఉపాధి", "పని", "గ్రామీణ", "హామీ", "నరేగా", "మహాత్మా గాంధీ", "వేతనం", "పేదరికం"]
        },
        officialWebsite: "https://nrega.nic.in/", helpline: "1800111555", targetGroup: "rural_poor", ageRange: "18+", maxIncome: null, documentsRequired: 3, status: "active",
        image: "/images/MGNREGA.jpg"
      },
      {
        id: "pmkvy",
        title: { en: "Pradhan Mantri Kaushal Vikas Yojana (PMKVY)", hi: "प्रधानमंत्री कौशल विकास योजना (पीएमकेवीवाई)", ta: "பிரதான் மந்திரி கௌஷல் விகாஸ் யோஜனா (பிஎம்.கே.வி.ஒய்)", te: "ప్రధానమంత్రి కౌశల్ వికాస్ యోజన (పీఎంకేవీవై)" },
        category: "general",
        type: { en: "Skill Development & Training", hi: "कौशल विकास और प्रशिक्षण", ta: "திறன் மேம்பாடு மற்றும் பயிற்சி", te: "నైపుణ్యాభివృద్ధి మరియు శిక్షణ" },
        description: { en: "A flagship scheme of the Ministry of Skill Development & Entrepreneurship to enable a large number of Indian youth to take up industry-relevant skill training that will help them in securing a better livelihood.", hi: "कौशल विकास और उद्यमिता मंत्रालय की एक प्रमुख योजना है जिसका उद्देश्य बड़ी संख्या में भारतीय युवाओं को उद्योग-प्रासंगिक कौशल प्रशिक्षण प्रदान करना है जो उन्हें बेहतर आजीविका हासिल करने में मदद करेगा।", ta: "அதிக எண்ணிக்கையிலான இந்திய இளைஞர்களைத் தொழில்துறைக்குத் தொடர்புடைய திறன் பயிற்சி பெற உதவும் திறன் மேம்பாடு மற்றும் தொழில்முனைவோர் அமைச்சகத்தின் ஒரு முதன்மைத் திட்டம், இது அவர்களுக்குச் சிறந்த வாழ்வாதாரத்தைப் பாதுகாப்பதில் உதவும்.", te: "పెద్ద సంఖ్యలో భారతీయ యువతకు పరిశ్రమ-సంబంధిత నైపుణ్య శిక్షణను అందించడానికి నైపుణ్యాభివృద్ధి మరియు వ్యవస్థాపకత మంత్రిత్వ శాఖ యొక్క ఒక ప్రధాన పథకం, ఇది వారికి మెరుగైన జీవనోపాధిని పొందడంలో సహాయపడుతుంది।" },
        benefits: {
            en: ["Free skill training", "Certification", "Placement assistance", "Recognition of Prior Learning (RPL)"],
            hi: ["मुफ़्त कौशल प्रशिक्षण", "प्रमाणन", "प्लेसमेंट सहायता", "पूर्व शिक्षा की पहचान (आरपीएल)"],
            ta: ["இலவச திறன் பயிற்சி", "சான்றிதழ்", "வேலைவாய்ப்பு உதவி", "முந்தைய கற்றலை அங்கீகரித்தல் (RPL)"],
            te: ["ఉచిత నైపుణ్య శిక్షణ", "ధృవీకరణ", "ప్లేస్‌మెంట్ సహాయం", "పూర్వ అభ్యాస గుర్తింపు (ఆర్‌పిఎల్)"]
        },
        eligibility: { en: ["Indian national", "Age criteria may apply based on specific courses", "Basic literacy/numeracy often required"], hi: ["भारतीय नागरिक", "विशिष्ट पाठ्यक्रमों के आधार पर आयु मानदंड लागू हो सकते हैं", "अक्सर बुनियादी साक्षरता/संख्या ज्ञान की आवश्यकता होती है"], ta: ["இந்திய நாட்டவர்", "குறிப்பிட்ட படிப்புகளின் அடிப்படையில் வயது வரம்பு பொருந்தலாம்", "பெரும்பாலும் அடிப்படை எழுத்தறிவு/எண் அறிவு தேவைப்படும்"], te: ["భారతీయ పౌరులు", "నిర్దిష్ట కోర్సుల ఆధారంగా వయస్సు ప్రమాణాలు వర్తించవచ్చు", "తరచుగా ప్రాథమిక అక్షராస్యత/సంఖ్యా జ్ఞానం అవసరం"] },
        documents: { en: ["Aadhaar Card", "Bank Account", "Education Qualification Proof"], hi: ["आधार कार्ड", "बैंक खाता", "शैक्षिक योग्यता प्रमाण"], ta: ["ஆதார் அட்டை", "வங்கி கணக்கு", "கல்வித் தகுதிச் சான்று"], te: ["ఆதார் கார்ட்", "బ్యాంకు ఖాతా", "విద్యా అర్హత రుజువు"] },
        applicationProcess: { en: ["Enroll at a PMKVY Training Centre", "Undergo training", "Appear for assessment", "Receive certification"], hi: ["पीएमकेवीवाई प्रशिक्षण केंद्र में नामांकन करें", "प्रशिक्षण प्राप्त करें", "मूल्यांकन के लिए उपस्थित हों", "प्रमाणन प्राप्त करें"], ta: ["பிஎம்.கே.வி.ஒய் பயிற்சி மையத்தில் பதிவு செய்யவும்", "பயிற்சி பெறவும்", "மதிப்பீட்டிற்குத் தோன்றவும்", "சான்றிதழைப் பெறவும்"], te: ["పీఎంకేవీవై శిక్షణ కేంద్రంలో నమోదు చేసుకోండి", "శిక్షణ పొందండి", "అంచనా కోసం హాజరవండి", "ధృవీకరణ పొందండి"] },
        keywords: {
            en: ["skill", "development", "training", "youth", "student", "employment", "livelihood", "job", "vocational", "kaushal", "pmkvy"],
            hi: ["कौशल", "विकास", "प्रशिक्षण", "युवा", "छात्र", "रोजगार", "आजीविका", "काम", "व्यावसायिक", "कौशल", "पीएमकेवीवाई"],
            ta: ["திறன்", "மேம்பாடு", "பயிற்சி", "இளைஞர்", "மாணவர்", "வேலைவாய்ப்பு", "வாழ்வாதாரம்", "தொழில்", "தொழில்நுட்ப", "கௌஷல்", "பிஎம்.கே.வி.ஒய்"],
            te: ["నైపుణ్యం", "అభివృద్ధి", "శిక్షణ", "యువత", "విద్యార్థి", "ఉపాధి", "జీవనోపాధి", "పని", "వృత్తి", "కౌశల్", "పీఎంకేవీవై"]
        },
        officialWebsite: "https://pmkvyofficial.org/", helpline: "18001239626", targetGroup: "youth", ageRange: "15-45", maxIncome: null, documentsRequired: 3, status: "active",
        image: "/images/pmkvy.jpg"
      },
      {
        id: "sukanya-samriddhi",
        title: { en: "Sukanya Samriddhi Yojana", hi: "सुकन्या समृद्धि योजना", ta: "சுகன்யா சம்ருத்தி யோஜனா", te: "సుకన్య సమృద్ధి యోజన" },
        category: "general",
        type: { en: "Savings Scheme", hi: "बचत योजना", ta: "சேமிப்பு திட்டம்", te: "పొదుపు పథకం" },
        description: { en: "A savings scheme for girl children to secure their future education and marriage expenses with attractive interest rates.", hi: "बालिकाओं की भविष्य की शिक्षा और विवाह खर्चों को सुरक्षित करने के लिए आकर्षक ब्याज दरों के साथ एक बचत योजना।", ta: "பெண் குழந்தைகளின் எதிர்கால கல்வி மற்றும் திருமண செலவுகளை கவர்ச்சிகரமான வட்டி விகிதங்களுடன் பாதுகாக்க ஒரு சேமிப்பு திட்டம்.", te: "ఆకర్షణీయమైన వడ్డీ రేట్లతో బాలికల భవిష్యత్ విద్య మరియు వివాహ ఖర్చులను సురక్షితం చేయడానికి ఒక పొదుపు పథకం." },
        benefits: { en: ["High interest rate (currently ~8%)", "Tax benefits under 80C", "Partial withdrawal for education at 18"], hi: ["उच्च ब्याज दर (वर्तमान में ~8%)", "80C के तहत कर लाभ", "18 वर्ष में शिक्षा के लिए आंशिक निकासी"], ta: ["அதிக வட்டி விகிதம் (தற்போது ~8%)", "80C கீழ் வரி சலுகைகள்", "18 வயதில் கல்விக்கு பகுதி திரும்பப் பெறுதல்"], te: ["అధిక వడ్డీ రేటు (ప్రస్తుతం ~8%)", "80C కింద పన్ను ప్రయోజనాలు", "18లో విద్య కోసం పాక్షిక ఉపసంహరణ"] },
        eligibility: { en: ["Girl child below 10 years", "Indian resident", "Maximum 2 accounts per family"], hi: ["10 वर्ष से कम उम्र की बालिका", "भारतीय निवासी", "प्रति परिवार अधिकतम 2 खाते"], ta: ["10 வயதுக்குட்பட்ட பெண் குழந்தை", "இந்திய குடியிருப்பாளர்", "ஒரு குடும்பத்திற்கு அதிகபட்சம் 2 கணக்குகள்"], te: ["10 సంవత్సరాల కంటే తక్కువ వయస్సు గల బాలికలు", "భారతీయ నివాసి", "కుటుంబానికి గరిష్టంగా 2 ఖాతాలు"] },
        documents: { en: ["Birth Certificate of Girl Child", "Parent's ID Proof", "Address Proof"], hi: ["बालिका का जन्म प्रमाण पत्र", "माता-पिता का पहचान प्रमाण", "पते का प्रमाण"], ta: ["பெண் குழந்தையின் பிறப்புச் சான்றிதழ்", "பெற்றோர் அடையாளச் சான்று", "முகவரி சான்று"], te: ["బాలిక పుట్టిన సర్టిఫికేట్", "తల్లిదండ్రుల గుర్తింపు రుజువు", "చిరునామా రుజువు"] },
        applicationProcess: { en: ["Visit Post Office or Bank", "Fill application form", "Submit documents", "Deposit minimum ₹250"], hi: ["डाकघर या बैंक जाएं", "आवेदन पत्र भरें", "दस्तावेज़ जमा करें", "न्यूनतम ₹250 जमा करें"], ta: ["தபால் நிலையம் அல்லது வங்கிக்குச் செல்லவும்", "விண்ணப்பப் படிவத்தை நிரப்பவும்", "ஆவணங்களைச் சமர்ப்பிக்கவும்", "குறைந்தபட்சம் ₹250 டெபாசிட் செய்யவும்"], te: ["పోస్ట్ ఆఫీస్ లేదా బ్యాంకును సందర్శించండి", "దరఖాస్తు ఫారమ్ నింపండి", "పత్రాలను సమర్పించండి", "కనీసం ₹250 డిపాజిట్ చేయండి"] },
        keywords: { en: ["girl", "daughter", "sukanya", "savings", "education", "marriage", "child", "beti"], hi: ["बालिका", "बेटी", "सुकन्या", "बचत", "शिक्षा", "विवाह", "बच्ची"], ta: ["பெண்", "மகள்", "சுகன்யா", "சேமிப்பு", "கல்வி", "திருமணம்", "குழந்தை"], te: ["బాలిక", "కూతురు", "సుకన్య", "పొదుపు", "విద్య", "వివాహం", "పిల్ల"] },
        officialWebsite: "https://www.nsiindia.gov.in", helpline: "1800-11-1555", targetGroup: "girl_child", ageRange: "0-10", maxIncome: null, documentsRequired: 3, status: "active",
        image: "/images/sukanya.jpg"
      },
      {
        id: "atal-pension",
        title: { en: "Atal Pension Yojana (APY)", hi: "अटल पेंशन योजना (एपीवाई)", ta: "அடல் பென்ஷன் யோஜனா (ஏபிஒய்)", te: "అటల్ పెన్షన్ యోజన (ఏపీవై)" },
        category: "general",
        type: { en: "Pension Scheme", hi: "पेंशन योजना", ta: "ஓய்வூதிய திட்டம்", te: "పెన్షన్ పథకం" },
        description: { en: "A government-backed pension scheme for workers in the unorganized sector, providing guaranteed pension after 60 years of age.", hi: "असंगठित क्षेत्र में श्रमिकों के लिए एक सरकार समर्थित पेंशन योजना, 60 वर्ष की आयु के बाद गारंटीड पेंशन प्रदान करती है।", ta: "அசெங்கிலேட் துறையில் பணிபுரிபவர்களுக்கான அரசு ஆதரவு பெற்ற ஓய்வூதிய திட்டம், 60 வயதுக்குப் பிறகு உத்தரவாதப் பெற்ற ஓய்வூதியம் வழங்குகிறது.", te: "అసంఘటిత రంగంలో కార్మికులకు ప్రభుత్వ మద్దతు గల పెన్షన్ పథకం, 60 సంవత్సరాల వయస్సు తర్వాత హామీ పెన్షన్ అందిస్తుంది." },
        benefits: { en: ["Guaranteed pension of ₹1,000-5,000 per month", "Government co-contribution", "Spouse pension benefit"], hi: ["₹1,000-5,000 प्रति माह की गारंटीड पेंशन", "सरकारी सह-योगदान", "पति/पत्नी पेंशन लाभ"], ta: ["மாதம் ₹1,000-5,000 உத்தரவாதப் பெற்ற ஓய்வூதியம்", "அரசு இணை பங்களிப்பு", "வாழ்க்கைத் துணை ஓய்வூதிய பலன்"], te: ["నెలకు ₹1,000-5,000 హామీ పెన్షన్", "ప్రభుత్వ సహ-సహకారం", "భార్య/భర్త పెన్షన్ ప్రయోజనం"] },
        eligibility: { en: ["Age 18-40 years", "Bank account with Aadhaar linking", "Not an income tax payer"], hi: ["आयु 18-40 वर्ष", "आधार से जुड़ा बैंक खाता", "आयकर दाता नहीं"], ta: ["வயது 18-40 ஆண்டுகள்", "ஆதார் இணைப்புடன் வங்கி கணக்கு", "வருமான வரி செலுத்துபவர் அல்ல"], te: ["వయస్సు 18-40 సంవత్సరాలు", "ఆధార్ లింకింగ్తో బ్యాంకు ఖాతా", "ఆదాయపు పన్ను చెల్లింపుదారు కాదు"] },
        documents: { en: ["Aadhaar Card", "Bank Account", "Mobile Number"], hi: ["आधार कार्ड", "बैंक खाता", "मोबाइल नंबर"], ta: ["ஆதார் அட்டை", "வங்கி கணக்கு", "மொபைல் எண்"], te: ["ఆధార్ కార్డ్", "బ్యాంకు ఖాతా", "మొబైల్ నంబర్"] },
        applicationProcess: { en: ["Visit bank branch", "Fill APY registration form", "Select pension amount", "Auto-debit authorization"], hi: ["बैंक शाखा जाएं", "एपीवाई पंजीकरण फॉर्म भरें", "पेंशन राशि चुनें", "ऑटो-डेबिट प्राधिकरण"], ta: ["வங்கி கிளைக்குச் செல்லவும்", "ஏபிஒய் பதிவு படிவத்தை நிரப்பவும்", "ஓய்வூதியத் தொகையைத் தேர்ந்தெடுக்கவும்", "தானியங்கி-டெபிட் அங்கீகாரம்"], te: ["బ్యాంకు శాఖను సందర్శించండి", "APY నమోదు ఫారం నింపండి", "పెన్షన్ మొత్తాన్ని ఎంచుకోండి", "ఆటో-డెబిట్ అధికారం"] },
        keywords: { en: ["pension", "retirement", "atal", "old age", "savings", "worker", "unorganized"], hi: ["पेंशन", "सेवानिवृत्ति", "अटल", "वृद्धावस्था", "बचत", "श्रमिक", "असंगठित"], ta: ["ஓய்வூதியம்", "ஓய்வு", "அடல்", "முதிர்வயது", "சேமிப்பு", "தொழிலாளி"], te: ["పెన్షన్", "పదవీ విరమణ", "అటల్", "వృద్ధాప్యం", "పొదుపు", "కార్మికుడు"] },
        officialWebsite: "https://www.npscra.nsdl.co.in/scheme-details.php", helpline: "1800-110-708", targetGroup: "workers", ageRange: "18-40", maxIncome: null, documentsRequired: 3, status: "active",
        image: "/images/atal-pension.jpg"
      },
      {
        id: "stand-up-india",
        title: { en: "Stand Up India Scheme", hi: "स्टैंड अप इंडिया योजना", ta: "ஸ்டாண்ட் அப் இந்தியா திட்டம்", te: "స్టాండ్ అప్ ఇండియా పథకం" },
        category: "general",
        type: { en: "Business Loan", hi: "व्यापार ऋण", ta: "வணிக கடன்", te: "వ్యాపార రుణం" },
        description: { en: "Facilitates bank loans between ₹10 lakh and ₹1 crore for SC/ST and women entrepreneurs for setting up greenfield enterprises.", hi: "नई उद्यम स्थापित करने के लिए अनुसूचित जाति/अनुसूचित जनजाति और महिला उद्यमियों के लिए ₹10 लाख से ₹1 करोड़ के बीच बैंक ऋण की सुविधा।", ta: "புதிய நிறுவனங்களை அமைப்பதற்காக SC/ST மற்றும் பெண் தொழிலதிபர்களுக்கு ₹10 லட்சம் மற்றும் ₹1 கோடிக்கு இடையில் வங்கி கடன்களை எளிதாக்குகிறது.", te: "గ్రీన్‌ఫీల్డ్ ఎంటర్‌ప్రైజెస్ ఏర్పాటు కోసం SC/ST మరియు మహిళా వ్యవస్థాపకులకు ₹10 లక్షల నుండి ₹1 కోటి మధ్య బ్యాంకు రుణాలను సులభతరం చేస్తుంది." },
        benefits: { en: ["Loan from ₹10 lakh to ₹1 crore", "Composite loan for working capital and term loan", "Margin money 25%"], hi: ["₹10 लाख से ₹1 करोड़ तक का ऋण", "कार्यशील पूंजी और सावधि ऋण के लिए समग्र ऋण", "मार्जिन मनी 25%"], ta: ["₹10 லட்சம் முதல் ₹1 கோடி வரை கடன்", "வேலை மூலதனம் மற்றும் கால கடனுக்கான கூட்டு கடன்", "மார்ஜின் பணம் 25%"], te: ["₹10 లక్షల నుండి ₹1 కోటి వరకు రుణం", "వర్కింగ్ క్యాపిటల్ మరియు టర్మ్ లోన్ కోసం కాంపోజిట్ లోన్", "మార్జిన్ మనీ 25%"] },
        eligibility: { en: ["SC/ST and/or women entrepreneurs", "Age: 18+ years", "First-time borrower for non-farm sector enterprise"], hi: ["अनुसूचित जाति/जनजाति और/या महिला उद्यमी", "आयु: 18+ वर्ष", "गैर-कृषि क्षेत्र उद्यम के लिए पहली बार उधारकर्ता"], ta: ["SC/ST மற்றும்/அல்லது பெண் தொழிலதிபர்கள்", "வயது: 18+ ஆண்டுகள்", "விவசாயம் அல்லாத துறை நிறுவனத்திற்கு முதல் முறை கடன் வாங்குபவர்"], te: ["SC/ST మరియు/లేదా మహిళా వ్యవస్థాపకులు", "వయస్సు: 18+ సంవత్సరాలు", "నాన్-ఫార్మ్ సెక్టార్ ఎంటర్‌ప్రైజ్ కోసం మొదటిసారి రుణగ్రహీత"] },
        documents: { en: ["Identity Proof", "Caste Certificate (for SC/ST)", "Business Plan", "Bank Statements"], hi: ["पहचान प्रमाण", "जाति प्रमाण पत्र (अनुसूचित जाति/जनजाति के लिए)", "व्यापार योजना", "बैंक स्टेटमेंट"], ta: ["அடையாளச் சான்று", "ஜாதி சான்றிதழ் (SC/ST க்கு)", "வணிகத் திட்டம்", "வங்கி அறிக்கைகள்"], te: ["గుర్తింపు రుజువు", "కుల ధృవీకరణ పత్రం (SC/ST కోసం)", "వ్యాపార ప్రణాళిక", "బ్యాంకు స్టేట్‌మెంట్‌లు"] },
        applicationProcess: { en: ["Visit Stand Up India portal", "Apply to bank or SIDBI", "Submit required documents", "Loan sanction and disbursement"], hi: ["स्टैंड अप इंडिया पोर्टल पर जाएं", "बैंक या सिडबी में आवेदन करें", "आवश्यक दस्तावेज़ जमा करें", "ऋण स्वीकृति और वितरण"], ta: ["ஸ்டாண்ட் அப் இந்தியா போர்ட்டலைப் பார்வையிடவும்", "வங்கி அல்லது SIDBI க்கு விண்ணப்பிக்கவும்", "தேவையான ஆவணங்களைச் சமர்ப்பிக்கவும்", "கடன் அனுமதி மற்றும் வழங்குதல்"], te: ["స్టాండ్ అప్ ఇండియా పోర్టల్‌ను సందర్శించండి", "బ్యాంకు లేదా SIDBI కి దరఖాస్తు చేయండి", "అవసరమైన పత్రాలను సమర్పించండి", "రుణ మంజూరు మరియు పంపిణీ"] },
        keywords: { en: ["stand up", "sc", "st", "women", "entrepreneur", "business", "loan", "startup", "dalit"], hi: ["स्टैंड अप", "अनुसूचित जाति", "अनुसूचित जनजाति", "महिला", "उद्यमी", "व्यापार", "ऋण", "स्टार्टअप", "दलित"], ta: ["ஸ்டாண்ட் அப்", "எஸ்சி", "எஸ்டி", "பெண்கள்", "தொழிலதிபர்", "வணிகம்", "கடன்", "ஸ்டார்ட்அப்"], te: ["స్టాండ్ అప్", "ఎస్సీ", "ఎస్టీ", "మహిళలు", "వ్యవస్థాపకుడు", "వ్యాపారం", "రుణం", "స్టార్టప్"] },
        officialWebsite: "https://www.standupmitra.in", helpline: "1800-180-1111", targetGroup: "sc_st_women", ageRange: "18+", maxIncome: null, documentsRequired: 5, status: "active",
        image: "/images/standup-india.jpg"
      },
      {
        id: "pm-shram-yogi",
        title: { en: "PM Shram Yogi Maan-dhan Yojana", hi: "प्रधानमंत्री श्रम योगी मान-धन योजना", ta: "பிரதான் மந்திரி ஷ்ரம் யோகி மான்-தன் யோஜனா", te: "ప్రధాన మంత్రి శ్రమ యోగి మాన్-ధన్ యోజన" },
        category: "general",
        type: { en: "Pension Scheme", hi: "पेंशन योजना", ta: "ஓய்வூதிய திட்டம்", te: "పెన్షన్ పథకం" },
        description: { en: "A voluntary and contributory pension scheme for unorganized workers with monthly income up to ₹15,000, providing ₹3,000 monthly pension after 60 years.", hi: "मासिक आय ₹15,000 तक वाले असंगठित श्रमिकों के लिए एक स्वैच्छिक और अंशदायी पेंशन योजना, 60 वर्ष के बाद ₹3,000 मासिक पेंशन प्रदान करती है।", ta: "மாதாந்திர வருமானம் ₹15,000 வரை உள்ள அசெங்கிலேட் தொழிலாளர்களுக்கான ஒரு தன்னார்வ மற்றும் பங்களிப்பு ஓய்வூதிய திட்டம், 60 வயதுக்குப் பிறகு மாதம் ₹3,000 ஓய்வூதியம் வழங்குகிறது.", te: "నెలవారీ ఆదాయం ₹15,000 వరకు ఉన్న అసంఘటిత కార్మికులకు స్వచ్ఛంద మరియు సహకార పెన్షన్ పథకం, 60 సంవత్సరాల తర్వాత నెలకు ₹3,000 పెన్షన్ అందిస్తుంది." },
        benefits: { en: ["₹3,000 monthly pension after 60", "Government matches equal contribution", "Family pension to spouse"], hi: ["60 के बाद ₹3,000 मासिक पेंशन", "सरकार समान योगदान करती है", "पति/पत्नी को पारिवारिक पेंशन"], ta: ["60க்குப் பிறகு மாதம் ₹3,000 ஓய்வூதியம்", "அரசு சம பங்களிப்பு செய்கிறது", "வாழ்க்கைத் துணைக்கு குடும்ப ஓய்வூதியம்"], te: ["60 తర్వాత నెలకు ₹3,000 పెన్షన్", "ప్రభుత్వం సమాన సహకారం అందిస్తుంది", "భార్య/భర్తకు కుటుంబ పెన్షన్"] },
        eligibility: { en: ["Unorganized worker aged 18-40", "Monthly income up to ₹15,000", "Not covered under EPFO/ESIC/NPS"], hi: ["18-40 वर्ष की आयु का असंगठित श्रमिक", "मासिक आय ₹15,000 तक", "ईपीएफओ/ईएसआईसी/एनपीएस के अंतर्गत नहीं"], ta: ["18-40 வயது அசெங்கிலேட் தொழிலாளர்", "மாதாந்திர வருமானம் ₹15,000 வரை", "EPFO/ESIC/NPS கீழ் வராதவர்"], te: ["18-40 వయస్సులోని అసంఘటిత కార్మికుడు", "నెలవారీ ఆదాయం ₹15,000 వరకు", "EPFO/ESIC/NPS కింద కవర్ కాని వారు"] },
        documents: { en: ["Aadhaar Card", "Bank/Post Office Savings Account"], hi: ["आधार कार्ड", "बैंक/पोस्ट ऑफिस बचत खाता"], ta: ["ஆதார் அட்டை", "வங்கி/தபால் நிலைய சேமிப்பு கணக்கு"], te: ["ఆధార్ కార్డ్", "బ్యాంకు/పోస్ట్ ఆఫీస్ సేవింగ్స్ ఖాతా"] },
        applicationProcess: { en: ["Visit nearest CSC", "Self-enrollment on portal", "Link bank account for auto-debit"], hi: ["निकटतम सीएससी पर जाएं", "पोर्टल पर स्व-नामांकन", "ऑटो-डेबिट के लिए बैंक खाता लिंक करें"], ta: ["அருகிலுள்ள CSC க்குச் செல்லவும்", "போர்ட்டலில் சுய-பதிவு", "தானியங்கி-டெபிட்டுக்கு வங்கி கணக்கை இணைக்கவும்"], te: ["సమీప CSC ను సందర్శించండి", "పోర్టల్‌లో స్వీయ-నమోదు", "ఆటో-డెబిట్ కోసం బ్యాంకు ఖాతా లింక్ చేయండి"] },
        keywords: { en: ["shram", "yogi", "pension", "worker", "unorganized", "labour", "mazdoor", "monthly"], hi: ["श्रम", "योगी", "पेंशन", "श्रमिक", "असंगठित", "मजदूर", "मासिक"], ta: ["ஷ்ரம்", "யோகி", "ஓய்வூதியம்", "தொழிலாளி", "அசெங்கிலேட்", "தொழிலாளர்", "மாதாந்திர"], te: ["శ్రమ", "యోగి", "పెన్షన్", "కార్మికుడు", "అసంఘటిత", "కూలీ", "నెలవారీ"] },
        officialWebsite: "https://maandhan.in", helpline: "1800-267-6888", targetGroup: "unorganized_workers", ageRange: "18-40", maxIncome: 15000, documentsRequired: 2, status: "active",
        image: "/images/shram-yogi.jpg"
      },
      {
        id: "beti-bachao",
        title: { en: "Beti Bachao Beti Padhao Scheme", hi: "बेटी बचाओ बेटी पढ़ाओ योजना", ta: "பெட்டி பச்சாவோ பெட்டி படாவோ திட்டம்", te: "బేటీ బచావో బేటీ పఢావో పథకం" },
        category: "general",
        type: { en: "Social Welfare", hi: "सामाजिक कल्याण", ta: "சமூக நலன்", te: "సామాజిక సంక్షేమం" },
        description: { en: "A national campaign to address the declining child sex ratio and empower the girl child through education and welfare.", hi: "घटते बाल लिंगानुपात को संबोधित करने और शिक्षा एवं कल्याण के माध्यम से बालिकाओं को सशक्त बनाने के लिए एक राष्ट्रीय अभियान।", ta: "குறைந்து வரும் குழந்தை பாலின விகிதத்தை நிவர்த்தி செய்து கல்வி மற்றும் நலன் மூலம் பெண் குழந்தையை மேம்படுத்துவதற்கான ஒரு தேசிய பிரச்சாரம்.", te: "తగ్గుతున్న శిశు లింగ నిష్పత్తిని పరిష్కరించడానికి మరియు విద్య మరియు సంక్షేమం ద్వారా బాలికలను సాధికారం చేయడానికి ఒక జాతీయ ప్రచారం." },
        benefits: { en: ["Improved child sex ratio", "Girl child education promotion", "Social awareness campaigns"], hi: ["बेहतर बाल लिंगानुपात", "बालिका शिक्षा को बढ़ावा", "सामाजिक जागरूकता अभियान"], ta: ["மேம்படுத்தப்பட்ட குழந்தை பாலின விகிதம்", "பெண் குழந்தை கல்வி ஊக்குவிப்பு", "சமூக விழிப்புணர்வு பிரச்சாரங்கள்"], te: ["మెరుగైన శిశు లింగ నిష్పత్తి", "బాలికా విద్య ప్రమోషన్", "సామాజిక అవగాహన ప్రచారాలు"] },
        eligibility: { en: ["All girl children", "Families with girl child"], hi: ["सभी बालिकाएं", "बालिका वाले परिवार"], ta: ["அனைத்து பெண் குழந்தைகளும்", "பெண் குழந்தை உள்ள குடும்பங்கள்"], te: ["అందరూ బాలికలు", "బాలిక ఉన్న కుటుంబాలు"] },
        documents: { en: ["Birth Certificate", "Family ID"], hi: ["जन्म प्रमाण पत्र", "पारिवारिक पहचान पत्र"], ta: ["பிறப்புச் சான்றிதழ்", "குடும்ப அடையாள அட்டை"], te: ["పుట్టిన సర్టిఫికేట్", "కుటుంబ ID"] },
        applicationProcess: { en: ["Automatic enrollment through birth registration", "Awareness through Anganwadi centers"], hi: ["जन्म पंजीकरण के माध्यम से स्वचालित नामांकन", "आंगनवाड़ी केंद्रों के माध्यम से जागरूकता"], ta: ["பிறப்பு பதிவு மூலம் தானியங்கி பதிவு", "அங்கன்வாடி மையங்கள் மூலம் விழிப்புணர்வு"], te: ["జన్మ నమోదు ద్వారా స్వయంచాలక నమోదు", "అంగన్‌వాడీ కేంద్రాల ద్వారా అవగాహన"] },
        keywords: { en: ["beti", "bachao", "padhao", "girl", "daughter", "education", "women", "child", "female"], hi: ["बेटी", "बचाओ", "पढ़ाओ", "बालिका", "शिक्षा", "महिला", "बच्ची"], ta: ["பெட்டி", "பச்சாவோ", "படாவோ", "பெண்", "கல்வி", "பெண்கள்", "குழந்தை"], te: ["బేటీ", "బచావో", "పఢావో", "బాలిక", "విద్య", "మహిళలు", "పిల్ల"] },
        officialWebsite: "https://wcd.nic.in/bbbp-schemes", helpline: "181", targetGroup: "girl_child", ageRange: "0-18", maxIncome: null, documentsRequired: 2, status: "active",
        image: "/images/beti-bachao.jpg"
      },
    ];

    initialSchemes.forEach(scheme => {
      this.schemes.set((scheme as any).id, scheme as any);
    });
  }

  async getUser(id: string): Promise<User | undefined> { return this.users.get(id); }
  async getUserByUsername(username: string): Promise<User | undefined> { return Array.from(this.users.values()).find( (user) => user.username === username, ); }
  async createUser(insertUser: InsertUser): Promise<User> { const id = randomUUID(); const user: User = { ...insertUser, id }; this.users.set(id, user); return user; }
  async getAllSchemes(): Promise<Scheme[]> { return Array.from(this.schemes.values()).filter(scheme => scheme.status === "active"); }
  async getScheme(id: string): Promise<Scheme | undefined> { return this.schemes.get(id); }
  async getSchemesByCategory(category: string): Promise<Scheme[]> { return Array.from(this.schemes.values()).filter( scheme => scheme.category === category && scheme.status === "active" ); }
  
  async searchSchemes(query: string, language: LanguageKey): Promise<(Scheme & { score: number })[]> {
    const allSchemes = await this.getAllSchemes();
    if (!query || !query.trim()) {
      return allSchemes.map(scheme => ({ ...scheme, score: 0 }));
    }

    const userKeywords = query.toLowerCase().split(/\s+/).filter(Boolean);
    const scoredSchemes: (Scheme & { score: number })[] = [];

    allSchemes.forEach(scheme => {
      let score = 0;
      const s = scheme as any;
      const schemeTitle = (s.title[language] || s.title.en).toLowerCase();
      const schemeDescription = (s.description[language] || s.description.en).toLowerCase();
      const schemeBenefits = (s.benefits[language] || []).map((b: string) => b.toLowerCase()).join(' ');
      const schemeEligibility = (s.eligibility[language] || []).map((e: string) => e.toLowerCase()).join(' ');
      const schemeKeywords = (s.keywords[language] || []).map((k: string) => k.toLowerCase()).concat(s.keywords.en.map((k: string) => k.toLowerCase()));

      userKeywords.forEach(userKeyword => {
        if (schemeTitle.includes(userKeyword)) {
          score += 5;
        }
        if (schemeKeywords.includes(userKeyword)) {
          score += 3;
        }
        if (schemeDescription.includes(userKeyword)) {
          score += 2;
        }
        if (schemeBenefits.includes(userKeyword) || schemeEligibility.includes(userKeyword)) {
          score += 1;
        }
      });

      if (score > 0) {
        scoredSchemes.push({ ...scheme, score });
      }
    });

    return scoredSchemes.sort((a, b) => b.score - a.score);
  }

  async createScheme(insertScheme: InsertScheme): Promise<Scheme> { const id = randomUUID(); const scheme = { ...insertScheme, id } as Scheme; this.schemes.set(id, scheme); return scheme; }
  async getUserProfile(id: string): Promise<UserProfile | undefined> { return this.userProfiles.get(id); }
  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> { const id = randomUUID(); const profile: UserProfile = { ...insertProfile, id, language: insertProfile.language || 'en', age: insertProfile.age || null, income: insertProfile.income || null }; this.userProfiles.set(id, profile); return profile; }
  async updateUserProfile(id: string, updateData: Partial<InsertUserProfile>): Promise<UserProfile | undefined> { const profile = this.userProfiles.get(id); if (!profile) return undefined; const updatedProfile = { ...profile, ...updateData }; this.userProfiles.set(id, updatedProfile); return updatedProfile; }
}
export const storage = new MemStorage();