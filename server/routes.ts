import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserProfileSchema } from "@shared/schema";
import { z } from 'zod';

// --- UPDATED: The search schema now includes language validation ---
const searchBodySchema = z.object({
  query: z.string().min(1, { message: "Query cannot be empty" }),
  language: z.enum(['en', 'hi', 'ta', 'te'], {
    required_error: "Language is required",
  }),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all schemes
  app.get("/api/schemes", async (_req, res) => {
    try {
      const schemes = await storage.getAllSchemes();
      res.json(schemes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schemes" });
    }
  });

  // --- UPDATED: The search endpoint now uses the language ---
  app.post("/api/schemes/search", async (req, res) => {
    try {
      // 1. Validate and get both the query and the language
      const { query, language } = searchBodySchema.parse(req.body);

      // 2. Pass both query and language to the storage function
      const schemes = await storage.searchSchemes(query, language);
      
      // 3. Return the found schemes
      res.json(schemes);

    } catch (error) {
      console.error("Search API Error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid search query", details: error.errors });
      }
      res.status(500).json({ message: "Failed to search for schemes" });
    }
  });

  // Get scheme by ID
  app.get("/api/schemes/:id", async (req, res) => {
    try {
      const scheme = await storage.getScheme(req.params.id);
      if (!scheme) {
        return res.status(404).json({ message: "Scheme not found" });
      }
      res.json(scheme);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scheme" });
    }
  });

  // Get schemes by category
  app.get("/api/schemes/category/:category", async (req, res) => {
    try {
      const schemes = await storage.getSchemesByCategory(req.params.category);
      res.json(schemes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schemes by category" });
    }
  });

  // --- (The rest of your profile routes are unchanged) ---

  // Create user profile
  app.post("/api/profile", async (req, res) => {
    try {
      const validatedData = insertUserProfileSchema.parse(req.body);
      const profile = await storage.createUserProfile(validatedData);
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Invalid profile data" });
    }
  });

  // Get user profile
  app.get("/api/profile/:id", async (req, res) => {
    try {
      const profile = await storage.getUserProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Update user profile
  app.patch("/api/profile/:id", async (req, res) => {
    try {
      const validatedData = insertUserProfileSchema.partial().parse(req.body);
      const profile = await storage.updateUserProfile(req.params.id, validatedData);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      res.status(400).json({ message: "Invalid profile data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}