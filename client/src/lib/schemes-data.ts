import type { Scheme } from "@shared/schema";

export const schemesData: Scheme[] = [
  {
    id: "pm-kisan",
    title: "PM-KISAN Scheme",
    category: "farmer",
    type: "Financial Assistance",
    description: "The Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a Central Sector Scheme to provide income support to all land-holding farmer families.",
    benefits: [
      "Financial assistance of ₹6,000 per year",
      "Direct transfer to bank account",
      "Three equal installments of ₹2,000 each",
      "No upper limit on family size"
    ],
    eligibility: [
      "Land-holding farmer families",
      "Small and marginal farmers",
      "Age: 18+ years",
      "Valid Aadhaar card required",
      "Bank account linked with Aadhaar"
    ],
    documents: [
      "Aadhaar Card",
      "Bank Account Details",
      "Land Ownership Documents"
    ],
    applicationProcess: [
      "Visit PM-KISAN portal or CSC center",
      "Fill application form with required details",
      "Upload necessary documents",
      "Submit application and get reference number",
      "Track application status online"
    ],
    officialWebsite: "https://pmkisan.gov.in",
    helpline: "155261 / 011-24300606",
    targetGroup: "farmer",
    ageRange: "18+",
    maxIncome: 200000,
    documentsRequired: 3,
    status: "active"
  },
  {
    id: "pan-card",
    title: "PAN Card Services",
    category: "general",
    type: "Identity Document",
    description: "Permanent Account Number (PAN) is a unique ten-character alphanumeric identifier issued by the Income Tax Department.",
    benefits: [
      "Unique identity for tax purposes",
      "Required for financial transactions",
      "Valid across India",
      "Lifetime validity"
    ],
    eligibility: [
      "Indian citizens and foreign nationals",
      "Age: Any age (for minors, parents can apply)",
      "Valid identity and address proof required"
    ],
    documents: [
      "Identity Proof (Aadhaar/Passport/Driving License)",
      "Address Proof (Aadhaar/Utility Bills)",
      "Date of Birth Proof",
      "Photograph"
    ],
    applicationProcess: [
      "Visit NSDL/UTIITSL website or authorized center",
      "Fill Form 49A (Indian citizens) or 49AA (foreign nationals)",
      "Submit required documents",
      "Pay application fee",
      "Receive acknowledgment receipt",
      "PAN card delivered within 15-20 days"
    ],
    officialWebsite: "https://www.incometax.gov.in",
    helpline: "020-27218080",
    targetGroup: "citizens",
    ageRange: "18+",
    maxIncome: null,
    documentsRequired: 2,
    status: "active"
  }
];
