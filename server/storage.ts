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
    const scheme: Scheme = { ...insertScheme, id };
    this.schemes.set(id, scheme);
    return scheme;
  }

  async getUserProfile(id: string): Promise<UserProfile | undefined> {
    return this.userProfiles.get(id);
  }

  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> {
    const id = randomUUID();
    const profile: UserProfile = { ...insertProfile, id };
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
