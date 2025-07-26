import { type User, type InsertUser, type Scheme, type InsertScheme, type UserProfile, type InsertUserProfile } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getAllSchemes(): Promise<Scheme[]>;
  getScheme(id: string): Promise<Scheme | undefined>;
  getSchemesByCategory(category: string): Promise<Scheme[]>;
  createScheme(scheme: InsertScheme): Promise<Scheme>;
  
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
      },
      {
        id: "voter-id",
        title: "Voter ID Services",
        category: "general",
        type: "Identity Document",
        description: "Voter Identity Card (EPIC) is an identity document issued by the Election Commission of India to eligible voters.",
        benefits: [
          "Right to vote in elections",
          "Valid identity proof",
          "Address proof document",
          "Free of cost"
        ],
        eligibility: [
          "Indian citizens only",
          "Age: 18+ years",
          "Resident of the constituency",
          "Not disqualified under any law"
        ],
        documents: [
          "Age Proof (Birth Certificate/10th Certificate)",
          "Address Proof (Aadhaar/Utility Bills)",
          "Identity Proof",
          "Recent Photograph"
        ],
        applicationProcess: [
          "Visit National Voters Service Portal or BLO",
          "Fill Form 6 for new registration",
          "Submit required documents",
          "Verification by Electoral Registration Officer",
          "Voter ID card issued after approval"
        ],
        officialWebsite: "https://voters.eci.gov.in",
        helpline: "1950",
        targetGroup: "citizens",
        ageRange: "18+",
        maxIncome: null,
        documentsRequired: 2,
        status: "active"
      },
      {
        id: "aadhaar",
        title: "Aadhaar Card Services",
        category: "general",
        type: "Identity Document",
        description: "Aadhaar is a 12-digit unique identity number issued by UIDAI to residents of India based on biometric and demographic data.",
        benefits: [
          "Unique identity for residents",
          "Digital identity verification",
          "Access to government services",
          "Direct benefit transfers"
        ],
        eligibility: [
          "All residents of India",
          "Age: Any age (including infants)",
          "Biometric data collection required"
        ],
        documents: [
          "Proof of Identity (POI)",
          "Proof of Address (POA)",
          "Proof of Relationship (for children)",
          "Date of Birth proof"
        ],
        applicationProcess: [
          "Visit nearest Aadhaar enrollment center",
          "Fill enrollment form",
          "Provide biometric data (fingerprints, iris, photo)",
          "Submit required documents",
          "Get enrollment receipt",
          "Download Aadhaar after 90 days"
        ],
        officialWebsite: "https://uidai.gov.in",
        helpline: "1947",
        targetGroup: "all_citizens",
        ageRange: "0+",
        maxIncome: null,
        documentsRequired: 2,
        status: "active"
      },
      {
        id: "ration-card",
        title: "Ration Card Services",
        category: "bpl",
        type: "Food Security",
        description: "Ration Card is an official document issued by state governments to purchase subsidized food grains under Public Distribution System.",
        benefits: [
          "Subsidized food grains",
          "Access to essential commodities",
          "Food security for families",
          "Identity and address proof"
        ],
        eligibility: [
          "Families below poverty line",
          "Above poverty line families",
          "Antyodaya Anna Yojana beneficiaries",
          "State residence proof required"
        ],
        documents: [
          "Address Proof",
          "Identity Proof",
          "Income Certificate",
          "Family Composition Details",
          "BPL Certificate (if applicable)"
        ],
        applicationProcess: [
          "Visit local Food & Civil Supplies office",
          "Fill application form",
          "Submit required documents",
          "Pay application fee",
          "Verification by officials",
          "Ration card issued after approval"
        ],
        officialWebsite: "State Food Department websites",
        helpline: "State-specific helpline numbers",
        targetGroup: "poor_families",
        ageRange: "0+",
        maxIncome: null,
        documentsRequired: 2,
        status: "active"
      },
      {
        id: "ayushman-bharat",
        title: "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana",
        category: "bpl",
        type: "Health Insurance",
        description: "World's largest health insurance scheme providing health cover of ₹5 lakh per family per year for secondary and tertiary care hospitalization.",
        benefits: [
          "Health cover of ₹5 lakh per family per year",
          "Covers 1,393 procedures including pre and post hospitalization",
          "No premium to be paid by the beneficiary",
          "Cashless and paperless access to services",
          "Covers entire family with no restrictions on family size and age"
        ],
        eligibility: [
          "Families identified as per SECC 2011 database",
          "Rural families under specific categories",
          "Urban families under occupational categories",
          "No age limit for family members"
        ],
        documents: [
          "Aadhaar Card",
          "SECC 2011 data verification",
          "Family composition details",
          "Address proof"
        ],
        applicationProcess: [
          "Verification of eligibility through SECC 2011",
          "Generation of e-Cards at Common Service Centers",
          "Visit to empanelled hospitals",
          "Verification through Aadhaar authentication",
          "Cashless treatment at hospital"
        ],
        officialWebsite: "https://pmjay.gov.in",
        helpline: "14555",
        targetGroup: "poor_families",
        ageRange: "0+",
        maxIncome: null,
        documentsRequired: 2,
        status: "active"
      },
      {
        id: "ujjwala-yojana",
        title: "Pradhan Mantri Ujjwala Yojana",
        category: "bpl",
        type: "Cooking Gas Subsidy",
        description: "A scheme to provide LPG connections to women from BPL households for ensuring universal coverage of cooking gas in the country.",
        benefits: [
          "Free LPG connection to BPL households",
          "Financial assistance for security deposit",
          "EMI facility for stove and refill",
          "Clean cooking fuel for health benefits"
        ],
        eligibility: [
          "Women belonging to BPL families",
          "Age: 18+ years",
          "Should not have LPG connection in household",
          "Listed in SECC 2011 database"
        ],
        documents: [
          "BPL Ration Card",
          "BPL Certificate",
          "Aadhaar Card",
          "Bank Account Details",
          "Address Proof"
        ],
        applicationProcess: [
          "Fill application form at LPG distributor",
          "Submit required documents",
          "Verification by distributor",
          "KYC completion",
          "LPG connection installation"
        ],
        officialWebsite: "https://pmuy.gov.in",
        helpline: "1906",
        targetGroup: "women_bpl",
        ageRange: "18+",
        maxIncome: null,
        documentsRequired: 4,
        status: "active"
      },
      {
        id: "mudra-yojana",
        title: "Pradhan Mantri Mudra Yojana",
        category: "general",
        type: "Business Loan",
        description: "A scheme to provide loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises for income generating activities.",
        benefits: [
          "Collateral-free loans up to ₹10 lakh",
          "Three categories: Shishu, Kishore, Tarun",
          "Support for income generating activities",
          "Lower interest rates than market"
        ],
        eligibility: [
          "Non-corporate, non-farm small/micro enterprises",
          "Income generating activities",
          "Manufacturing, trading, service sectors",
          "Valid business plan required"
        ],
        documents: [
          "Identity Proof",
          "Address Proof",
          "Business Plan",
          "Income Proof",
          "Bank Statements"
        ],
        applicationProcess: [
          "Approach any bank or financial institution",
          "Fill loan application form",
          "Submit business plan and documents",
          "Bank verification and processing",
          "Loan disbursement"
        ],
        officialWebsite: "https://mudra.org.in",
        helpline: "1800-180-1111",
        targetGroup: "entrepreneurs",
        ageRange: "18+",
        maxIncome: null,
        documentsRequired: 5,
        status: "active"
      },
      {
        id: "jan-dhan-yojana",
        title: "Pradhan Mantri Jan Dhan Yojana",
        category: "general",
        type: "Banking Service",
        description: "National Mission for Financial Inclusion to ensure access to financial services like banking, savings, deposit accounts, remittance, credit and insurance.",
        benefits: [
          "Zero balance bank account",
          "RuPay Debit Card with accident insurance",
          "Overdraft facility after 6 months",
          "Life insurance cover of ₹30,000",
          "Direct benefit transfer eligibility"
        ],
        eligibility: [
          "All Indian citizens",
          "Age: 10+ years",
          "No minimum balance requirement",
          "Valid identity documents required"
        ],
        documents: [
          "Aadhaar Card (preferred)",
          "Alternative: Voter ID, Driving License, PAN Card",
          "Address Proof",
          "Passport size photograph"
        ],
        applicationProcess: [
          "Visit any bank branch or Business Correspondent",
          "Fill account opening form",
          "Submit documents for verification",
          "Complete KYC process",
          "Receive bank account kit with RuPay card"
        ],
        officialWebsite: "https://pmjdy.gov.in",
        helpline: "1800-11-0001",
        targetGroup: "all_citizens",
        ageRange: "10+",
        maxIncome: null,
        documentsRequired: 2,
        status: "active"
      }
    ];

    initialSchemes.forEach(scheme => {
      this.schemes.set(scheme.id, scheme);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllSchemes(): Promise<Scheme[]> {
    return Array.from(this.schemes.values()).filter(scheme => scheme.status === "active");
  }

  async getScheme(id: string): Promise<Scheme | undefined> {
    return this.schemes.get(id);
  }

  async getSchemesByCategory(category: string): Promise<Scheme[]> {
    return Array.from(this.schemes.values()).filter(
      scheme => scheme.category === category && scheme.status === "active"
    );
  }

  async createScheme(insertScheme: InsertScheme): Promise<Scheme> {
    const id = randomUUID();
    const scheme = { ...insertScheme, id } as Scheme;
    this.schemes.set(id, scheme);
    return scheme;
  }

  async getUserProfile(id: string): Promise<UserProfile | undefined> {
    return this.userProfiles.get(id);
  }

  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> {
    const id = randomUUID();
    const profile: UserProfile = { 
      ...insertProfile, 
      id,
      language: insertProfile.language || 'en',
      age: insertProfile.age || null,
      income: insertProfile.income || null
    };
    this.userProfiles.set(id, profile);
    return profile;
  }

  async updateUserProfile(id: string, updateData: Partial<InsertUserProfile>): Promise<UserProfile | undefined> {
    const profile = this.userProfiles.get(id);
    if (!profile) return undefined;
    
    const updatedProfile = { ...profile, ...updateData };
    this.userProfiles.set(id, updatedProfile);
    return updatedProfile;
  }
}

export const storage = new MemStorage();
