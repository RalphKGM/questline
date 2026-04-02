import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { supabase } from "../db/client";
import { validate } from "../middleware/validate";
import { authMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

const CompleteStepSchema = z.object({
  params: z.object({ questId: z.string().uuid() }),
  body: z.object({
    step_id: z.string().uuid(),
    wait_until: z.string().datetime().optional(),
  }),
});

router.post("/:questId/complete-step", validate(CompleteStepSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId;
    const { questId } = req.params;
    const { step_id, wait_until } = req.body;

    const { data: progress, error: progressError } = await supabase
      .from("user_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("quest_id", questId)
      .single();

    if (progressError || !progress) {
      res.status(404).json({ success: false, error: "Progress not found" });
      return;
    }

    const { data: allSteps, error: stepsError } = await supabase
      .from("quest_steps")
      .select("*")
      .eq("quest_id", questId)
      .order("order", { ascending: true });

    if (stepsError || !allSteps) throw stepsError;

    const currentIndex = allSteps.findIndex((s: any) => s.id === step_id);
    if (currentIndex === -1) {
      res.status(400).json({ success: false, error: "Step not found in quest" });
      return;
    }

    await supabase.from("quest_steps").update({ status: "completed" }).eq("id", step_id);

    const newCompletedIds = [...(progress.completed_step_ids || []), step_id];
    const nextStep = allSteps[currentIndex + 1];

    let nextStepId = null;
    let nextChapterId = progress.current_chapter_id;

    if (nextStep) {
      await supabase.from("quest_steps").update({ status: "active" }).eq("id", nextStep.id);
      nextStepId = nextStep.id;
      nextChapterId = nextStep.chapter_id;
    }

    const isQuestComplete = !nextStep;

    await supabase
      .from("user_progress")
      .update({
        completed_step_ids: newCompletedIds,
        current_step_id: nextStepId,
        current_chapter_id: nextChapterId,
        wait_until: wait_until ?? null,
        completed_at: isQuestComplete ? new Date().toISOString() : null,
      })
      .eq("user_id", userId)
      .eq("quest_id", questId);

    await supabase
      .from("quests")
      .update({
        completed_steps: newCompletedIds.length,
        is_completed: isQuestComplete,
      })
      .eq("id", questId);

    res.json({
      success: true,
      data: {
        completed_step_id: step_id,
        next_step_id: nextStepId,
        next_chapter_id: nextChapterId,
        is_quest_complete: isQuestComplete,
        total_completed: newCompletedIds.length,
        total_steps: allSteps.length,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:questId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).userId;
    const { questId } = req.params;

    const { data, error } = await supabase
      .from("user_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("quest_id", questId)
      .single();

    if (error || !data) {
      res.status(404).json({ success: false, error: "Progress not found" });
      return;
    }

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
