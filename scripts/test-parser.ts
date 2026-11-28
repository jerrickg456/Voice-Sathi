// Self-check for the offline voice parser + entitlement engine:  npm test
import { getField } from "../shared/profile";
import { evaluate } from "../shared/schemes";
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

// entitlement engine
const farmer = evaluate({ name: "Sunita", age: 52, gender: "female", state: "Uttar Pradesh", area: "rural", occupation: "farmer", landAcres: 3, incomeTaxPayer: false, annualIncome: 80000, familyMembers: 5, houseType: "kutcha", hasBankAccount: true, hasRationCard: false, hasLpg: false, disability: false, girlChildUnder10: true });
const ids = farmer.results.filter((r) => r.verdict === "eligible").map((r) => r.id);
for (const s of ["pm-kisan", "ayushman", "nfsa", "pmay", "ujjwala", "mgnrega", "sukanya", "insurance"]) eq(`farmer gets ${s}`, ids.includes(s), true);
eq("farmer value > 0", farmer.yearlyValue > 100000, true);
eq("farmer docs include aadhaar first", farmer.documents[0], "aadhaar");
const rich = evaluate({ age: 35, occupation: "salaried", annualIncome: 1200000, incomeTaxPayer: true, area: "urban", houseType: "pucca", hasBankAccount: true, hasRationCard: true, hasLpg: true, familyMembers: 3, gender: "male" });
eq("salaried rich: no kisan/ayushman eligible", rich.results.filter((r) => r.verdict === "eligible").map((r) => r.id), ["insurance"]);
const senior = evaluate({ age: 72, occupation: "retired", annualIncome: 40000, area: "rural", houseType: "pucca", hasBankAccount: true, hasRationCard: true, hasLpg: true, familyMembers: 2, gender: "female" });
eq("senior gets pension + ayushman", ["oldage-pension", "ayushman"].every((id) => senior.results.some((r) => r.id === id && r.verdict === "eligible")), true);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
