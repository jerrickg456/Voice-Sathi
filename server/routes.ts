import type { Express } from "express";
import { createServer, type Server } from "http";
import { registerVoiceRoutes } from "./voice-routes";
import { registerTtsRoutes } from "./tts";

export async function registerRoutes(app: Express): Promise<Server> {
  registerVoiceRoutes(app);
  registerTtsRoutes(app);
  // Unknown API paths should be JSON 404s, never the SPA page.
  app.use("/api", (_req, res) => res.status(404).json({ message: "Not found" }));
  return createServer(app);
}
