import { Router, Request, Response } from "express";
import { askAI } from "../services/aiService";

const router = Router();

router.post("/ai-test", async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      res.status(400).json({ message: "Please provide a prompt" });
      return;
    }

    const reply = await askAI(prompt);
    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

export default router;