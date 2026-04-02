import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { generateQuest, listAvailableProcesses } from "../services/questGenerator";
import { supabase } from "../db/client";
import { validate } from "../middleware/validate";
import { authMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

const GenerateSchema = z.object({
  body: z.object({
    input: z.string().min(2).max(200),
  }),
});

router.post("/generate", validate(GenerateSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId;
    const { input } = req.body;

    const quest = await generateQuest(userId, input);
    res.status(201).json({ success: true, data: quest });
  } catch (err: any) {
    if (err.message === "UNKNOWN_PROCESS") {
      res.status(422).json({
        success: false,
        error: "Could not match your input to a known government process.",
        available: listAvailableProcesses().map((p) => p.title),
      });
      return;
    }
    next(err);
  }
});

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId;

    const { data, error } = await supabase
      .from("quests")
      .select(`*, quest_chapters(*, quest_steps(*)), quest_rewards(*)`)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get("/available", (_req: Request, res: Response) => {
  res.json({ success: true, data: listAvailableProcesses() });
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId;

    const { data, error } = await supabase
      .from("quests")
      .select(`*, quest_chapters(*, quest_steps(*)), quest_rewards(*)`)
      .eq("id", req.params.id)
      .eq("user_id", userId)
      .single();

    if (error || !data) {
      res.status(404).json({ success: false, error: "Quest not found" });
      return;
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId;

    const { error } = await supabase
      .from("quests")
      .delete()
      .eq("id", req.params.id)
      .eq("user_id", userId);

    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
