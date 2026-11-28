// shared/schemes-extra.ts
// More central schemes + major state schemes. To keep 7 languages manageable, each scheme's
// "why you qualify" line is composed from shared, translated reason tags (WHY) instead of
// bespoke sentences. Rules are simplified and indicative; amounts are as last announced and
// change often, so every card links to the official portal.

import { l, type L10n, type Lang } from "./i18n";
import type { Profile } from "./profile";
import type { Scheme, Verdict, DocKey, WhereKey, Category } from "./schemes";

// ---------------- translated reason tags ----------------
export const WHY = {
  everyone: l("हर नागरिक के लिए", "Open to every citizen", "সব নাগরিকের জন্য", "प्रत्येक नागरिकासाठी", "அனைத்து குடிமக்களுக்கும்", "ప్రతి పౌరుడికీ", "ಪ್ರತಿ ನಾಗರಿಕರಿಗೂ"),
  farmer: l("आप किसान हैं", "You are a farmer", "আপনি কৃষক", "तुम्ही शेतकरी आहात", "நீங்கள் விவசாயி", "మీరు రైతు", "ನೀವು ರೈತರು"),
  smallFarmer: l("छोटे/सीमांत किसान (5 एकड़ तक)", "Small / marginal farmer (up to 5 acres)", "ক্ষুদ্র / প্রান্তিক কৃষক (৫ একর পর্যন্ত)", "अल्प / अत्यल्प शेतकरी (5 एकरपर्यंत)", "சிறு / குறு விவசாயி (5 ஏக்கர் வரை)", "చిన్న / సన్నకారు రైతు (5 ఎకరాల వరకు)", "ಸಣ್ಣ / ಅತಿ ಸಣ್ಣ ರೈತ (5 ಎಕರೆವರೆಗೆ)"),
  ownsLand: l("आपके नाम पर ज़मीन है", "You own land", "আপনার নামে জমি আছে", "तुमच्या नावावर जमीन आहे", "உங்கள் பெயரில் நிலம் உள்ளது", "మీ పేరు మీద భూమి ఉంది", "ನಿಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಜಮೀನು ಇದೆ"),
  fisher: l("आप मछुआरे हैं", "You are a fisher", "আপনি মৎস্যজীবী", "तुम्ही मच्छीमार आहात", "நீங்கள் மீனவர்", "మీరు మత్స్యకారులు", "ನೀವು ಮೀನುಗಾರರು"),
  artisan: l("आप कारीगर हैं", "You are an artisan", "আপনি কারিগর", "तुम्ही कारागीर आहात", "நீங்கள் கைவினைஞர்", "మీరు చేతివృత్తి కళాకారులు", "ನೀವು ಕುಶಲಕರ್ಮಿ"),
  vendor: l("आप रेहड़ी-पटरी वाले हैं", "You are a street vendor", "আপনি হকার", "तुम्ही फेरीवाले आहात", "நீங்கள் தெரு வியாபாரி", "మీరు వీధి వ్యాపారి", "ನೀವು ಬೀದಿ ವ್ಯಾಪಾರಿ"),
  labourer: l("आप मज़दूरी करते हैं", "You do wage labour", "আপনি দিনমজুর", "तुम्ही मजुरी करता", "நீங்கள் கூலித் தொழிலாளி", "మీరు కూలీ", "ನೀವು ಕೂಲಿ ಕಾರ್ಮಿಕರು"),
  informal: l("असंगठित क्षेत्र में काम", "You work in the informal sector", "অসংগঠিত ক্ষেত্রে কাজ", "असंघटित क्षेत्रात काम", "முறைசாரா துறையில் வேலை", "అసంఘటిత రంగంలో పని", "ಅಸಂಘಟಿತ ವಲಯದಲ್ಲಿ ಕೆಲಸ"),
  business: l("आपका अपना छोटा काम है", "You run your own small business", "আপনার নিজের ছোট ব্যবসা", "तुमचा स्वतःचा छोटा व्यवसाय", "சொந்த சிறு தொழில்", "మీకు సొంత చిన్న వ్యాపారం", "ನಿಮ್ಮ ಸ್ವಂತ ಸಣ್ಣ ವ್ಯಾಪಾರ"),
  wantsWork: l("काम या नया धंधा शुरू करना चाहें तो", "If you want work or to start something new", "কাজ বা নতুন ব্যবসা চাইলে", "काम किंवा नवीन व्यवसाय हवा असल्यास", "வேலை அல்லது புதிய தொழில் தொடங்க விரும்பினால்", "పని లేదా కొత్త వ్యాపారం కావాలంటే", "ಕೆಲಸ ಅಥವಾ ಹೊಸ ಉದ್ಯಮ ಬೇಕಿದ್ದರೆ"),
  woman: l("आप महिला हैं", "You are a woman", "আপনি মহিলা", "तुम्ही महिला आहात", "நீங்கள் பெண்", "మీరు మహిళ", "ನೀವು ಮಹಿಳೆ"),
  womanInFamily: l("परिवार की महिला के नाम पर", "In the name of a woman in your family", "পরিবারের মহিলার নামে", "कुटुंबातील महिलेच्या नावावर", "குடும்பப் பெண்ணின் பெயரில்", "కుటుంబంలోని మహిళ పేరు మీద", "ಕುಟುಂಬದ ಮಹಿಳೆಯ ಹೆಸರಿನಲ್ಲಿ"),
  pregnant: l("गर्भावस्था / नवजात शिशु", "Pregnancy / new baby", "গর্ভাবস্থা / নবজাতক", "गर्भावस्था / नवजात बाळ", "கர்ப்பம் / புதிய குழந்தை", "గర్భం / నవజాత శిశువు", "ಗರ್ಭಧಾರಣೆ / ನವಜಾತ ಶಿಶು"),
  girlChild: l("घर में छोटी बेटी है", "You have a young daughter", "ছোট মেয়ে আছে", "लहान मुलगी आहे", "சிறு மகள் உள்ளார்", "చిన్న కూతురు ఉంది", "ಚಿಕ್ಕ ಮಗಳು ಇದ್ದಾಳೆ"),
  widow: l("विधवा महिला", "Widow", "বিধবা মহিলা", "विधवा महिला", "கைம்பெண்", "వితంతువు", "ವಿಧವೆ"),
  senior: l("60 साल से ऊपर", "Aged 60 or above", "৬০ বছরের বেশি", "60 वर्षांवरील", "60 வயதுக்கு மேல்", "60 ఏళ్లు పైబడి", "60 ವರ್ಷ ಮೇಲ್ಪಟ್ಟವರು"),
  youth: l("आपकी उम्र योग्य है", "Your age fits", "আপনার বয়স মানানসই", "तुमचे वय पात्र आहे", "உங்கள் வயது பொருந்துகிறது", "మీ వయస్సు సరిపోతుంది", "ನಿಮ್ಮ ವಯಸ್ಸು ಹೊಂದುತ್ತದೆ"),
  student: l("आप विद्यार्थी हैं", "You are a student", "আপনি ছাত্র/ছাত্রী", "तुम्ही विद्यार्थी आहात", "நீங்கள் மாணவர்", "మీరు విద్యార్థి", "ನೀವು ವಿದ್ಯಾರ್ಥಿ"),
  scst: l("एससी / एसटी", "SC / ST", "এসসি / এসটি", "एससी / एसटी", "எஸ்சி / எஸ்டி", "ఎస్సీ / ఎస్టీ", "ಎಸ್‌ಸಿ / ಎಸ್‌ಟಿ"),
  obc: l("ओबीसी", "OBC", "ওবিসি", "ओबीसी", "ஓபிசி", "ఓబీసీ", "ಒಬಿಸಿ"),
  lowIncome: l("परिवार की आय कम है", "Low family income", "পরিবারের আয় কম", "कुटुंबाचे उत्पन्न कमी", "குடும்ப வருமானம் குறைவு", "కుటుంబ ఆదాయం తక్కువ", "ಕುಟುಂಬದ ಆದಾಯ ಕಡಿಮೆ"),
  incomeOk: l("आय सीमा के अंदर", "Within the income limit", "আয়ের সীমার মধ্যে", "उत्पन्न मर्यादेत", "வருமான வரம்புக்குள்", "ఆదాయ పరిమితిలోపు", "ಆದಾಯ ಮಿತಿಯೊಳಗೆ"),
  notTax: l("आयकर दाता नहीं", "Not an income-tax payer", "আয়কর দাতা নন", "आयकरदाते नाही", "வருமான வரி செலுத்துபவர் அல்ல", "ఆదాయపు పన్ను చెల్లింపుదారు కాదు", "ಆದಾಯ ತೆರಿಗೆದಾರರಲ್ಲ"),
  rural: l("गाँव में रहते हैं", "You live in a village", "গ্রামে থাকেন", "गावात राहता", "கிராமத்தில் வசிக்கிறீர்கள்", "గ్రామంలో ఉంటారు", "ಹಳ್ಳಿಯಲ್ಲಿ ವಾಸ"),
  urban: l("शहर में रहते हैं", "You live in a city", "শহরে থাকেন", "शहरात राहता", "நகரத்தில் வசிக்கிறீர்கள்", "నగరంలో ఉంటారు", "ನಗರದಲ್ಲಿ ವಾಸ"),
  pucca: l("अपना पक्का घर है", "You have your own pucca house", "নিজের পাকা বাড়ি আছে", "स्वतःचे पक्के घर आहे", "சொந்த கான்கிரீட் வீடு உள்ளது", "సొంత పక్కా ఇల్లు ఉంది", "ಸ್ವಂತ ಪಕ್ಕಾ ಮನೆ ಇದೆ"),
  kutcha: l("कच्चा घर / अपना घर नहीं", "Kutcha house or no house of your own", "কাঁচা বাড়ি / নিজের বাড়ি নেই", "कच्चे घर / स्वतःचे घर नाही", "குடிசை / சொந்த வீடு இல்லை", "పూరిల్లు / సొంత ఇల్లు లేదు", "ಗುಡಿಸಲು / ಸ್ವಂತ ಮನೆ ಇಲ್ಲ"),
  disability: l("दिव्यांगता है", "You have a disability", "প্রতিবন্ধকতা আছে", "दिव्यांगत्व आहे", "மாற்றுத்திறன் உள்ளது", "వైకల్యం ఉంది", "ಅಂಗವೈಕಲ್ಯ ಇದೆ"),
  hasRation: l("राशन कार्ड है", "You have a ration card", "রেশন কার্ড আছে", "रेशन कार्ड आहे", "ரேஷன் கார்டு உள்ளது", "రేషన్ కార్డ్ ఉంది", "ಪಡಿತರ ಚೀಟಿ ಇದೆ"),
  resident: l("आप इस राज्य के निवासी हैं", "You live in this state", "আপনি এই রাজ্যের বাসিন্দা", "तुम्ही या राज्याचे रहिवासी आहात", "நீங்கள் இந்த மாநிலத்தில் வசிக்கிறீர்கள்", "మీరు ఈ రాష్ట్ర నివాసి", "ನೀವು ಈ ರಾಜ್ಯದ ನಿವಾಸಿ"),
  checkLimit: l("राज्य/विभाग की शर्तें जाँच लें", "Check the exact conditions with the department", "দপ্তরে শর্ত যাচাই করুন", "विभागाकडे अटी तपासा", "துறையிடம் நிபந்தனைகளைச் சரிபார்க்கவும்", "శాఖ వద్ద షరతులు తనిఖీ చేయండి", "ಇಲಾಖೆಯಲ್ಲಿ ಷರತ್ತುಗಳನ್ನು ಪರಿಶೀಲಿಸಿ"),
} satisfies Record<string, L10n>;
export type Why = keyof typeof WHY;

const LANG_LIST: Lang[] = ["hi", "en", "bn", "mr", "ta", "te", "kn"];
const join = (tags: Why[]): L10n =>
  Object.fromEntries(LANG_LIST.map((k) => [k, tags.map((t) => WHY[t][k]).join(" · ")])) as L10n;

// ---------------- compact scheme definition ----------------
export interface Def {
  id: string; icon: string; category: Category; state?: string;
  name: L10n; benefit: L10n;
  docs: DocKey[]; where: WhereKey[]; portal: string; helpline?: string; keywords: string[];
  rule: (p: Profile) => { v: Verdict; why: Why[]; value?: number; cover?: number } | null;
}
export const define = (d: Def): Scheme => ({
  id: d.id, icon: d.icon, category: d.category, state: d.state, name: d.name, benefit: d.benefit,
  docs: d.docs, where: d.where, portal: d.portal, helpline: d.helpline, keywords: d.keywords,
  check: (p) => {
    if (d.state && p.state !== d.state) return null;
    const r = d.rule(p);
    if (!r) return null;
    const why: Why[] = d.state ? ["resident", ...r.why] : r.why;
    return { verdict: r.v, reason: join(why), yearlyValue: r.v === "no" ? 0 : r.value ?? 0, coverValue: r.cover };
  },
});

// helpers
const age = (p: Profile) => p.age ?? 0;
const inc = (p: Profile) => p.annualIncome ?? Number.POSITIVE_INFINITY;
const is = (p: Profile, ...occ: string[]) => occ.includes(p.occupation ?? "");
const female = (p: Profile) => p.gender === "female";
const lowInc = (p: Profile, limit = 180000) => inc(p) <= limit;
const informal = (p: Profile) => is(p, "labourer", "vendor", "farmer", "artisan", "fisher", "homemaker", "business", "unemployed");
const scst = (p: Profile) => ["sc", "st"].includes(p.socialCategory ?? "");

export const EXTRA_SCHEMES: Scheme[] = [
  // ======================= farmers & fishers =======================
  define({
    id: "pmfby", icon: "🌧️", category: "farm",
    name: l("प्रधानमंत्री फसल बीमा योजना", "PM Fasal Bima Yojana (crop insurance)", "প্রধানমন্ত্রী ফসল বিমা যোজনা", "प्रधानमंत्री पीक विमा योजना", "பிரதமர் பயிர் காப்பீட்டுத் திட்டம்", "ప్రధానమంత్రి ఫసల్ బీమా యోజన", "ಪ್ರಧಾನಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ"),
    benefit: l("सूखा, बाढ़, कीट से फसल खराब होने पर मुआवज़ा; प्रीमियम सिर्फ़ 1.5–2%", "Compensation when drought, flood or pests destroy crops; premium just 1.5–2%", "খরা, বন্যা, পোকায় ফসল নষ্ট হলে ক্ষতিপূরণ; প্রিমিয়াম মাত্র ১.৫–২%", "दुष्काळ, पूर, कीड यांमुळे पीक नुकसानीस भरपाई; हप्ता फक्त 1.5–2%", "வறட்சி, வெள்ளம், பூச்சியால் பயிர் சேதத்திற்கு இழப்பீடு; பிரீமியம் 1.5–2% மட்டும்", "కరువు, వరద, పురుగులతో పంట నష్టానికి పరిహారం; ప్రీమియం 1.5–2% మాత్రమే", "ಬರ, ಪ್ರವಾಹ, ಕೀಟದಿಂದ ಬೆಳೆ ನಷ್ಟಕ್ಕೆ ಪರಿಹಾರ; ಪ್ರೀಮಿಯಂ ಕೇವಲ 1.5–2%"),
    docs: ["aadhaar", "land", "bank"], where: ["bank", "csc", "online"], portal: "https://pmfby.gov.in", helpline: "14447",
    keywords: ["fasal bima", "crop insurance", "फसल बीमा", "पीक विमा", "ফসল বিমা", "பயிர் காப்பீடு", "పంట బీమా", "ಬೆಳೆ ವಿಮೆ"],
    rule: (p) => is(p, "farmer") ? { v: "eligible", why: ["farmer"] } : null,
  }),
  define({
    id: "kcc", icon: "💳", category: "farm",
    name: l("किसान क्रेडिट कार्ड", "Kisan Credit Card (KCC)", "কিষাণ ক্রেডিট কার্ড", "किसान क्रेडिट कार्ड", "கிசான் கடன் அட்டை", "కిసాన్ క్రెడిట్ కార్డ్", "ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್"),
    benefit: l("खेती/मछली पालन के लिए ₹3 लाख तक का सस्ता लोन, समय पर चुकाने पर लगभग 4% ब्याज", "Farm or fishery loans up to ₹3 lakh at about 4% interest when repaid on time", "চাষ / মাছ চাষের জন্য ₹৩ লাখ পর্যন্ত ঋণ, প্রায় ৪% সুদে", "शेती / मत्स्यपालनासाठी ₹3 लाखांपर्यंत कर्ज, सुमारे 4% व्याज", "விவசாயம் / மீன்வளத்திற்கு ₹3 லட்சம் வரை கடன், சுமார் 4% வட்டி", "వ్యవసాయం / చేపల పెంపకానికి ₹3 లక్షల వరకు రుణం, సుమారు 4% వడ్డీ", "ಕೃಷಿ / ಮೀನುಗಾರಿಕೆಗೆ ₹3 ಲಕ್ಷದವರೆಗೆ ಸಾಲ, ಸುಮಾರು 4% ಬಡ್ಡಿ"),
    docs: ["aadhaar", "land", "photo"], where: ["bank"], portal: "https://www.myscheme.gov.in/schemes/kcc",
    keywords: ["kcc", "kisan credit", "credit card", "किसान क्रेडिट", "ক্রেডিট কার্ড", "கடன் அட்டை", "క్రెడిట్ కార్డ్", "ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್"],
    rule: (p) => is(p, "farmer") ? { v: "eligible", why: ["farmer"] } : is(p, "fisher") ? { v: "eligible", why: ["fisher"] } : null,
  }),
  define({
    id: "pm-kmy", icon: "👨‍🌾", category: "pension",
    name: l("पीएम किसान मानधन (किसान पेंशन)", "PM Kisan Maan-dhan (farmer pension)", "পিএম কিষাণ মানধন", "पीएम किसान मानधन", "பிஎம் கிசான் மான்தன்", "పిఎం కిసాన్ మాన్‌ధన్", "ಪಿಎಂ ಕಿಸಾನ್ ಮಾನ್‌ಧನ್"),
    benefit: l("छोटे किसानों को 60 के बाद हर महीने ₹3,000 पेंशन – ₹55–200 मासिक योगदान", "₹3,000 monthly pension after 60 for small farmers – ₹55–200 monthly contribution", "ক্ষুদ্র কৃষকদের ৬০-এর পর মাসে ₹৩,০০০ পেনশন", "लहान शेतकऱ्यांना 60 नंतर दरमहा ₹3,000 पेन्शन", "சிறு விவசாயிகளுக்கு 60க்குப் பிறகு மாதம் ₹3,000", "చిన్న రైతులకు 60 తర్వాత నెలకు ₹3,000 పెన్షన్", "ಸಣ್ಣ ರೈತರಿಗೆ 60ರ ನಂತರ ತಿಂಗಳಿಗೆ ₹3,000 ಪಿಂಚಣಿ"),
    docs: ["aadhaar", "land", "bank"], where: ["csc"], portal: "https://maandhan.in",
    keywords: ["kisan maandhan", "farmer pension", "किसान पेंशन", "किसान मानधन", "কৃষক পেনশন", "விவசாயி ஓய்வூதியம்", "రైతు పెన్షన్", "ರೈತ ಪಿಂಚಣಿ"],
    rule: (p) => is(p, "farmer") && age(p) >= 18 && age(p) <= 40 && (p.landAcres ?? 0) > 0 && (p.landAcres ?? 0) <= 5 ? { v: "eligible", why: ["smallFarmer", "youth"] } : null,
  }),
  define({
    id: "soil-health", icon: "🧪", category: "farm",
    name: l("मृदा स्वास्थ्य कार्ड", "Soil Health Card", "মৃত্তিকা স্বাস্থ্য কার্ড", "मृदा आरोग्य पत्रिका", "மண் வள அட்டை", "నేల ఆరోగ్య కార్డు", "ಮಣ್ಣು ಆರೋಗ್ಯ ಚೀಟಿ"),
    benefit: l("मुफ़्त मिट्टी जाँच और कौन सी खाद कितनी डालें – खर्च कम, पैदावार ज़्यादा", "Free soil test and fertiliser advice – lower cost, better yield", "বিনামূল্যে মাটি পরীক্ষা ও সার পরামর্শ", "मोफत माती परीक्षण व खत सल्ला", "இலவச மண் பரிசோதனை மற்றும் உர ஆலோசனை", "ఉచిత నేల పరీక్ష, ఎరువుల సలహా", "ಉಚಿತ ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮತ್ತು ಗೊಬ್ಬರ ಸಲಹೆ"),
    docs: ["aadhaar", "land"], where: ["agri"], portal: "https://soilhealth.dac.gov.in",
    keywords: ["soil", "mitti", "मिट्टी", "मृदा", "माती", "মাটি", "மண்", "నేల", "ಮಣ್ಣು"],
    rule: (p) => is(p, "farmer") && (p.landAcres ?? 0) > 0 ? { v: "eligible", why: ["farmer", "ownsLand"] } : null,
  }),
  define({
    id: "pm-kusum", icon: "☀️", category: "farm",
    name: l("पीएम-कुसुम (सोलर पंप)", "PM-KUSUM (solar pump)", "পিএম-কুসুম (সোলার পাম্প)", "पीएम-कुसुम (सौर पंप)", "பிஎம்-குசும் (சோலார் பம்ப்)", "పిఎం-కుసుమ్ (సోలార్ పంప్)", "ಪಿಎಂ-ಕುಸುಮ್ (ಸೋಲಾರ್ ಪಂಪ್)"),
    benefit: l("सिंचाई के लिए सोलर पंप पर 60% तक सब्सिडी – डीज़ल/बिजली का खर्च ख़त्म", "Up to 60% subsidy on a solar irrigation pump – no diesel or power bills", "সেচের সোলার পাম্পে ৬০% পর্যন্ত ভর্তুকি", "सिंचनासाठी सौर पंपावर 60% पर्यंत अनुदान", "பாசன சோலார் பம்புக்கு 60% வரை மானியம்", "సాగు సోలార్ పంపుపై 60% వరకు సబ్సిడీ", "ನೀರಾವರಿ ಸೋಲಾರ್ ಪಂಪ್‌ಗೆ 60%ವರೆಗೆ ಸಬ್ಸಿಡಿ"),
    docs: ["aadhaar", "land", "bank", "photo"], where: ["agri", "online"], portal: "https://pmkusum.mnre.gov.in",
    keywords: ["kusum", "solar pump", "सोलर पंप", "सौर पंप", "সোলার পাম্প", "சோலார் பம்ப்", "సోలార్ పంప్", "ಸೋಲಾರ್ ಪಂಪ್"],
    rule: (p) => is(p, "farmer") && (p.landAcres ?? 0) > 0 ? { v: "maybe", why: ["farmer", "checkLimit"] } : null,
  }),
  define({
    id: "pmmsy", icon: "🐟", category: "farm",
    name: l("प्रधानमंत्री मत्स्य संपदा योजना", "PM Matsya Sampada Yojana", "প্রধানমন্ত্রী মৎস্য সম্পদা যোজনা", "प्रधानमंत्री मत्स्य संपदा योजना", "பிரதமர் மத்ஸ்ய சம்பதா திட்டம்", "ప్రధానమంత్రి మత్స్య సంపద యోజన", "ಪ್ರಧಾನಮಂತ್ರಿ ಮತ್ಸ್ಯ ಸಂಪದ ಯೋಜನೆ"),
    benefit: l("नाव, जाल, तालाब, कोल्ड बॉक्स पर 40–60% सब्सिडी और बीमा", "40–60% subsidy on boats, nets, ponds, cold boxes plus insurance", "নৌকা, জাল, পুকুরে ৪০–৬০% ভর্তুকি ও বিমা", "होडी, जाळी, तलावावर 40–60% अनुदान व विमा", "படகு, வலை, குளங்களுக்கு 40–60% மானியம், காப்பீடு", "పడవ, వల, చెరువులపై 40–60% సబ్సిడీ, బీమా", "ದೋಣಿ, ಬಲೆ, ಕೊಳಗಳಿಗೆ 40–60% ಸಬ್ಸಿಡಿ, ವಿಮೆ"),
    docs: ["aadhaar", "fisherId", "bank"], where: ["agri", "online"], portal: "https://pmmsy.dof.gov.in",
    keywords: ["matsya", "fish", "fisher", "मत्स्य", "मछली", "মৎস্য", "মাছ", "மீன்", "మత్స్య", "ಮತ್ಸ್ಯ", "ಮೀನು"],
    rule: (p) => is(p, "fisher") ? { v: "eligible", why: ["fisher"] } : null,
  }),

  // ======================= artisans, workers, livelihoods =======================
  define({
    id: "vishwakarma", icon: "🔨", category: "loan",
    name: l("पीएम विश्वकर्मा", "PM Vishwakarma", "পিএম বিশ্বকর্মা", "पीएम विश्वकर्मा", "பிஎம் விஸ்வகர்மா", "పిఎం విశ్వకర్మ", "ಪಿಎಂ ವಿಶ್ವಕರ್ಮ"),
    benefit: l("कारीगरों को ₹15,000 का औज़ार, ₹500/दिन ट्रेनिंग भत्ता और 5% ब्याज पर ₹3 लाख तक लोन", "For artisans: ₹15,000 toolkit, ₹500/day training stipend and loans up to ₹3 lakh at 5%", "কারিগরদের ₹১৫,০০০ যন্ত্রপাতি, প্রশিক্ষণ ভাতা ও ৫% সুদে ₹৩ লাখ ঋণ", "कारागिरांना ₹15,000 अवजारे, प्रशिक्षण भत्ता व 5% व्याजाने ₹3 लाख कर्ज", "கைவினைஞர்களுக்கு ₹15,000 கருவி, பயிற்சி உதவித்தொகை, 5% வட்டியில் ₹3 லட்சம் கடன்", "చేతివృత్తుల వారికి ₹15,000 పనిముట్లు, శిక్షణ భత్యం, 5% వడ్డీకి ₹3 లక్షల రుణం", "ಕುಶಲಕರ್ಮಿಗಳಿಗೆ ₹15,000 ಉಪಕರಣ, ತರಬೇತಿ ಭತ್ಯೆ, 5% ಬಡ್ಡಿಗೆ ₹3 ಲಕ್ಷ ಸಾಲ"),
    docs: ["aadhaar", "bank", "ration"], where: ["csc", "online"], portal: "https://pmvishwakarma.gov.in", helpline: "18002677777",
    keywords: ["vishwakarma", "artisan", "karigar", "विश्वकर्मा", "कारीगर", "বিশ্বকর্মা", "কারিগর", "விஸ்வகர்மா", "విశ్వకర్మ", "ವಿಶ್ವಕರ್ಮ"],
    rule: (p) => is(p, "artisan") && age(p) >= 18 ? { v: "eligible", why: ["artisan"], value: 15000 } : null,
  }),
  define({
    id: "e-shram", icon: "🪪", category: "insurance",
    name: l("ई-श्रम कार्ड", "e-Shram card", "ই-শ্রম কার্ড", "ई-श्रम कार्ड", "இ-ஷ்ரம் அட்டை", "ఈ-శ్రమ్ కార్డ్", "ಇ-ಶ್ರಮ್ ಕಾರ್ಡ್"),
    benefit: l("असंगठित मज़दूरों का राष्ट्रीय पहचान पत्र, ₹2 लाख दुर्घटना बीमा और आगे की योजनाओं से जुड़ाव", "National ID for informal workers with ₹2 lakh accident cover and access to more schemes", "অসংগঠিত শ্রমিকদের জাতীয় পরিচয়পত্র, ₹২ লাখ দুর্ঘটনা বিমা", "असंघटित कामगारांचे राष्ट्रीय ओळखपत्र, ₹2 लाख अपघात विमा", "முறைசாரா தொழிலாளர் தேசிய அடையாள அட்டை, ₹2 லட்சம் விபத்து காப்பீடு", "అసంఘటిత కార్మికుల జాతీయ గుర్తింపు, ₹2 లక్షల ప్రమాద బీమా", "ಅಸಂಘಟಿತ ಕಾರ್ಮಿಕರ ರಾಷ್ಟ್ರೀಯ ಗುರುತು, ₹2 ಲಕ್ಷ ಅಪಘಾತ ವಿಮೆ"),
    docs: ["aadhaar", "bank"], where: ["csc", "online"], portal: "https://eshram.gov.in", helpline: "14434",
    keywords: ["e shram", "eshram", "shramik card", "ई श्रम", "ई-श्रम", "ই-শ্রম", "இ-ஷ்ரம்", "ఈ-శ్రమ్", "ಇ-ಶ್ರಮ್"],
    rule: (p) => informal(p) && age(p) >= 16 && age(p) <= 59 && !p.incomeTaxPayer ? { v: "eligible", why: ["informal", "notTax"], cover: 200000 } : null,
  }),
  define({
    id: "bocw", icon: "🏗️", category: "work",
    name: l("निर्माण श्रमिक कल्याण बोर्ड कार्ड", "Construction Workers Welfare Board card", "নির্মাণ শ্রমিক কল্যাণ বোর্ড কার্ড", "बांधकाम कामगार कल्याण मंडळ कार्ड", "கட்டுமானத் தொழிலாளர் நல வாரிய அட்டை", "భవన నిర్మాణ కార్మిక సంక్షేమ బోర్డు కార్డ్", "ಕಟ್ಟಡ ಕಾರ್ಮಿಕರ ಕಲ್ಯಾಣ ಮಂಡಳಿ ಕಾರ್ಡ್"),
    benefit: l("पंजीकृत मज़दूरों को बच्चों की पढ़ाई, शादी, इलाज, औज़ार और पेंशन के लिए राज्य से मदद", "Registered workers get state help for children's education, marriage, medical care, tools and pension", "নিবন্ধিত শ্রমিকরা সন্তানের পড়া, বিয়ে, চিকিৎসা, পেনশনে সাহায্য পান", "नोंदणीकृत कामगारांना शिक्षण, लग्न, उपचार, पेन्शनसाठी मदत", "பதிவு செய்த தொழிலாளர்களுக்கு கல்வி, திருமணம், மருத்துவம், ஓய்வூதிய உதவி", "నమోదైన కార్మికులకు పిల్లల చదువు, పెళ్లి, వైద్యం, పెన్షన్ సహాయం", "ನೋಂದಾಯಿತ ಕಾರ್ಮಿಕರಿಗೆ ಮಕ್ಕಳ ಶಿಕ್ಷಣ, ಮದುವೆ, ಚಿಕಿತ್ಸೆ, ಪಿಂಚಣಿ ನೆರವು"),
    docs: ["aadhaar", "bank", "photo"], where: ["labour", "csc"], portal: "https://www.myscheme.gov.in/search?q=construction%20worker",
    keywords: ["construction", "labour card", "nirman", "निर्माण", "मज़दूर कार्ड", "बांधकाम", "নির্মাণ", "கட்டுமான", "నిర్మాణ", "ಕಟ್ಟಡ"],
    rule: (p) => is(p, "labourer") && age(p) >= 18 && age(p) <= 60 ? { v: "maybe", why: ["labourer", "checkLimit"] } : null,
  }),
  define({
    id: "pmegp", icon: "🏭", category: "loan",
    name: l("प्रधानमंत्री रोज़गार सृजन कार्यक्रम (PMEGP)", "PMEGP (start-a-business subsidy)", "পিএমইজিপি", "पीएमईजीपी", "பிஎம்இஜிபி", "పిఎంఈజీపీ", "ಪಿಎಂಇಜಿಪಿ"),
    benefit: l("नया छोटा उद्योग शुरू करने पर लोन पर 15–35% सरकारी सब्सिडी", "15–35% government subsidy on the loan to start a new micro-enterprise", "নতুন ছোট শিল্পে ঋণে ১৫–৩৫% ভর্তুকি", "नवीन लघुउद्योगासाठी कर्जावर 15–35% अनुदान", "புதிய சிறு தொழிலுக்கு கடனில் 15–35% மானியம்", "కొత్త చిన్న పరిశ్రమకు రుణంపై 15–35% సబ్సిడీ", "ಹೊಸ ಸಣ್ಣ ಉದ್ಯಮಕ್ಕೆ ಸಾಲದಲ್ಲಿ 15–35% ಸಬ್ಸಿಡಿ"),
    docs: ["aadhaar", "project", "photo", "bank"], where: ["online", "bank"], portal: "https://www.kviconline.gov.in/pmegpeportal",
    keywords: ["pmegp", "new business", "udyog", "उद्योग", "रोज़गार", "ব্যবসা শুরু", "தொழில் தொடங்க", "పరిశ్రమ", "ಉದ್ಯಮ"],
    rule: (p) => age(p) >= 18 && is(p, "unemployed", "business", "artisan", "student", "homemaker") ? { v: "maybe", why: ["wantsWork", "checkLimit"] } : null,
  }),
  define({
    id: "standup-india", icon: "🚀", category: "loan",
    name: l("स्टैंड-अप इंडिया", "Stand-Up India", "স্ট্যান্ড-আপ ইন্ডিয়া", "स्टँड-अप इंडिया", "ஸ்டாண்ட்-அப் இந்தியா", "స్టాండ్-అప్ ఇండియా", "ಸ್ಟ್ಯಾಂಡ್-ಅಪ್ ಇಂಡಿಯಾ"),
    benefit: l("महिला या एससी/एसटी उद्यमियों को नया उद्यम खोलने के लिए ₹10 लाख–₹1 करोड़ का बैंक लोन", "Bank loans of ₹10 lakh–₹1 crore for women or SC/ST entrepreneurs starting a new enterprise", "মহিলা বা এসসি/এসটি উদ্যোক্তাদের ₹১০ লাখ–₹১ কোটি ঋণ", "महिला किंवा एससी/एसटी उद्योजकांना ₹10 लाख–₹1 कोटी कर्ज", "பெண் அல்லது எஸ்சி/எஸ்டி தொழில்முனைவோருக்கு ₹10 லட்சம்–₹1 கோடி கடன்", "మహిళ లేదా ఎస్సీ/ఎస్టీ పారిశ్రామికవేత్తలకు ₹10 లక్షలు–₹1 కోటి రుణం", "ಮಹಿಳೆ ಅಥವಾ ಎಸ್‌ಸಿ/ಎಸ್‌ಟಿ ಉದ್ಯಮಿಗಳಿಗೆ ₹10 ಲಕ್ಷ–₹1 ಕೋಟಿ ಸಾಲ"),
    docs: ["aadhaar", "project", "caste", "bank"], where: ["bank", "online"], portal: "https://www.standupmitra.in",
    keywords: ["stand up", "standup", "स्टैंड अप", "স্ট্যান্ড আপ", "ஸ்டாண்ட் அப்", "స్టాండ్ అప్", "ಸ್ಟ್ಯಾಂಡ್ ಅಪ್"],
    rule: (p) => age(p) >= 18 && is(p, "business", "unemployed", "artisan", "homemaker") && (female(p) || scst(p)) ? { v: "maybe", why: [female(p) ? "woman" : "scst", "wantsWork"] } : null,
  }),
  define({
    id: "nrlm", icon: "👭", category: "women",
    name: l("दीनदयाल अंत्योदय – स्वयं सहायता समूह (NRLM)", "DAY-NRLM self-help groups", "স্বনির্ভর গোষ্ঠী (NRLM)", "बचत गट (NRLM / उमेद)", "மகளிர் சுய உதவிக் குழு (NRLM)", "స్వయం సహాయక సంఘాలు (NRLM)", "ಸ್ವಸಹಾಯ ಸಂಘ (NRLM / ಸಂಜೀವಿನಿ)"),
    benefit: l("गाँव की महिलाओं के समूह को ₹15,000 रिवॉल्विंग फंड, सस्ता बैंक लोन और रोज़गार प्रशिक्षण – 'लखपति दीदी'", "Village women's groups get a ₹15,000 revolving fund, cheap bank loans and livelihood training – 'Lakhpati Didi'", "গ্রামের মহিলা গোষ্ঠীকে ₹১৫,০০০ তহবিল, সস্তা ঋণ ও প্রশিক্ষণ", "ग्रामीण महिला गटांना ₹15,000 फिरता निधी, स्वस्त कर्ज व प्रशिक्षण", "கிராமப் பெண்கள் குழுக்களுக்கு ₹15,000 சுழல் நிதி, மலிவு கடன், பயிற்சி", "గ్రామీణ మహిళా సంఘాలకు ₹15,000 రివాల్వింగ్ ఫండ్, తక్కువ వడ్డీ రుణం, శిక్షణ", "ಗ್ರಾಮೀಣ ಮಹಿಳಾ ಸಂಘಗಳಿಗೆ ₹15,000 ಆವರ್ತ ನಿಧಿ, ಕಡಿಮೆ ಬಡ್ಡಿ ಸಾಲ, ತರಬೇತಿ"),
    docs: ["aadhaar", "bank", "photo"], where: ["panchayat"], portal: "https://aajeevika.gov.in",
    keywords: ["self help", "shg", "nrlm", "lakhpati didi", "स्वयं सहायता", "समूह", "लखपति दीदी", "बचत गट", "স্বনির্ভর", "சுய உதவி", "స్వయం సహాయక", "ಸ್ವಸಹಾಯ"],
    rule: (p) => female(p) && age(p) >= 18 && p.area === "rural" ? { v: "eligible", why: ["woman", "rural"] } : null,
  }),
  define({
    id: "pmkvy", icon: "🛠️", category: "education",
    name: l("प्रधानमंत्री कौशल विकास योजना (स्किल इंडिया)", "PM Kaushal Vikas Yojana (Skill India)", "প্রধানমন্ত্রী কৌশল বিকাশ যোজনা", "प्रधानमंत्री कौशल्य विकास योजना", "பிரதமர் திறன் மேம்பாட்டுத் திட்டம்", "ప్రధానమంత్రి కౌశల్ వికాస్ యోజన", "ಪ್ರಧಾನಮಂತ್ರಿ ಕೌಶಲ್ ವಿಕಾಸ್ ಯೋಜನೆ"),
    benefit: l("मुफ़्त स्किल ट्रेनिंग, सरकारी सर्टिफ़िकेट और नौकरी दिलाने में मदद", "Free skill training, a government certificate and job placement support", "বিনামূল্যে দক্ষতা প্রশিক্ষণ, সার্টিফিকেট ও চাকরিতে সাহায্য", "मोफत कौशल्य प्रशिक्षण, प्रमाणपत्र व नोकरी सहाय्य", "இலவச திறன் பயிற்சி, சான்றிதழ், வேலைவாய்ப்பு உதவி", "ఉచిత నైపుణ్య శిక్షణ, సర్టిఫికెట్, ఉద్యోగ సహాయం", "ಉಚಿತ ಕೌಶಲ ತರಬೇತಿ, ಪ್ರಮಾಣಪತ್ರ, ಉದ್ಯೋಗ ನೆರವು"),
    docs: ["aadhaar", "bank", "marks"], where: ["skill", "online"], portal: "https://www.skillindiadigital.gov.in", helpline: "18001239626",
    keywords: ["skill", "kaushal", "training", "कौशल", "स्किल", "ट्रेनिंग", "কৌশল", "প্রশিক্ষণ", "திறன்", "பயிற்சி", "నైపుణ్య", "శిక్షణ", "ಕೌಶಲ", "ತರಬೇತಿ"],
    rule: (p) => age(p) >= 15 && age(p) <= 45 && is(p, "unemployed", "student", "labourer", "homemaker", "vendor", "artisan") ? { v: "eligible", why: ["youth", "wantsWork"] } : null,
  }),
  define({
    id: "ddugky", icon: "🎯", category: "education",
    name: l("दीनदयाल उपाध्याय ग्रामीण कौशल्य योजना", "DDU-GKY (rural youth placement)", "ডিডিইউ-জিকেওয়াই", "डीडीयू-जीकेवाय", "டிடியு-ஜிகேஒய்", "డీడీయూ-జీకేవై", "ಡಿಡಿಯು-ಜಿಕೆವೈ"),
    benefit: l("गरीब ग्रामीण युवाओं को मुफ़्त रहने-खाने के साथ ट्रेनिंग और पक्की नौकरी में प्लेसमेंट", "Free residential training for poor rural youth with guaranteed job placement", "দরিদ্র গ্রামীণ যুবকদের বিনামূল্যে আবাসিক প্রশিক্ষণ ও চাকরি", "गरीब ग्रामीण तरुणांना मोफत निवासी प्रशिक्षण व नोकरी", "ஏழை கிராம இளைஞர்களுக்கு இலவச தங்கும் பயிற்சி, வேலை", "పేద గ్రామీణ యువతకు ఉచిత నివాస శిక్షణ, ఉద్యోగం", "ಬಡ ಗ್ರಾಮೀಣ ಯುವಕರಿಗೆ ಉಚಿತ ವಸತಿ ತರಬೇತಿ, ಉದ್ಯೋಗ"),
    docs: ["aadhaar", "ration", "marks", "photo"], where: ["panchayat", "online"], portal: "https://ddugky.gov.in",
    keywords: ["ddugky", "ddu gky", "placement", "rural youth", "ग्रामीण कौशल्य", "প্লেসমেন্ট", "வேலைவாய்ப்பு", "ఉద్యోగ", "ಉದ್ಯೋಗ"],
    rule: (p) => p.area === "rural" && age(p) >= 15 && age(p) <= 35 && lowInc(p, 250000) && is(p, "unemployed", "student", "labourer", "homemaker") ? { v: "eligible", why: ["rural", "youth", "lowIncome"] } : null,
  }),
  define({
    id: "pm-internship", icon: "🧑‍💼", category: "education",
    name: l("पीएम इंटर्नशिप योजना", "PM Internship Scheme", "পিএম ইন্টার্নশিপ", "पीएम इंटर्नशिप योजना", "பிஎம் இன்டர்ன்ஷிப் திட்டம்", "పిఎం ఇంటర్న్‌షిప్ పథకం", "ಪಿಎಂ ಇಂಟರ್ನ್‌ಶಿಪ್ ಯೋಜನೆ"),
    benefit: l("बड़ी कंपनियों में 12 महीने की इंटर्नशिप, हर महीने ₹5,000 + ₹6,000 एकमुश्त", "12-month internship in top companies with ₹5,000 a month plus ₹6,000 one-time", "বড় কোম্পানিতে ১২ মাসের ইন্টার্নশিপ, মাসে ₹৫,০০০", "मोठ्या कंपन्यांत 12 महिन्यांची इंटर्नशिप, दरमहा ₹5,000", "முன்னணி நிறுவனங்களில் 12 மாத பயிற்சி, மாதம் ₹5,000", "పెద్ద కంపెనీల్లో 12 నెలల ఇంటర్న్‌షిప్, నెలకు ₹5,000", "ಉನ್ನತ ಕಂಪನಿಗಳಲ್ಲಿ 12 ತಿಂಗಳ ಇಂಟರ್ನ್‌ಶಿಪ್, ತಿಂಗಳಿಗೆ ₹5,000"),
    docs: ["aadhaar", "marks", "bank"], where: ["online"], portal: "https://pminternship.mca.gov.in",
    keywords: ["internship", "intern", "इंटर्नशिप", "ইন্টার্নশিপ", "இன்டர்ன்ஷிப்", "ఇంటర్న్‌షిప్", "ಇಂಟರ್ನ್‌ಶಿಪ್"],
    rule: (p) => age(p) >= 21 && age(p) <= 24 && is(p, "student", "unemployed") && inc(p) <= 800000 ? { v: "eligible", why: ["youth", "incomeOk"], value: 66000 } : null,
  }),

  // ======================= women, mothers, children =======================
  define({
    id: "jsy", icon: "🏥", category: "women",
    name: l("जननी सुरक्षा योजना", "Janani Suraksha Yojana", "জননী সুরক্ষা যোজনা", "जननी सुरक्षा योजना", "ஜனனி சுரக்ஷா திட்டம்", "జననీ సురక్ష యోజన", "ಜನನಿ ಸುರಕ್ಷಾ ಯೋಜನೆ"),
    benefit: l("अस्पताल में प्रसव पर गाँव में ₹1,400, शहर में ₹1,000 नकद मदद", "₹1,400 (village) or ₹1,000 (city) cash for delivering in a hospital", "হাসপাতালে প্রসবে গ্রামে ₹১,৪০০, শহরে ₹১,০০০", "रुग्णालयात प्रसूतीसाठी गावात ₹1,400, शहरात ₹1,000", "மருத்துவமனையில் பிரசவத்திற்கு கிராமத்தில் ₹1,400, நகரில் ₹1,000", "ఆసుపత్రిలో ప్రసవానికి గ్రామంలో ₹1,400, నగరంలో ₹1,000", "ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಹೆರಿಗೆಗೆ ಹಳ್ಳಿಯಲ್ಲಿ ₹1,400, ನಗರದಲ್ಲಿ ₹1,000"),
    docs: ["aadhaar", "mcp", "bank", "ration"], where: ["anganwadi", "hospital"], portal: "https://nhm.gov.in", helpline: "104",
    keywords: ["janani", "delivery", "जननी", "प्रसव", "জননী", "প্রসব", "ஜனனி", "பிரசவம்", "జననీ", "ప్రసవం", "ಜನನಿ", "ಹೆರಿಗೆ"],
    rule: (p) => p.pregnant ? { v: lowInc(p, 250000) || scst(p) ? "eligible" : "maybe", why: ["pregnant", "lowIncome"], value: p.area === "urban" ? 1000 : 1400 } : null,
  }),
  define({
    id: "pmsma", icon: "🤰", category: "health",
    name: l("प्रधानमंत्री सुरक्षित मातृत्व अभियान", "PM Surakshit Matritva Abhiyan", "প্রধানমন্ত্রী সুরক্ষিত মাতৃত্ব অভিযান", "प्रधानमंत्री सुरक्षित मातृत्व अभियान", "பிரதமர் பாதுகாப்பான தாய்மை இயக்கம்", "ప్రధానమంత్రి సురక్షిత మాతృత్వ అభియాన్", "ಪ್ರಧಾನಮಂತ್ರಿ ಸುರಕ್ಷಿತ ಮಾತೃತ್ವ ಅಭಿಯಾನ"),
    benefit: l("हर महीने की 9 तारीख को सरकारी अस्पताल में मुफ़्त गर्भावस्था जाँच, अल्ट्रासाउंड और दवाएँ", "Free pregnancy check-up, scans and medicines at government hospitals on the 9th of every month", "প্রতি মাসের ৯ তারিখে বিনামূল্যে গর্ভাবস্থা পরীক্ষা", "दर महिन्याच्या 9 तारखेला मोफत गर्भावस्था तपासणी", "ஒவ்வொரு மாதமும் 9ஆம் தேதி இலவச கர்ப்பகால பரிசோதனை", "ప్రతి నెల 9వ తేదీన ఉచిత గర్భ పరీక్షలు", "ಪ್ರತಿ ತಿಂಗಳ 9ರಂದು ಉಚಿತ ಗರ್ಭಿಣಿ ತಪಾಸಣೆ"),
    docs: ["mcp", "aadhaar"], where: ["hospital", "anganwadi"], portal: "https://pmsma.mohfw.gov.in",
    keywords: ["surakshit matritva", "checkup", "ultrasound", "मातृत्व", "जाँच", "মাতৃত্ব", "தாய்மை", "మాతృత్వ", "ಮಾತೃತ್ವ"],
    rule: (p) => p.pregnant ? { v: "eligible", why: ["pregnant"] } : null,
  }),
  define({
    id: "widow-pension", icon: "🕊️", category: "pension",
    name: l("विधवा पेंशन (IGNWPS)", "Widow pension (IGNWPS)", "বিধবা ভাতা", "विधवा निवृत्तीवेतन", "கைம்பெண் ஓய்வூதியம்", "వితంతు పింఛను", "ವಿಧವಾ ವೇತನ"),
    benefit: l("40–79 वर्ष की विधवा महिलाओं को हर महीने पेंशन: केंद्र से ₹300 + राज्य की राशि", "Monthly pension for widows aged 40–79: ₹300 from the Centre plus a state top-up", "৪০–৭৯ বছরের বিধবাদের মাসিক ভাতা", "40–79 वयाच्या विधवांना मासिक निवृत्तीवेतन", "40–79 வயது கைம்பெண்களுக்கு மாத ஓய்வூதியம்", "40–79 ఏళ్ల వితంతువులకు నెలవారీ పింఛను", "40–79 ವರ್ಷದ ವಿಧವೆಯರಿಗೆ ಮಾಸಿಕ ಪಿಂಚಣಿ"),
    docs: ["aadhaar", "deathCert", "income", "bank"], where: ["panchayat", "social"], portal: "https://nsap.nic.in",
    keywords: ["widow", "vidhwa", "विधवा", "বিধবা", "विधवा", "கைம்பெண்", "விதவை", "వితంతు", "ವಿಧವ"],
    rule: (p) => p.widow ? { v: age(p) >= 40 && lowInc(p) ? "eligible" : "maybe", why: ["widow", "lowIncome"], value: (300 + 600) * 12 } : null,
  }),
  define({
    id: "free-legal-aid", icon: "⚖️", category: "women",
    name: l("मुफ़्त कानूनी सहायता (NALSA)", "Free legal aid (NALSA)", "বিনামূল্যে আইনি সহায়তা", "मोफत कायदेशीर मदत", "இலவச சட்ட உதவி", "ఉచిత న్యాయ సహాయం", "ಉಚಿತ ಕಾನೂನು ನೆರವು"),
    benefit: l("मुफ़्त वकील और कानूनी सलाह – ज़मीन, घरेलू हिंसा, मज़दूरी, पेंशन के मामलों में", "Free lawyer and legal advice – land, domestic violence, wages, pension disputes", "বিনামূল্যে আইনজীবী ও পরামর্শ", "मोफत वकील व कायदेशीर सल्ला", "இலவச வழக்கறிஞர் மற்றும் சட்ட ஆலோசனை", "ఉచిత లాయర్, న్యాయ సలహా", "ಉಚಿತ ವಕೀಲರು ಮತ್ತು ಕಾನೂನು ಸಲಹೆ"),
    docs: ["aadhaar"], where: ["legal"], portal: "https://nalsa.gov.in", helpline: "15100",
    keywords: ["legal", "lawyer", "court", "vakil", "कानूनी", "वकील", "আইনি", "উকিল", "சட்ட", "வழக்கறிஞர்", "న్యాయ", "లాయర్", "ಕಾನೂನು", "ವಕೀಲ"],
    rule: (p) => female(p) || scst(p) || p.disability || lowInc(p, 300000) || p.occupation === "labourer"
      ? { v: "eligible", why: [female(p) ? "woman" : scst(p) ? "scst" : p.disability ? "disability" : p.occupation === "labourer" ? "labourer" : "lowIncome"] } : null,
  }),

  // ======================= students =======================
  define({
    id: "pm-yasasvi", icon: "📚", category: "education",
    name: l("पीएम यशस्वी छात्रवृत्ति (OBC/EBC/DNT)", "PM YASASVI scholarship (OBC/EBC/DNT)", "পিএম যশস্বী বৃত্তি", "पीएम यशस्वी शिष्यवृत्ती", "பிஎம் யசஸ்வி உதவித்தொகை", "పిఎం యశస్వి స్కాలర్‌షిప్", "ಪಿಎಂ ಯಶಸ್ವಿ ವಿದ್ಯಾರ್ಥಿವೇತನ"),
    benefit: l("ओबीसी/ईबीसी विद्यार्थियों को प्री- और पोस्ट-मैट्रिक छात्रवृत्ति", "Pre- and post-matric scholarships for OBC/EBC students", "ওবিসি/ইবিসি ছাত্রদের বৃত্তি", "ओबीसी/ईबीसी विद्यार्थ्यांना शिष्यवृत्ती", "ஓபிசி/இபிசி மாணவர்களுக்கு உதவித்தொகை", "ఓబీసీ/ఈబీసీ విద్యార్థులకు స్కాలర్‌షిప్", "ಒಬಿಸಿ/ಇಬಿಸಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನ"),
    docs: ["aadhaar", "caste", "income", "marks", "bank"], where: ["online"], portal: "https://scholarships.gov.in",
    keywords: ["yasasvi", "obc scholarship", "यशस्वी", "যশস্বী", "யசஸ்வி", "యశస్వి", "ಯಶಸ್ವಿ"],
    rule: (p) => is(p, "student") && p.socialCategory === "obc" && inc(p) <= 250000 ? { v: "eligible", why: ["student", "obc", "incomeOk"], value: 10000 } : null,
  }),
  define({
    id: "central-scholarship", icon: "🏅", category: "education",
    name: l("केंद्रीय छात्रवृत्ति (कॉलेज, मेरिट)", "Central Sector Scholarship (college, merit)", "কেন্দ্রীয় বৃত্তি (কলেজ)", "केंद्रीय शिष्यवृत्ती (महाविद्यालय)", "மத்திய உதவித்தொகை (கல்லூரி)", "కేంద్ర స్కాలర్‌షిప్ (కళాశాల)", "ಕೇಂದ್ರ ವಿದ್ಯಾರ್ಥಿವೇತನ (ಕಾಲೇಜು)"),
    benefit: l("12वीं में अच्छे अंक वाले कॉलेज छात्रों को ₹12,000–20,000 सालाना", "₹12,000–20,000 a year for college students who scored well in Class 12", "দ্বাদশে ভালো ফলের কলেজ ছাত্রদের বছরে ₹১২,০০০–২০,০০০", "12वीत चांगले गुण असलेल्या विद्यार्थ्यांना वार्षिक ₹12,000–20,000", "12ஆம் வகுப்பில் நல்ல மதிப்பெண் பெற்ற கல்லூரி மாணவர்களுக்கு ஆண்டுக்கு ₹12,000–20,000", "12వ తరగతిలో మంచి మార్కులు వచ్చిన విద్యార్థులకు సంవత్సరానికి ₹12,000–20,000", "12ನೇ ತರಗತಿಯಲ್ಲಿ ಉತ್ತಮ ಅಂಕ ಪಡೆದ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹12,000–20,000"),
    docs: ["aadhaar", "marks", "income", "studentId", "bank"], where: ["online"], portal: "https://scholarships.gov.in",
    keywords: ["merit scholarship", "college scholarship", "मेरिट", "कॉलेज छात्रवृत्ति", "মেধা বৃত্তি", "தகுதி உதவித்தொகை", "మెరిట్", "ಮೆರಿಟ್"],
    rule: (p) => is(p, "student") && age(p) >= 17 && age(p) <= 25 && inc(p) <= 450000 ? { v: "maybe", why: ["student", "incomeOk"], value: 12000 } : null,
  }),
  define({
    id: "vidyalaxmi", icon: "🎓", category: "education",
    name: l("पीएम विद्यालक्ष्मी (शिक्षा लोन)", "PM Vidyalaxmi (education loan)", "পিএম বিদ্যালক্ষ্মী", "पीएम विद्यालक्ष्मी", "பிஎம் வித்யாலட்சுமி", "పిఎం విద్యాలక్ష్మి", "ಪಿಎಂ ವಿದ್ಯಾಲಕ್ಷ್ಮಿ"),
    benefit: l("अच्छे संस्थानों में पढ़ाई के लिए बिना गारंटी लोन; ₹8 लाख से कम आय पर ब्याज में 3% छूट", "Collateral-free loans for top institutions; 3% interest relief if income is under ₹8 lakh", "জামানত ছাড়া শিক্ষা ঋণ, সুদে ৩% ছাড়", "तारणाशिवाय शैक्षणिक कर्ज, व्याजात 3% सवलत", "பிணையின்றி கல்விக் கடன், 3% வட்டி சலுகை", "హామీ లేకుండా విద్యా రుణం, 3% వడ్డీ రాయితీ", "ಜಾಮೀನು ಇಲ್ಲದ ಶಿಕ್ಷಣ ಸಾಲ, 3% ಬಡ್ಡಿ ರಿಯಾಯಿತಿ"),
    docs: ["aadhaar", "studentId", "marks", "income"], where: ["online", "bank"], portal: "https://pmvidyalaxmi.co.in",
    keywords: ["education loan", "vidyalaxmi", "शिक्षा लोन", "विद्यालक्ष्मी", "শিক্ষা ঋণ", "கல்விக் கடன்", "విద్యా రుణం", "ಶಿಕ್ಷಣ ಸಾಲ"],
    rule: (p) => is(p, "student") && age(p) >= 17 ? { v: "maybe", why: ["student", "checkLimit"] } : null,
  }),
  define({
    id: "nmms", icon: "✏️", category: "education",
    name: l("राष्ट्रीय साधन-सह-योग्यता छात्रवृत्ति (NMMS)", "National Means-cum-Merit Scholarship (NMMS)", "জাতীয় মেধা বৃত্তি (NMMS)", "राष्ट्रीय साधन-सह-गुणवत्ता शिष्यवृत्ती", "தேசிய வருவாய்-தகுதி உதவித்தொகை", "జాతీయ మీన్స్-కమ్-మెరిట్ స్కాలర్‌షిప్", "ರಾಷ್ಟ್ರೀಯ ಮೀನ್ಸ್-ಕಮ್-ಮೆರಿಟ್ ವಿದ್ಯಾರ್ಥಿವೇತನ"),
    benefit: l("कक्षा 9–12 के गरीब मेधावी बच्चों को ₹12,000 सालाना (8वीं में परीक्षा)", "₹12,000 a year for bright students from poor families in Classes 9–12 (exam in Class 8)", "৯–১২ শ্রেণির মেধাবী দরিদ্র ছাত্রদের বছরে ₹১২,০০০", "इ. 9–12 च्या गरीब हुशार विद्यार्थ्यांना वार्षिक ₹12,000", "9–12 வகுப்பு ஏழை மாணவர்களுக்கு ஆண்டுக்கு ₹12,000", "9–12 తరగతుల పేద ప్రతిభావంతులకు సంవత్సరానికి ₹12,000", "9–12ನೇ ತರಗತಿಯ ಬಡ ಪ್ರತಿಭಾವಂತರಿಗೆ ವರ್ಷಕ್ಕೆ ₹12,000"),
    docs: ["aadhaar", "income", "marks", "bank"], where: ["online"], portal: "https://scholarships.gov.in",
    keywords: ["nmms", "class 8", "means cum merit", "छात्रवृत्ति", "বৃত্তি", "உதவித்தொகை", "స్కాలర్‌షిప్", "ವಿದ್ಯಾರ್ಥಿವೇತನ"],
    rule: (p) => is(p, "student") && age(p) >= 12 && age(p) <= 18 && inc(p) <= 350000 ? { v: "maybe", why: ["student", "lowIncome"], value: 12000 } : null,
  }),

  // ======================= health, disability, seniors =======================
  define({
    id: "jan-aushadhi", icon: "💊", category: "health",
    name: l("प्रधानमंत्री जन औषधि केंद्र", "PM Jan Aushadhi (cheap medicines)", "প্রধানমন্ত্রী জন ঔষধি", "प्रधानमंत्री जन औषधी", "பிரதமர் மக்கள் மருந்தகம்", "ప్రధానమంత్రి జన ఔషధి", "ಪ್ರಧಾನಮಂತ್ರಿ ಜನ ಔಷಧಿ"),
    benefit: l("ब्रांडेड दवाओं से 50–90% सस्ती अच्छी जेनेरिक दवाएँ, ₹1 में सैनिटरी पैड", "Quality generic medicines 50–90% cheaper than brands; sanitary pads at ₹1", "ব্র্যান্ডের চেয়ে ৫০–৯০% সস্তা জেনেরিক ওষুধ", "ब्रँडेडपेक्षा 50–90% स्वस्त जेनेरिक औषधे", "பிராண்டை விட 50–90% மலிவான மருந்துகள்", "బ్రాండ్ కంటే 50–90% చౌకైన జనరిక్ మందులు", "ಬ್ರ್ಯಾಂಡ್‌ಗಿಂತ 50–90% ಅಗ್ಗದ ಜೆನೆರಿಕ್ ಔಷಧಿ"),
    docs: [], where: ["hospital"], portal: "https://janaushadhi.gov.in", helpline: "1800-180-8080",
    keywords: ["jan aushadhi", "medicine", "dawai", "जन औषधि", "दवा", "दवाई", "ওষুধ", "मोफत औषध", "மருந்து", "మందులు", "ಔಷಧಿ"],
    rule: () => ({ v: "eligible", why: ["everyone"], value: 1200 }),
  }),
  define({
    id: "abha", icon: "🆔", category: "health",
    name: l("आभा हेल्थ आईडी (ABHA)", "ABHA digital health ID", "আভা হেলথ আইডি", "आभा हेल्थ आयडी", "ஆபா சுகாதார அடையாள எண்", "ఆభా హెల్త్ ఐడీ", "ಆಭಾ ಆರೋಗ್ಯ ಐಡಿ"),
    benefit: l("मुफ़्त डिजिटल हेल्थ कार्ड – सारी रिपोर्ट और पर्चियाँ एक जगह, किसी भी अस्पताल में दिखाएँ", "Free digital health card – all reports and prescriptions in one place, usable at any hospital", "বিনামূল্যে ডিজিটাল হেলথ কার্ড", "मोफत डिजिटल आरोग्य कार्ड", "இலவச டிஜிட்டல் சுகாதார அட்டை", "ఉచిత డిజిటల్ హెల్త్ కార్డు", "ಉಚಿತ ಡಿಜಿಟಲ್ ಆರೋಗ್ಯ ಕಾರ್ಡ್"),
    docs: ["aadhaar"], where: ["online", "hospital"], portal: "https://abha.abdm.gov.in",
    keywords: ["abha", "health id", "health card", "हेल्थ कार्ड", "আভা", "ஆபா", "ఆభా", "ಆಭಾ"],
    rule: () => ({ v: "eligible", why: ["everyone"] }),
  }),
  define({
    id: "udid", icon: "🪪", category: "health",
    name: l("यूडीआईडी दिव्यांग कार्ड", "UDID disability card", "ইউডিআইডি কার্ড", "यूडीआयडी कार्ड", "யுடிஐடி அட்டை", "యూడీఐడీ కార్డ్", "ಯುಡಿಐಡಿ ಕಾರ್ಡ್"),
    benefit: l("पूरे देश में मान्य एक दिव्यांग कार्ड – रेल/बस छूट, नौकरी आरक्षण, सभी योजनाओं की चाबी", "One nationwide disability card – travel concessions, job reservation, key to every disability scheme", "সারা দেশে বৈধ প্রতিবন্ধী কার্ড", "देशभर वैध दिव्यांग कार्ड", "நாடு முழுவதும் செல்லுபடியாகும் அட்டை", "దేశమంతటా చెల్లే వికలాంగ కార్డు", "ದೇಶಾದ್ಯಂತ ಮಾನ್ಯ ಅಂಗವಿಕಲ ಕಾರ್ಡ್"),
    docs: ["aadhaar", "photo", "disability"], where: ["hospital", "online"], portal: "https://www.swavlambancard.gov.in",
    keywords: ["udid", "disability card", "divyang card", "दिव्यांग कार्ड", "প্রতিবন্ধী কার্ড", "மாற்றுத்திறனாளி அட்டை", "వికలాంగ కార్డు", "ಅಂಗವಿಕಲ ಕಾರ್ಡ್"],
    rule: (p) => p.disability ? { v: "eligible", why: ["disability"] } : null,
  }),
  define({
    id: "adip", icon: "🦽", category: "health",
    name: l("एडिप योजना (मुफ़्त सहायक उपकरण)", "ADIP (free aids & appliances)", "এডিআইপি (বিনামূল্যে সহায়ক যন্ত্র)", "एडीआयपी (मोफत साहाय्यक साधने)", "ஏடிஐபி (இலவச உதவிக் கருவிகள்)", "ఏడీఐపీ (ఉచిత సహాయ పరికరాలు)", "ಎಡಿಐಪಿ (ಉಚಿತ ಸಹಾಯಕ ಸಾಧನ)"),
    benefit: l("व्हीलचेयर, ट्राइसाइकिल, कान की मशीन, कृत्रिम अंग मुफ़्त या सब्सिडी पर", "Free or subsidised wheelchairs, tricycles, hearing aids and artificial limbs", "বিনামূল্যে হুইলচেয়ার, শ্রবণযন্ত্র, কৃত্রিম অঙ্গ", "मोफत व्हीलचेअर, श्रवणयंत्र, कृत्रिम अवयव", "இலவச சக்கர நாற்காலி, காது கருவி, செயற்கை உறுப்பு", "ఉచిత వీల్‌చైర్, వినికిడి యంత్రం, కృత్రిమ అవయవాలు", "ಉಚಿತ ಗಾಲಿಕುರ್ಚಿ, ಶ್ರವಣ ಸಾಧನ, ಕೃತಕ ಅಂಗ"),
    docs: ["aadhaar", "disability", "income", "photo"], where: ["social", "hospital"], portal: "https://adip.depwd.gov.in",
    keywords: ["adip", "wheelchair", "hearing aid", "tricycle", "व्हीलचेयर", "कान की मशीन", "হুইলচেয়ার", "சக்கர நாற்காலி", "వీల్‌చైర్", "ಗಾಲಿಕುರ್ಚಿ"],
    rule: (p) => p.disability ? { v: lowInc(p, 270000) ? "eligible" : "maybe", why: ["disability", "lowIncome"] } : null,
  }),
  define({
    id: "vayoshri", icon: "🦯", category: "health",
    name: l("राष्ट्रीय वयोश्री योजना", "Rashtriya Vayoshri Yojana", "রাষ্ট্রীয় বয়োশ্রী যোজনা", "राष्ट्रीय वयोश्री योजना", "ராஷ்ட்ரிய வயோஸ்ரீ திட்டம்", "రాష్ట్రీయ వయోశ్రీ యోజన", "ರಾಷ್ಟ್ರೀಯ ವಯೋಶ್ರೀ ಯೋಜನೆ"),
    benefit: l("बुज़ुर्गों को मुफ़्त चश्मा, छड़ी, कान की मशीन, व्हीलचेयर, नकली दाँत", "Free spectacles, walking sticks, hearing aids, wheelchairs and dentures for seniors", "প্রবীণদের বিনামূল্যে চশমা, লাঠি, শ্রবণযন্ত্র", "ज्येष्ठांना मोफत चष्मा, काठी, श्रवणयंत्र", "முதியோருக்கு இலவச கண்ணாடி, ஊன்றுகோல், காது கருவி", "వృద్ధులకు ఉచిత కళ్లజోడు, చేతికర్ర, వినికిడి యంత్రం", "ಹಿರಿಯರಿಗೆ ಉಚಿತ ಕನ್ನಡಕ, ಊರುಗೋಲು, ಶ್ರವಣ ಸಾಧನ"),
    docs: ["aadhaar", "age", "income"], where: ["social"], portal: "https://www.alimco.in",
    keywords: ["vayoshri", "spectacles", "walking stick", "वयोश्री", "चश्मा", "বয়োশ্রী", "சஷ்மா", "கண்ணாடி", "కళ్లజోడు", "ಕನ್ನಡಕ"],
    rule: (p) => age(p) >= 60 ? { v: lowInc(p) ? "eligible" : "maybe", why: ["senior", "lowIncome"] } : null,
  }),
  define({
    id: "scss", icon: "🏦", category: "pension",
    name: l("वरिष्ठ नागरिक बचत योजना (SCSS)", "Senior Citizens Savings Scheme (SCSS)", "প্রবীণ নাগরিক সঞ্চয় প্রকল্প", "ज्येष्ठ नागरिक बचत योजना", "மூத்த குடிமக்கள் சேமிப்புத் திட்டம்", "సీనియర్ సిటిజన్ పొదుపు పథకం", "ಹಿರಿಯ ನಾಗರಿಕರ ಉಳಿತಾಯ ಯೋಜನೆ"),
    benefit: l("60+ के लिए सरकारी गारंटी वाली बचत, ऊँचा ब्याज हर तीन महीने खाते में", "Government-backed savings for 60+ with high interest paid every quarter", "৬০+ দের সরকারি নিশ্চয়তা সহ সঞ্চয়, উচ্চ সুদ", "60+ साठी सरकारी हमी बचत, जास्त व्याज", "60+ க்கு அரசு உத்தரவாத சேமிப்பு, அதிக வட்டி", "60+ వారికి ప్రభుత్వ హామీ పొదుపు, అధిక వడ్డీ", "60+ ಗೆ ಸರ್ಕಾರಿ ಖಾತರಿ ಉಳಿತಾಯ, ಹೆಚ್ಚು ಬಡ್ಡಿ"),
    docs: ["aadhaar", "age", "photo"], where: ["postoffice"], portal: "https://www.indiapost.gov.in",
    keywords: ["scss", "senior savings", "वरिष्ठ नागरिक बचत", "প্রবীণ সঞ্চয়", "மூத்த குடிமக்கள் சேமிப்பு", "సీనియర్ పొదుపు", "ಹಿರಿಯ ಉಳಿತಾಯ"],
    rule: (p) => age(p) >= 60 ? { v: "eligible", why: ["senior"] } : null,
  }),

  // ======================= home, energy, food access =======================
  define({
    id: "surya-ghar", icon: "🔆", category: "housing",
    name: l("पीएम सूर्य घर मुफ़्त बिजली योजना", "PM Surya Ghar Muft Bijli (rooftop solar)", "পিএম সূর্য ঘর মুফত বিজলি", "पीएम सूर्य घर मोफत वीज", "பிஎம் சூர்ய கர் இலவச மின்சாரம்", "పిఎం సూర్య ఘర్ ఉచిత విద్యుత్", "ಪಿಎಂ ಸೂರ್ಯ ಘರ್ ಉಚಿತ ವಿದ್ಯುತ್"),
    benefit: l("छत पर सोलर लगाने के लिए ₹78,000 तक सब्सिडी – हर महीने 300 यूनिट तक मुफ़्त बिजली", "Up to ₹78,000 subsidy for rooftop solar – up to 300 free units of power a month", "ছাদে সোলারে ₹৭৮,০০০ পর্যন্ত ভর্তুকি, মাসে ৩০০ ইউনিট পর্যন্ত বিনামূল্যে", "छतावर सौर पॅनेलसाठी ₹78,000 पर्यंत अनुदान, 300 युनिट मोफत", "கூரை சோலாருக்கு ₹78,000 வரை மானியம், மாதம் 300 யூனிட் இலவசம்", "ఇంటి పైకప్పు సోలార్‌కు ₹78,000 వరకు సబ్సిడీ, నెలకు 300 యూనిట్లు ఉచితం", "ಮೇಲ್ಛಾವಣಿ ಸೋಲಾರ್‌ಗೆ ₹78,000ವರೆಗೆ ಸಬ್ಸಿಡಿ, ತಿಂಗಳಿಗೆ 300 ಯೂನಿಟ್ ಉಚಿತ"),
    docs: ["aadhaar", "electricity", "bank"], where: ["online"], portal: "https://pmsuryaghar.gov.in", helpline: "15555",
    keywords: ["surya ghar", "rooftop solar", "solar", "free bijli", "सूर्य घर", "सोलर", "मुफ़्त बिजली", "সোলার", "சோலார்", "సోలార్", "ಸೋಲಾರ್"],
    rule: (p) => p.houseType === "pucca" ? { v: "eligible", why: ["pucca"], value: 6000 } : null,
  }),
  define({
    id: "sbm-toilet", icon: "🚻", category: "housing",
    name: l("स्वच्छ भारत मिशन – घर में शौचालय", "Swachh Bharat – household toilet", "স্বচ্ছ ভারত – বাড়িতে শৌচালয়", "स्वच्छ भारत – घरगुती शौचालय", "தூய்மை இந்தியா – வீட்டுக் கழிப்பறை", "స్వచ్ఛ భారత్ – ఇంటి మరుగుదొడ్డి", "ಸ್ವಚ್ಛ ಭಾರತ – ಮನೆ ಶೌಚಾಲಯ"),
    benefit: l("घर में शौचालय बनाने के लिए ₹12,000 की मदद", "₹12,000 to build a toilet at home", "বাড়িতে শৌচালয় বানাতে ₹১২,০০০", "घरी शौचालयासाठी ₹12,000", "வீட்டில் கழிப்பறை கட்ட ₹12,000", "ఇంట్లో మరుగుదొడ్డికి ₹12,000", "ಮನೆಯಲ್ಲಿ ಶೌಚಾಲಯಕ್ಕೆ ₹12,000"),
    docs: ["aadhaar", "bank", "photo"], where: ["panchayat"], portal: "https://swachhbharatmission.ddws.gov.in",
    keywords: ["toilet", "shauchalay", "swachh", "शौचालय", "स्वच्छ", "শৌচালয়", "শৌচাগার", "शौचालय", "கழிப்பறை", "మరుగుదొడ్డి", "ಶೌಚಾಲಯ"],
    rule: (p) => p.area === "rural" && (p.houseType === "kutcha" || p.houseType === "none") ? { v: "maybe", why: ["rural", "kutcha"], value: 12000 } : null,
  }),
  define({
    id: "onorc", icon: "🔁", category: "food",
    name: l("एक राष्ट्र एक राशन कार्ड", "One Nation One Ration Card", "এক দেশ এক রেশন কার্ড", "एक देश एक रेशन कार्ड", "ஒரே நாடு ஒரே ரேஷன் கார்டு", "ఒకే దేశం ఒకే రేషన్ కార్డ్", "ಒಂದು ರಾಷ್ಟ್ರ ಒಂದು ಪಡಿತರ ಚೀಟಿ"),
    benefit: l("काम के लिए दूसरे शहर/राज्य गए हों तो वहीं किसी भी राशन दुकान से अपना राशन लें – 'मेरा राशन' ऐप", "Moved for work? Collect your ration from any shop in any state – 'Mera Ration' app", "কাজে অন্য রাজ্যে গেলে সেখানেই রেশন নিন", "कामासाठी दुसऱ्या राज्यात गेलात तरी तिथेच रेशन घ्या", "வேலைக்காக வேறு மாநிலம் சென்றாலும் அங்கேயே ரேஷன் பெறலாம்", "పని కోసం వేరే రాష్ట్రం వెళ్లినా అక్కడే రేషన్ తీసుకోండి", "ಕೆಲಸಕ್ಕಾಗಿ ಬೇರೆ ರಾಜ್ಯಕ್ಕೆ ಹೋದರೂ ಅಲ್ಲೇ ಪಡಿತರ ಪಡೆಯಿರಿ"),
    docs: ["ration", "aadhaar"], where: ["food"], portal: "https://nfsa.gov.in", helpline: "14445",
    keywords: ["one nation", "onorc", "mera ration", "migrant", "एक राष्ट्र", "मेरा राशन", "এক দেশ", "ஒரே நாடு", "ఒకే దేశం", "ಒಂದು ರಾಷ್ಟ್ರ"],
    rule: (p) => p.hasRationCard && (p.occupation === "labourer" || p.area === "urban") ? { v: "eligible", why: ["hasRation", p.occupation === "labourer" ? "labourer" : "urban"] } : null,
  }),
  define({
    id: "pmgdisha", icon: "💻", category: "education",
    name: l("पीएम ग्रामीण डिजिटल साक्षरता (PMGDISHA)", "PMGDISHA (free digital literacy)", "পিএমজিদিশা (ডিজিটাল সাক্ষরতা)", "पीएमजीदिशा (डिजिटल साक्षरता)", "பிஎம்ஜிதிஷா (டிஜிட்டல் கல்வி)", "పిఎంజీదిశ (డిజిటల్ అక్షరాస్యత)", "ಪಿಎಂಜಿದಿಶಾ (ಡಿಜಿಟಲ್ ಸಾಕ್ಷರತೆ)"),
    benefit: l("गाँव में मुफ़्त मोबाइल-कंप्यूटर ट्रेनिंग: UPI, ऑनलाइन फ़ॉर्म, डिजीलॉकर", "Free phone and computer training in villages: UPI, online forms, DigiLocker", "গ্রামে বিনামূল্যে মোবাইল-কম্পিউটার প্রশিক্ষণ", "गावात मोफत मोबाइल-संगणक प्रशिक्षण", "கிராமத்தில் இலவச மொபைல்-கணினி பயிற்சி", "గ్రామంలో ఉచిత మొబైల్-కంప్యూటర్ శిక్షణ", "ಹಳ್ಳಿಯಲ್ಲಿ ಉಚಿತ ಮೊಬೈಲ್-ಕಂಪ್ಯೂಟರ್ ತರಬೇತಿ"),
    docs: ["aadhaar"], where: ["csc"], portal: "https://www.pmgdisha.in",
    keywords: ["digital", "computer", "pmgdisha", "डिजिटल", "कंप्यूटर", "ডিজিটাল", "டிஜிட்டல்", "డిజిటల్", "ಡಿಜಿಟಲ್"],
    rule: (p) => p.area === "rural" && age(p) >= 14 && age(p) <= 60 ? { v: "eligible", why: ["rural", "youth"] } : null,
  }),

  // ======================= state schemes (resident-only) =======================
  define({
    id: "mh-ladki-bahin", icon: "💐", category: "women", state: "Maharashtra",
    name: l("मुख्यमंत्री माझी लाडकी बहीण योजना", "Mukhyamantri Majhi Ladki Bahin (Maharashtra)", "মাঝি লাডকি বহিন (মহারাষ্ট্র)", "मुख्यमंत्री माझी लाडकी बहीण योजना", "லட்கி பஹின் (மகாராஷ்டிரா)", "లాడ్కీ బహిన్ (మహారాష్ట్ర)", "ಲಾಡ್ಕಿ ಬಹಿನ್ (ಮಹಾರಾಷ್ಟ್ರ)"),
    benefit: l("21–65 वर्ष की महिलाओं को हर महीने ₹1,500", "₹1,500 every month for women aged 21–65", "২১–৬৫ বছরের মহিলাদের মাসে ₹১,৫০০", "21–65 वयाच्या महिलांना दरमहा ₹1,500", "21–65 வயது பெண்களுக்கு மாதம் ₹1,500", "21–65 ఏళ్ల మహిళలకు నెలకు ₹1,500", "21–65 ವರ್ಷದ ಮಹಿಳೆಯರಿಗೆ ತಿಂಗಳಿಗೆ ₹1,500"),
    docs: ["aadhaar", "residence", "income", "bank", "ration"], where: ["state", "anganwadi"], portal: "https://ladakibahin.maharashtra.gov.in",
    keywords: ["ladki bahin", "लाडकी बहीण", "लाडकी बहिन", "লাডকি বহিন", "லட்கி பஹின்", "లాడ్కీ బహిన్", "ಲಾಡ್ಕಿ ಬಹಿನ್"],
    rule: (p) => female(p) && age(p) >= 21 && age(p) <= 65 ? { v: inc(p) <= 250000 && !p.incomeTaxPayer ? "eligible" : "maybe", why: ["woman", "incomeOk"], value: 18000 } : null,
  }),
  define({
    id: "mp-ladli-behna", icon: "💐", category: "women", state: "Madhya Pradesh",
    name: l("मुख्यमंत्री लाडली बहना योजना", "Mukhyamantri Ladli Behna (Madhya Pradesh)", "লাডলি বহনা (মধ্যপ্রদেশ)", "लाडली बहना योजना (मध्य प्रदेश)", "லாட்லி பெஹ்னா (மத்தியப் பிரதேசம்)", "లాడ్లీ బెహనా (మధ్యప్రదేశ్)", "ಲಾಡ್ಲಿ ಬೆಹನಾ (ಮಧ್ಯಪ್ರದೇಶ)"),
    benefit: l("21–60 वर्ष की विवाहित/विधवा महिलाओं को हर महीने ₹1,250", "₹1,250 every month for married, widowed or divorced women aged 21–60", "২১–৬০ বছরের মহিলাদের মাসে ₹১,২৫০", "21–60 वयाच्या महिलांना दरमहा ₹1,250", "21–60 வயது பெண்களுக்கு மாதம் ₹1,250", "21–60 ఏళ్ల మహిళలకు నెలకు ₹1,250", "21–60 ವರ್ಷದ ಮಹಿಳೆಯರಿಗೆ ತಿಂಗಳಿಗೆ ₹1,250"),
    docs: ["aadhaar", "residence", "bank"], where: ["state", "panchayat"], portal: "https://cmladlibahna.mp.gov.in",
    keywords: ["ladli behna", "लाडली बहना", "লাডলি বহনা", "லாட்லி", "లాడ్లీ", "ಲಾಡ್ಲಿ"],
    rule: (p) => female(p) && age(p) >= 21 && age(p) <= 60 ? { v: inc(p) <= 250000 ? "eligible" : "maybe", why: ["woman", "incomeOk"], value: 15000 } : null,
  }),
  define({
    id: "ka-gruha-lakshmi", icon: "🏡", category: "women", state: "Karnataka",
    name: l("गृह लक्ष्मी (कर्नाटक)", "Gruha Lakshmi (Karnataka)", "গৃহ লক্ষ্মী (কর্ণাটক)", "गृह लक्ष्मी (कर्नाटक)", "கிருஹ லட்சுமி (கர்நாடகா)", "గృహ లక్ష్మి (కర్ణాటక)", "ಗೃಹ ಲಕ್ಷ್ಮಿ"),
    benefit: l("परिवार की मुखिया महिला को हर महीने ₹2,000", "₹2,000 every month to the woman head of the family", "পরিবারের প্রধান মহিলাকে মাসে ₹২,০০০", "कुटुंबप्रमुख महिलेला दरमहा ₹2,000", "குடும்பத் தலைவிக்கு மாதம் ₹2,000", "కుటుంబ పెద్ద అయిన మహిళకు నెలకు ₹2,000", "ಕುಟುಂಬದ ಯಜಮಾನಿಗೆ ತಿಂಗಳಿಗೆ ₹2,000"),
    docs: ["aadhaar", "ration", "bank"], where: ["state", "csc"], portal: "https://sevasindhugs.karnataka.gov.in",
    keywords: ["gruha lakshmi", "griha lakshmi", "गृह लक्ष्मी", "গৃহ লক্ষ্মী", "கிருஹ லட்சுமி", "గృహ లక్ష్మి", "ಗೃಹ ಲಕ್ಷ್ಮಿ"],
    rule: (p) => age(p) >= 18 && !p.incomeTaxPayer ? { v: female(p) ? "eligible" : "maybe", why: [female(p) ? "woman" : "womanInFamily", "notTax"], value: 24000 } : null,
  }),
  define({
    id: "ka-shakti", icon: "🚌", category: "women", state: "Karnataka",
    name: l("शक्ति – महिलाओं के लिए मुफ़्त बस (कर्नाटक)", "Shakti – free bus travel for women (Karnataka)", "শক্তি – মহিলাদের বিনামূল্যে বাস", "शक्ती – महिलांना मोफत बस", "சக்தி – பெண்களுக்கு இலவச பஸ்", "శక్తి – మహిళలకు ఉచిత బస్సు", "ಶಕ್ತಿ – ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಬಸ್"),
    benefit: l("राज्य की सरकारी बसों में महिलाओं के लिए मुफ़्त सफ़र", "Free travel for women in state-run buses", "রাজ্যের সরকারি বাসে মহিলাদের বিনামূল্যে যাত্রা", "राज्य परिवहन बसमध्ये महिलांना मोफत प्रवास", "அரசுப் பேருந்துகளில் பெண்களுக்கு இலவசப் பயணம்", "ప్రభుత్వ బస్సుల్లో మహిళలకు ఉచిత ప్రయాణం", "ಸರ್ಕಾರಿ ಬಸ್‌ಗಳಲ್ಲಿ ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಪ್ರಯಾಣ"),
    docs: ["aadhaar"], where: ["state"], portal: "https://sevasindhu.karnataka.gov.in",
    keywords: ["shakti", "free bus", "मुफ़्त बस", "বিনামূল্যে বাস", "இலவச பஸ்", "ఉచిత బస్సు", "ಶಕ್ತಿ", "ಉಚಿತ ಬಸ್"],
    rule: (p) => female(p) ? { v: "eligible", why: ["woman"], value: 6000 } : null,
  }),
  define({
    id: "tn-magalir-urimai", icon: "🌺", category: "women", state: "Tamil Nadu",
    name: l("कलैञर महिला अधिकार राशि (तमिलनाडु)", "Kalaignar Magalir Urimai Thogai (Tamil Nadu)", "মগলির উরিমাই তোগাই (তামিলনাড়ু)", "मगलिर उरिमै थोगै (तमिळनाडू)", "கலைஞர் மகளிர் உரிமைத் தொகை", "మగళిర్ ఉరిమై తొగై (తమిళనాడు)", "ಮಗಳಿರ್ ಉರಿಮೈ ತೊಗೈ (ತಮಿಳುನಾಡು)"),
    benefit: l("परिवार की मुखिया महिला को हर महीने ₹1,000", "₹1,000 every month to the woman head of the family", "পরিবারের প্রধান মহিলাকে মাসে ₹১,০০০", "कुटुंबप्रमुख महिलेला दरमहा ₹1,000", "குடும்பத் தலைவிக்கு மாதம் ₹1,000", "కుటుంబ పెద్ద మహిళకు నెలకు ₹1,000", "ಕುಟುಂಬದ ಯಜಮಾನಿಗೆ ತಿಂಗಳಿಗೆ ₹1,000"),
    docs: ["aadhaar", "ration", "bank"], where: ["state"], portal: "https://kmut.tn.gov.in",
    keywords: ["magalir urimai", "urimai thogai", "kalaignar", "மகளிர் உரிமை", "உரிமைத் தொகை", "கலைஞர்"],
    rule: (p) => age(p) >= 21 && inc(p) <= 250000 ? { v: female(p) ? "eligible" : "maybe", why: [female(p) ? "woman" : "womanInFamily", "incomeOk"], value: 12000 } : null,
  }),
  define({
    id: "tn-free-bus", icon: "🚌", category: "women", state: "Tamil Nadu",
    name: l("विडियल पयनम – महिलाओं के लिए मुफ़्त बस (तमिलनाडु)", "Vidiyal Payanam – free town bus for women (Tamil Nadu)", "মহিলাদের বিনামূল্যে বাস (তামিলনাড়ু)", "महिलांना मोफत बस (तमिळनाडू)", "விடியல் பயணம் – பெண்களுக்கு இலவச நகரப் பேருந்து", "మహిళలకు ఉచిత బస్సు (తమిళనాడు)", "ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಬಸ್ (ತಮಿಳುನಾಡು)"),
    benefit: l("सरकारी टाउन बसों में महिलाओं का सफ़र मुफ़्त", "Free travel for women in government town buses", "সরকারি টাউন বাসে মহিলাদের বিনামূল্যে যাত্রা", "सरकारी टाऊन बसमध्ये महिलांना मोफत प्रवास", "அரசு நகரப் பேருந்துகளில் பெண்களுக்கு இலவசம்", "ప్రభుత్వ టౌన్ బస్సుల్లో మహిళలకు ఉచితం", "ಸರ್ಕಾರಿ ಟೌನ್ ಬಸ್‌ಗಳಲ್ಲಿ ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ"),
    docs: [], where: ["state"], portal: "https://www.tn.gov.in",
    keywords: ["vidiyal payanam", "விடியல் பயணம்", "இலவச பேருந்து"],
    rule: (p) => female(p) ? { v: "eligible", why: ["woman"], value: 6000 } : null,
  }),
  define({
    id: "wb-lakshmir-bhandar", icon: "🪔", category: "women", state: "West Bengal",
    name: l("लक्ष्मीर भंडार (पश्चिम बंगाल)", "Lakshmir Bhandar (West Bengal)", "লক্ষ্মীর ভাণ্ডার", "लक्ष्मीर भांडार (पश्चिम बंगाल)", "லட்சுமிர் பண்டார் (மேற்கு வங்கம்)", "లక్ష్మీర్ భండార్ (పశ్చిమ బెంగాల్)", "ಲಕ್ಷ್ಮೀರ್ ಭಂಡಾರ್ (ಪಶ್ಚಿಮ ಬಂಗಾಳ)"),
    benefit: l("25–60 वर्ष की महिलाओं को हर महीने ₹1,000 (एससी/एसटी को ₹1,200)", "₹1,000 a month for women aged 25–60 (₹1,200 for SC/ST)", "২৫–৬০ বছরের মহিলাদের মাসে ₹১,০০০ (এসসি/এসটি ₹১,২০০)", "25–60 वयाच्या महिलांना दरमहा ₹1,000 (एससी/एसटी ₹1,200)", "25–60 வயது பெண்களுக்கு மாதம் ₹1,000 (எஸ்சி/எஸ்டி ₹1,200)", "25–60 ఏళ్ల మహిళలకు నెలకు ₹1,000 (ఎస్సీ/ఎస్టీ ₹1,200)", "25–60 ವರ್ಷದ ಮಹಿಳೆಯರಿಗೆ ತಿಂಗಳಿಗೆ ₹1,000 (ಎಸ್‌ಸಿ/ಎಸ್‌ಟಿ ₹1,200)"),
    docs: ["aadhaar", "bank", "caste"], where: ["state"], portal: "https://socialsecurity.wb.gov.in",
    keywords: ["lakshmir bhandar", "laxmir bhandar", "লক্ষ্মীর ভাণ্ডার", "লক্ষ্মীর ভান্ডার", "लक्ष्मीर भंडार"],
    rule: (p) => female(p) && age(p) >= 25 && age(p) <= 60 ? { v: "eligible", why: scst(p) ? ["woman", "scst"] : ["woman"], value: scst(p) ? 14400 : 12000 } : null,
  }),
  define({
    id: "wb-swasthya-sathi", icon: "🏥", category: "health", state: "West Bengal",
    name: l("स्वास्थ्य साथी (पश्चिम बंगाल)", "Swasthya Sathi (West Bengal)", "স্বাস্থ্য সাথী", "स्वास्थ्य साथी (पश्चिम बंगाल)", "ஸ்வாஸ்த்ய சாத்தி (மேற்கு வங்கம்)", "స్వాస్థ్య సాథీ (పశ్చిమ బెంగాల్)", "ಸ್ವಾಸ್ಥ್ಯ ಸಾಥಿ (ಪಶ್ಚಿಮ ಬಂಗಾಳ)"),
    benefit: l("हर परिवार को ₹5 लाख तक का मुफ़्त इलाज, कार्ड महिला के नाम पर", "Free treatment up to ₹5 lakh per family, card in the woman's name", "পরিবার প্রতি ₹৫ লাখ পর্যন্ত বিনামূল্যে চিকিৎসা, কার্ড মহিলার নামে", "प्रत्येक कुटुंबाला ₹5 लाखांपर्यंत मोफत उपचार", "குடும்பத்திற்கு ₹5 லட்சம் வரை இலவச சிகிச்சை", "కుటుంబానికి ₹5 లక్షల వరకు ఉచిత వైద్యం", "ಕುಟುಂಬಕ್ಕೆ ₹5 ಲಕ್ಷದವರೆಗೆ ಉಚಿತ ಚಿಕಿತ್ಸೆ"),
    docs: ["aadhaar", "ration"], where: ["state"], portal: "https://swasthyasathi.gov.in",
    keywords: ["swasthya sathi", "স্বাস্থ্য সাথী", "स्वास्थ्य साथी"],
    rule: (p) => p.occupation !== "salaried" || inc(p) <= 500000 ? { v: "eligible", why: [], cover: 500000 } : null,
  }),
  define({
    id: "od-subhadra", icon: "🌼", category: "women", state: "Odisha",
    name: l("सुभद्रा योजना (ओडिशा)", "Subhadra Yojana (Odisha)", "সুভদ্রা যোজনা (ওড়িশা)", "सुभद्रा योजना (ओडिशा)", "சுபத்ரா திட்டம் (ஒடிசா)", "సుభద్ర యోజన (ఒడిశా)", "ಸುಭದ್ರಾ ಯೋಜನೆ (ಒಡಿಶಾ)"),
    benefit: l("21–60 वर्ष की महिलाओं को 5 साल तक हर साल ₹10,000", "₹10,000 a year for 5 years for women aged 21–60", "২১–৬০ বছরের মহিলাদের ৫ বছর বছরে ₹১০,০০০", "21–60 वयाच्या महिलांना 5 वर्षे दरवर्षी ₹10,000", "21–60 வயது பெண்களுக்கு 5 ஆண்டுகள் ஆண்டுக்கு ₹10,000", "21–60 ఏళ్ల మహిళలకు 5 ఏళ్లు ఏటా ₹10,000", "21–60 ವರ್ಷದ ಮಹಿಳೆಯರಿಗೆ 5 ವರ್ಷ ವರ್ಷಕ್ಕೆ ₹10,000"),
    docs: ["aadhaar", "ration", "bank"], where: ["state", "anganwadi"], portal: "https://subhadra.odisha.gov.in",
    keywords: ["subhadra", "सुभद्रा", "সুভদ্রা"],
    rule: (p) => female(p) && age(p) >= 21 && age(p) <= 60 && !p.incomeTaxPayer ? { v: "eligible", why: ["woman", "notTax"], value: 10000 } : null,
  }),
  define({
    id: "up-kanya-sumangala", icon: "👧", category: "women", state: "Uttar Pradesh",
    name: l("मुख्यमंत्री कन्या सुमंगला योजना (उत्तर प्रदेश)", "Mukhyamantri Kanya Sumangala (Uttar Pradesh)", "কন্যা সুমঙ্গলা (উত্তরপ্রদেশ)", "कन्या सुमंगला योजना (उत्तर प्रदेश)", "கன்யா சுமங்களா (உத்தரப் பிரதேசம்)", "కన్యా సుమంగళ (ఉత్తరప్రదేశ్)", "ಕನ್ಯಾ ಸುಮಂಗಲಾ (ಉತ್ತರ ಪ್ರದೇಶ)"),
    benefit: l("बेटी के जन्म से स्नातक तक 6 किस्तों में ₹25,000", "₹25,000 in 6 instalments from a daughter's birth to graduation", "মেয়ের জন্ম থেকে স্নাতক পর্যন্ত ₹২৫,০০০", "मुलीच्या जन्मापासून पदवीपर्यंत ₹25,000", "மகள் பிறப்பு முதல் பட்டப்படிப்பு வரை ₹25,000", "కూతురు పుట్టినప్పటి నుండి డిగ్రీ వరకు ₹25,000", "ಮಗಳ ಜನನದಿಂದ ಪದವಿವರೆಗೆ ₹25,000"),
    docs: ["birth", "aadhaar", "income", "bank"], where: ["state", "online"], portal: "https://mksy.up.gov.in",
    keywords: ["kanya sumangala", "कन्या सुमंगला", "সুমঙ্গলা"],
    rule: (p) => p.girlChildUnder10 ? { v: inc(p) <= 300000 ? "eligible" : "maybe", why: ["girlChild", "incomeOk"], value: 25000 / 6 } : null,
  }),
  define({
    id: "tg-mahalakshmi", icon: "🚌", category: "women", state: "Telangana",
    name: l("महालक्ष्मी (तेलंगाना)", "Mahalakshmi (Telangana)", "মহালক্ষ্মী (তেলেঙ্গানা)", "महालक्ष्मी (तेलंगणा)", "மகாலட்சுமி (தெலங்கானா)", "మహాలక్ష్మి", "ಮಹಾಲಕ್ಷ್ಮಿ (ತೆಲಂಗಾಣ)"),
    benefit: l("महिलाओं के लिए सरकारी बसों में मुफ़्त सफ़र और ₹500 में गैस सिलेंडर", "Free state bus travel for women and LPG cylinders at ₹500", "মহিলাদের বিনামূল্যে বাস ও ₹৫০০-তে গ্যাস", "महिलांना मोफत बस व ₹500 मध्ये गॅस", "பெண்களுக்கு இலவச பஸ், ₹500க்கு எரிவாயு", "మహిళలకు ఉచిత బస్సు, ₹500కే గ్యాస్ సిలిండర్", "ಮಹಿಳೆಯರಿಗೆ ಉಚಿತ ಬಸ್, ₹500ಕ್ಕೆ ಗ್ಯಾಸ್"),
    docs: ["aadhaar", "ration"], where: ["state"], portal: "https://www.telangana.gov.in",
    keywords: ["mahalakshmi", "మహాలక్ష్మి", "महालक्ष्मी", "free bus"],
    rule: (p) => female(p) ? { v: "eligible", why: ["woman"], value: 6000 } : null,
  }),
  define({
    id: "ap-annadata", icon: "🌾", category: "farm", state: "Andhra Pradesh",
    name: l("अन्नदाता सुखीभव (आंध्र प्रदेश)", "Annadata Sukhibhava (Andhra Pradesh)", "অন্নদাতা সুখীভব (অন্ধ্রপ্রদেশ)", "अन्नदाता सुखीभव (आंध्र प्रदेश)", "அன்னதாதா சுகிபவ (ஆந்திரா)", "అన్నదాత సుఖీభవ", "ಅನ್ನದಾತ ಸುಖೀಭವ (ಆಂಧ್ರ)"),
    benefit: l("किसानों को पीएम-किसान सहित हर साल ₹20,000 तक", "Up to ₹20,000 a year for farmers, including PM-KISAN", "কৃষকদের বছরে ₹২০,০০০ পর্যন্ত", "शेतकऱ्यांना वार्षिक ₹20,000 पर्यंत", "விவசாயிகளுக்கு ஆண்டுக்கு ₹20,000 வரை", "రైతులకు పీఎం-కిసాన్‌తో కలిపి ఏటా ₹20,000 వరకు", "ರೈತರಿಗೆ ವರ್ಷಕ್ಕೆ ₹20,000ವರೆಗೆ"),
    docs: ["aadhaar", "land", "bank"], where: ["state", "agri"], portal: "https://annadathasukhibhava.ap.gov.in",
    keywords: ["annadata", "sukhibhava", "అన్నదాత", "సుఖీభవ"],
    rule: (p) => is(p, "farmer") && (p.landAcres ?? 0) > 0 && !p.incomeTaxPayer ? { v: "eligible", why: ["farmer", "ownsLand"], value: 14000 } : null,
  }),
  define({
    id: "bh-kanya-utthan", icon: "🎓", category: "education", state: "Bihar",
    name: l("मुख्यमंत्री कन्या उत्थान योजना (बिहार)", "Mukhyamantri Kanya Utthan (Bihar)", "কন্যা উত্থান যোজনা (বিহার)", "कन्या उत्थान योजना (बिहार)", "கன்யா உத்தான் (பீகார்)", "కన్యా ఉత్థాన్ (బీహార్)", "ಕನ್ಯಾ ಉತ್ಥಾನ್ (ಬಿಹಾರ)"),
    benefit: l("बेटियों को 12वीं पास पर ₹25,000 और स्नातक पर ₹50,000", "₹25,000 for girls passing Class 12 and ₹50,000 on graduation", "মেয়েদের দ্বাদশ পাশে ₹২৫,০০০, স্নাতকে ₹৫০,০০০", "मुलींना 12वी उत्तीर्ण ₹25,000, पदवी ₹50,000", "பெண்களுக்கு 12ஆம் வகுப்பில் ₹25,000, பட்டத்தில் ₹50,000", "బాలికలకు 12వ తరగతికి ₹25,000, డిగ్రీకి ₹50,000", "ಹೆಣ್ಣುಮಕ್ಕಳಿಗೆ 12ನೇ ತರಗತಿಗೆ ₹25,000, ಪದವಿಗೆ ₹50,000"),
    docs: ["aadhaar", "marks", "bank", "residence"], where: ["state", "online"], portal: "https://medhasoft.bihar.gov.in",
    keywords: ["kanya utthan", "कन्या उत्थान", "उत्थान"],
    rule: (p) => (female(p) && is(p, "student") && age(p) >= 16 && age(p) <= 25) || p.girlChildUnder10 ? { v: "maybe", why: [p.girlChildUnder10 && !is(p, "student") ? "girlChild" : "student"], value: 0 } : null,
  }),
  define({
    id: "rj-chiranjeevi", icon: "🏥", category: "health", state: "Rajasthan",
    name: l("मुख्यमंत्री आयुष्मान आरोग्य योजना (राजस्थान)", "Mukhyamantri Ayushman Arogya (Rajasthan)", "আয়ুষ্মান আরোগ্য (রাজস্থান)", "आयुष्मान आरोग्य योजना (राजस्थान)", "ஆயுஷ்மான் ஆரோக்யா (ராஜஸ்தான்)", "ఆయుష్మాన్ ఆరోగ్య (రాజస్థాన్)", "ಆಯುಷ್ಮಾನ್ ಆರೋಗ್ಯ (ರಾಜಸ್ಥಾನ)"),
    benefit: l("परिवार को हर साल ₹25 लाख तक का कैशलेस इलाज", "Cashless treatment up to ₹25 lakh per family per year", "পরিবার প্রতি বছরে ₹২৫ লাখ পর্যন্ত চিকিৎসা", "कुटुंबाला वार्षिक ₹25 लाखांपर्यंत उपचार", "குடும்பத்திற்கு ஆண்டுக்கு ₹25 லட்சம் வரை சிகிச்சை", "కుటుంబానికి ఏటా ₹25 లక్షల వరకు వైద్యం", "ಕುಟುಂಬಕ್ಕೆ ವರ್ಷಕ್ಕೆ ₹25 ಲಕ್ಷದವರೆಗೆ ಚಿಕಿತ್ಸೆ"),
    docs: ["aadhaar", "ration"], where: ["state", "hospital"], portal: "https://maa.rajasthan.gov.in",
    keywords: ["chiranjeevi", "arogya", "चिरंजीवी", "आरोग्य", "माँ योजना"],
    rule: (p) => ({ v: lowInc(p, 300000) || p.houseType !== "pucca" ? "eligible" : "maybe", why: ["lowIncome"], cover: 2500000 }),
  }),
];

/** Category for the core schemes defined in schemes.ts. */
export const CORE_CATEGORY: Record<string, Category> = {
  "pm-kisan": "farm", ayushman: "health", nfsa: "food", pmay: "housing", ujjwala: "women",
  "oldage-pension": "pension", "disability-pension": "pension", pmmvy: "women", sukanya: "women",
  "jan-dhan": "money", insurance: "insurance", "atal-pension": "pension", "pm-sym": "pension",
  mgnrega: "work", svanidhi: "loan", mudra: "loan", scholarship: "education",
};

export const CATEGORY_LABEL: Record<Category, L10n> = {
  money: l("बैंक और पैसा", "Bank & money", "ব্যাংক ও টাকা", "बँक व पैसा", "வங்கி & பணம்", "బ్యాంక్ & డబ్బు", "ಬ್ಯಾಂಕ್ & ಹಣ"),
  food: l("राशन", "Food & ration", "রেশন", "रेशन", "ரேஷன்", "రేషన్", "ಪಡಿತರ"),
  health: l("स्वास्थ्य", "Health", "স্বাস্থ্য", "आरोग्य", "சுகாதாரம்", "ఆరోగ్యం", "ಆರೋಗ್ಯ"),
  housing: l("घर और बिजली", "Home & energy", "বাড়ি ও বিদ্যুৎ", "घर व वीज", "வீடு & மின்சாரம்", "ఇల్లు & విద్యుత్", "ಮನೆ & ವಿದ್ಯುತ್"),
  pension: l("पेंशन और बचत", "Pension & savings", "পেনশন ও সঞ্চয়", "पेन्शन व बचत", "ஓய்வூதியம் & சேமிப்பு", "పెన్షన్ & పొదుపు", "ಪಿಂಚಣಿ & ಉಳಿತಾಯ"),
  insurance: l("बीमा", "Insurance", "বিমা", "विमा", "காப்பீடு", "బీమా", "ವಿಮೆ"),
  women: l("महिलाएँ और बच्चे", "Women & children", "মহিলা ও শিশু", "महिला व मुले", "பெண்கள் & குழந்தைகள்", "మహిళలు & పిల్లలు", "ಮಹಿಳೆ & ಮಕ್ಕಳು"),
  education: l("पढ़ाई और हुनर", "Education & skills", "শিক্ষা ও দক্ষতা", "शिक्षण व कौशल्य", "கல்வி & திறன்", "విద్య & నైపుణ్యం", "ಶಿಕ್ಷಣ & ಕೌಶಲ"),
  work: l("रोज़गार", "Work", "কাজ", "रोजगार", "வேலை", "ఉపాధి", "ಉದ್ಯೋಗ"),
  loan: l("लोन और कारोबार", "Loans & business", "ঋণ ও ব্যবসা", "कर्ज व व्यवसाय", "கடன் & தொழில்", "రుణాలు & వ్యాపారం", "ಸಾಲ & ವ್ಯಾಪಾರ"),
  farm: l("खेती और मछली", "Farming & fishing", "চাষ ও মাছ", "शेती व मत्स्य", "விவசாயம் & மீன்பிடி", "వ్యవసాయం & చేపలు", "ಕೃಷಿ & ಮೀನುಗಾರಿಕೆ"),
};
