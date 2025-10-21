import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // High Score API Routes
  
  // Get top 10 high scores
  app.get("/api/highscores", async (req, res) => {
    try {
      const highScores = await storage.getTopHighScores(10);
      res.json(highScores);
    } catch (error) {
      console.error("Error fetching high scores:", error);
      res.status(500).json({ error: "Failed to fetch high scores" });
    }
  });

  // Submit a new high score
  app.post("/api/highscores", async (req, res) => {
    try {
      const { playerName, score, stage, bossesDefeated } = req.body;
      
      if (!playerName || typeof score !== 'number') {
        return res.status(400).json({ error: "Invalid request body" });
      }

    } catch (error) {
      console.error("Error saving high score:", error);
      res.status(500).json({ error: "Failed to save high score" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
