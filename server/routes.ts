import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getRandomSymbol, calculateWin } from "../client/src/lib/gameUtils";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/user", async (req, res) => {
    // For demo, we use a default user
    let user = await storage.getUserByUsername("player1");
    if (!user) {
      user = await storage.createUser({ username: "player1", balance: 1000.0 });
    }
    res.json(user);
  });

  app.post("/api/spin", async (req, res) => {
    const { userId, bet } = req.body;
    const user = await storage.getUser(userId);

    if (!user || user.balance < bet) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    const result = [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()];
    const { winMultiplier } = calculateWin(result);
    const win = winMultiplier * bet;
    const newBalance = user.balance - bet + win;

    await storage.updateUserBalance(userId, newBalance);
    const spin = await storage.createSpin({
      userId,
      bet,
      win,
      result
    });

    res.json({ spin, newBalance });
  });

  return httpServer;
}
