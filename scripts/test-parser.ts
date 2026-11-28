// Self-check for the offline voice parser + entitlement engine:  npm test
import { getField, PROFILE_FIELDS } from "../shared/profile";
import { evaluate, SCHEMES } from "../shared/catalog";
import {
  parseField, extractMany, detectCommand, detectScheme, detectFieldMention, parseNumber, matchState,
} from "../shared/voice-parser";

let pass = 0, fail = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  ok ? pass++ : fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : `   got=${JSON.stringify(got)} want=${JSON.stringify(want)}`}`);
};
const P = (id: string, text: string) => parseField(getField(id)!, text).value;

// names
eq("name en", P("name", "my name is ramesh kumar"), "Ramesh Kumar");
eq("name hi", P("name", "मेरा नाम सुनीता देवी है"), "सुनीता देवी");
eq("name bn", P("name", "আমার নাম রিনা দাস"), "রিনা দাস");
eq("name kn", P("name", "ನನ್ನ ಹೆಸರು ಮಂಜುನಾಥ"), "ಮಂಜುನಾಥ");
// numbers
eq("age years", P("age", "I am 45 years old"), 45);
eq("age words", P("age", "forty five"), 45);
eq("age hindi word", P("age", "पैंतालीस साल"), 45);
eq("age devanagari", P("age", "४५ वर्ष"), 45);
eq("age bengali digits", P("age", "৪৫ বছর"), 45);
eq("age kannada digits", P("age", "೪೫ ವರ್ಷ"), 45);
eq("income lakh", P("annualIncome", "1.5 lakh"), 150000);
eq("income hazaar hi", P("annualIncome", "80 हज़ार"), 80000);
eq("income bn", P("annualIncome", "৮০ হাজার টাকা"), 80000);
eq("income kn", P("annualIncome", "1 ಲಕ್ಷ"), 100000);
eq("income words", P("annualIncome", "two lakh fifty thousand rupees"), 250000);
eq("income commas", P("annualIncome", "₹1,20,000"), 120000);
eq("income dedh lakh", P("annualIncome", "डेढ़ लाख"), 150000);
eq("land dhai", P("landAcres", "ढाई एकड़"), 2.5);
eq("land none", P("landAcres", "nahi hai"), 0);
eq("number words", parseNumber("hello"), null);
// phone
eq("phone spaced", P("phone", "98765 43210"), "9876543210");
eq("phone words", P("phone", "nine eight seven six five four three two one zero"), "9876543210");
eq("phone double", P("phone", "nine double eight 7 6 5 4 3 2 1"), "9887654321");
eq("phone +91", P("phone", "+91 98765 43210"), "9876543210");
eq("phone skip", parseField(getField("phone")!, "छोड़ो").skipped, true);
eq("phone bad", parseField(getField("phone")!, "12345").error, "wrong_length");
// yes/no in 7 languages
eq("yes hi", P("hasBankAccount", "हाँ है"), true);
eq("no hinglish", P("hasBankAccount", "nahi koi account nahi"), false);
eq("yes mr", P("hasBankAccount", "हो आहे"), true);
eq("no mr", P("hasBankAccount", "नाही"), false);
eq("yes bn", P("hasBankAccount", "হ্যাঁ আছে"), true);
eq("no bn", P("hasBankAccount", "না নেই"), false);
eq("no ta", P("hasBankAccount", "இல்லை"), false);
eq("yes te", P("hasBankAccount", "అవును ఉంది"), true);
eq("yes kn", P("hasBankAccount", "ಹೌದು ಇದೆ"), true);
eq("no kn", P("hasBankAccount", "ಇಲ್ಲ"), false);
// choices
eq("gender hi", P("gender", "मैं महिला हूँ"), "female");
eq("gender kn", P("gender", "ಪುರುಷ"), "male");
eq("area bn", P("area", "গ্রামে থাকি"), "rural");
eq("occupation hinglish", P("occupation", "main dihadi mazdoor hoon"), "labourer");
eq("occupation no work beats work", P("occupation", "no work right now"), "unemployed");
eq("occupation ta", P("occupation", "நான் விவசாயி"), "farmer");
eq("occupation kn vendor", P("occupation", "ತಳ್ಳುಗಾಡಿ ವ್ಯಾಪಾರ"), "vendor");
eq("house kutcha", P("houseType", "कच्चा घर है"), "kutcha");
eq("house rent", P("houseType", "kiraye ke ghar mein"), "none");
eq("category sc", P("socialCategory", "SC"), "sc");
eq("category skip", parseField(getField("socialCategory")!, "skip").skipped, true);
// states
eq("state hi", matchState("उत्तर प्रदेश"), "Uttar Pradesh");
eq("state city", matchState("I live in Bengaluru"), "Karnataka");
eq("state up", matchState("UP se hoon"), "Uttar Pradesh");
eq("state bn", matchState("পশ্চিমবঙ্গ"), "West Bengal");
// commands & intents
eq("cmd back", detectCommand("पीछे"), "back");
eq("cmd not in name", detectCommand("my name is pichla ram"), null);
eq("cmd repeat kn", detectCommand("ಮತ್ತೆ"), "repeat");
eq("scheme kisan", detectScheme("PM Kisan ke baare mein batao"), "pm-kisan");
eq("scheme ration bn", detectScheme("রেশন কার্ড সম্পর্কে বলুন"), "nfsa");
eq("scheme ayushman", detectScheme("ayushman card kaise milega"), "ayushman");
eq("edit umar", detectFieldMention("umar badlo"), "age");
eq("edit income", detectFieldMention("change my income"), "annualIncome");
// bulk dictation (Wispr Flow style)
const many = extractMany("Mera naam Sunita Devi hai, umar 52 saal, gaon mein rehti hoon, Uttar Pradesh, kheti karti hoon, 3 acre zameen, 80 hazaar kamai, 5 log, mobile 98765 43210");
eq("bulk keys", Object.keys(many).sort(), ["age", "annualIncome", "area", "familyMembers", "landAcres", "name", "occupation", "phone", "state"].sort());
eq("bulk name", many.name, "Sunita Devi");
eq("bulk income", many.annualIncome, 80000);

// ---- every language × every answer type (typical speech-to-text output) ----
const perLang: Record<string, [string, string, unknown][]> = {
  mr: [["name", "माझे नाव सुनीता पाटील", "सुनीता पाटील"], ["age", "45 वर्षे", 45], ["gender", "मी स्त्री आहे", "female"], ["area", "मी गावात राहते", "rural"],
       ["occupation", "मी शेती करते", "farmer"], ["annualIncome", "80 हजार", 80000], ["familyMembers", "5 जण", 5], ["houseType", "कच्चे घर", "kutcha"],
       ["hasBankAccount", "हो आहे", true], ["hasLpg", "नाही", false], ["state", "महाराष्ट्र", "Maharashtra"]],
  bn: [["name", "আমার নাম রিনা দাস", "রিনা দাস"], ["age", "৪০ বছর", 40], ["gender", "আমি মহিলা", "female"], ["area", "শহরে থাকি", "urban"],
       ["occupation", "আমি দিনমজুর", "labourer"], ["annualIncome", "৬০ হাজার", 60000], ["familyMembers", "৪ জন", 4], ["houseType", "কাঁচা বাড়ি", "kutcha"],
       ["hasBankAccount", "হ্যাঁ আছে", true], ["hasRationCard", "না নেই", false], ["state", "পশ্চিমবঙ্গ", "West Bengal"]],
  ta: [["name", "என் பெயர் முருகன்", "முருகன்"], ["age", "45 வயது", 45], ["gender", "நான் ஆண்", "male"], ["area", "கிராமத்தில்", "rural"],
       ["occupation", "நான் விவசாயி", "farmer"], ["annualIncome", "1 லட்சம்", 100000], ["familyMembers", "5 பேர்", 5], ["houseType", "குடிசை வீடு", "kutcha"],
       ["hasBankAccount", "ஆமா இருக்கு", true], ["disability", "இல்லை", false], ["state", "தமிழ்நாடு", "Tamil Nadu"], ["landAcres", "2 ஏக்கர்", 2]],
  te: [["name", "నా పేరు లక్ష్మి", "లక్ష్మి"], ["age", "38 సంవత్సరాలు", 38], ["gender", "నేను స్త్రీ", "female"], ["area", "నగరంలో ఉంటాను", "urban"],
       ["occupation", "వీధి వ్యాపారి", "vendor"], ["annualIncome", "90 వేలు", 90000], ["familyMembers", "4 మంది", 4], ["houseType", "అద్దె ఇల్లు", "none"],
       ["hasBankAccount", "అవును ఉంది", true], ["hasLpg", "లేదు", false], ["state", "తెలంగాణ", "Telangana"]],
  kn: [["name", "ನನ್ನ ಹೆಸರು ಮಂಜುನಾಥ", "ಮಂಜುನಾಥ"], ["age", "45 ವರ್ಷ", 45], ["gender", "ನಾನು ಪುರುಷ", "male"], ["area", "ಹಳ್ಳಿಯಲ್ಲಿ", "rural"],
       ["occupation", "ನಾನು ರೈತ", "farmer"], ["annualIncome", "1 ಲಕ್ಷ", 100000], ["familyMembers", "5 ಜನ", 5], ["houseType", "ಪಕ್ಕಾ ಮನೆ", "pucca"],
       ["hasBankAccount", "ಹೌದು ಇದೆ", true], ["hasRationCard", "ಇಲ್ಲ", false], ["state", "ಕರ್ನಾಟಕ", "Karnataka"], ["landAcres", "3 ಎಕರೆ", 3]],
  hi: [["name", "मेरा नाम रमेश है", "रमेश"], ["age", "60 साल", 60], ["gender", "पुरुष", "male"], ["area", "शहर में", "urban"],
       ["occupation", "ठेला लगाता हूँ", "vendor"], ["annualIncome", "डेढ़ लाख", 150000], ["familyMembers", "6 लोग", 6], ["houseType", "पक्का घर", "pucca"],
       ["hasBankAccount", "जी हाँ", true], ["hasLpg", "नहीं है", false], ["state", "बिहार", "Bihar"]],
  en: [["name", "I am Priya Sharma", "Priya Sharma"], ["age", "thirty two", 32], ["gender", "female", "female"], ["area", "I live in a city", "urban"],
       ["occupation", "I run a small shop", "business"], ["annualIncome", "2 lakh", 200000], ["familyMembers", "four", 4], ["houseType", "rented house", "none"],
       ["hasBankAccount", "yes I do", true], ["hasLpg", "no", false], ["state", "Gujarat", "Gujarat"]],
};
for (const [lang, rows] of Object.entries(perLang)) for (const [id, said, want] of rows) eq(`[${lang}] ${id}: ${said}`, P(id, said), want);
for (const lang of ["hi", "en", "bn", "mr", "ta", "te", "kn"]) {
  for (const f of PROFILE_FIELDS) {
    eq(`[${lang}] question exists: ${f.id}`, Boolean(f.question[lang as keyof typeof f.question]?.trim()), true);
  }
}

eq("[ta] year is not man", extractMany("என் பெயர் முருகன் 45 ஆண்டு").gender, undefined);
eq("[ta] city inflected", P("area", "நகரத்தில் வசிக்கிறேன்"), "urban");
eq("[kn] city inflected", P("area", "ನಗರದಲ್ಲಿ ಇದ್ದೇನೆ"), "urban");
eq("[te] farmer inflected", P("occupation", "నేను రైతుని"), "farmer");

// entitlement engine
const farmer = evaluate({ name: "Sunita", age: 52, gender: "female", state: "Uttar Pradesh", area: "rural", occupation: "farmer", landAcres: 3, incomeTaxPayer: false, annualIncome: 80000, familyMembers: 5, houseType: "kutcha", hasBankAccount: true, hasRationCard: false, hasLpg: false, disability: false, girlChildUnder10: true });
const ids = farmer.results.filter((r) => r.verdict === "eligible").map((r) => r.id);
for (const s of ["pm-kisan", "ayushman", "nfsa", "pmay", "ujjwala", "mgnrega", "sukanya", "insurance"]) eq(`farmer gets ${s}`, ids.includes(s), true);
eq("farmer yearly value (excl. one-time grants) > ₹30k", farmer.yearlyValue > 30000, true);
console.log("   farmer family yearly value:", farmer.yearlyValue, "eligible:", farmer.eligibleCount);
eq("farmer docs include aadhaar first", farmer.documents[0], "aadhaar");
const rich = evaluate({ age: 35, occupation: "salaried", annualIncome: 1200000, incomeTaxPayer: true, area: "urban", houseType: "pucca", hasBankAccount: true, hasRationCard: true, hasLpg: true, familyMembers: 3, gender: "male" });
const richIds = rich.results.filter((r) => r.verdict === "eligible").map((r) => r.id);
eq("salaried rich: no kisan/ayushman/ration/pmay", ["pm-kisan", "ayushman", "nfsa", "pmay", "mgnrega"].some((id) => richIds.includes(id)), false);
eq("salaried rich: universal schemes still shown", ["jan-aushadhi", "abha"].every((id) => richIds.includes(id)), true);

// expanded catalogue
eq("scheme ids unique", new Set(SCHEMES.map((s) => s.id)).size, SCHEMES.length);
for (const s of SCHEMES) for (const lg of ["hi", "en", "bn", "mr", "ta", "te", "kn"] as const) {
  if (!s.name[lg]?.trim() || !s.benefit[lg]?.trim()) eq(`${s.id} translated in ${lg}`, false, true);
}
const elig = (p: Parameters<typeof evaluate>[0]) => evaluate(p).results.filter((r) => r.verdict === "eligible").map((r) => r.id);
eq("artisan → PM Vishwakarma", elig({ age: 40, occupation: "artisan", annualIncome: 90000, gender: "male", area: "urban", hasBankAccount: true, hasRationCard: true, hasLpg: true, houseType: "kutcha", familyMembers: 4 }).includes("vishwakarma"), true);
eq("fisher → PMMSY + KCC", ["pmmsy", "kcc"].every((id) => elig({ age: 35, occupation: "fisher", annualIncome: 100000, gender: "male", area: "rural", hasBankAccount: true, hasRationCard: true, hasLpg: true, houseType: "kutcha", familyMembers: 5 }).includes(id)), true);
const mhWoman = { age: 30, gender: "female", state: "Maharashtra", occupation: "homemaker", annualIncome: 120000, area: "urban", hasBankAccount: true, hasRationCard: true, hasLpg: true, houseType: "pucca", familyMembers: 4 } as const;
eq("Maharashtra woman → Ladki Bahin", elig(mhWoman).includes("mh-ladki-bahin"), true);
eq("same woman in Karnataka → Gruha Lakshmi + Shakti, not Ladki Bahin", (() => { const e = elig({ ...mhWoman, state: "Karnataka" }); return e.includes("ka-gruha-lakshmi") && e.includes("ka-shakti") && !e.includes("mh-ladki-bahin"); })(), true);
eq("West Bengal woman → Lakshmir Bhandar", elig({ ...mhWoman, state: "West Bengal" }).includes("wb-lakshmir-bhandar"), true);
eq("Tamil Nadu woman → Magalir Urimai", elig({ ...mhWoman, state: "Tamil Nadu" }).includes("tn-magalir-urimai"), true);
eq("catalogue has 100+ schemes", SCHEMES.length >= 100, true);
console.log(`   catalogue: ${SCHEMES.length} schemes (${SCHEMES.filter((s) => s.state).length} state, ${new Set(SCHEMES.filter((s) => s.state).map((s) => s.state)).size} states)`);
eq("Karnataka farmer: Gruha Jyothi but no Rythu Bharosa", (() => { const e = elig({ ...mhWoman, state: "Karnataka", occupation: "farmer", landAcres: 2 }); return e.includes("ka-gruha-jyothi") && !e.includes("tg-rythu-bharosa"); })(), true);
eq("Telangana farmer 3 acres → Rythu Bharosa ₹36,000", evaluate({ ...mhWoman, state: "Telangana", occupation: "farmer", landAcres: 3 }).results.find((r) => r.id === "tg-rythu-bharosa")?.yearlyValue, 36000);
eq("Jharkhand woman → Maiyan Samman", elig({ ...mhWoman, state: "Jharkhand" }).includes("jh-maiyan-samman"), true);
eq("AP senior poor → NTR Bharosa", elig({ ...mhWoman, state: "Andhra Pradesh", age: 68, annualIncome: 50000 }).includes("ap-ntr-bharosa"), true);
eq("widow 45 low income → widow pension", elig({ ...mhWoman, age: 45, widow: true, annualIncome: 60000 }).includes("widow-pension"), true);
eq("pregnant → PMMVY + PMSMA", ["pmmvy", "pmsma"].every((id) => elig({ ...mhWoman, pregnant: true }).includes(id)), true);
eq("[hi] occupation artisan", P("occupation", "मैं बुनकर हूँ"), "artisan");
eq("[ta] occupation fisher", P("occupation", "நான் மீனவர்"), "fisher");
eq("[bn] occupation fisher", P("occupation", "আমি জেলে"), "fisher");
eq("[kn] occupation artisan", P("occupation", "ನಾನು ಬಡಗಿ"), "artisan");
eq("scheme by voice: ladki bahin", detectScheme("लाडकी बहीण योजना बद्दल सांगा"), "mh-ladki-bahin");
eq("scheme by voice: vishwakarma", detectScheme("vishwakarma yojana kya hai"), "vishwakarma");
const senior = evaluate({ age: 72, occupation: "retired", annualIncome: 40000, area: "rural", houseType: "pucca", hasBankAccount: true, hasRationCard: true, hasLpg: true, familyMembers: 2, gender: "female" });
eq("senior gets pension + ayushman", ["oldage-pension", "ayushman"].every((id) => senior.results.some((r) => r.id === id && r.verdict === "eligible")), true);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
