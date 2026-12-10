import { Router } from "express";
import { analyzeContent } from "../ai/gemini-test.js";

const router = Router();

router.post("/analyze", async (req, res) => {
    const { description, prompt } = req.body;

    if (!description || !prompt) {
        return res.status(400).json({ message: "Both description and prompt are required" });
    }

    try {
        const { summary } = await analyzeContent(description, prompt);
        res.json({ message: "Analysis complete", summary });
    } catch (err) {
        res.status(500).json({ message: "AI analysis failed", error: err.message });
    }
});

export default router;
