import { generateWithGithubModels } from "./githubModels";
import { KnowledgeBaseProcess, Quest, QuestChapter, QuestStep, QuestReward } from "../models/Quest";
import { supabase } from "../db/client";
import { v4 as uuidv4 } from "uuid";

import sssData from "../data/sss.json";
import ltoData from "../data/lto.json";
import nbiData from "../data/nbi.json";
import philhealthData from "../data/philhealth.json";
import psaData from "../data/psa.json";

const KNOWLEDGE_BASE: KnowledgeBaseProcess[] = [
  sssData as KnowledgeBaseProcess,
  ltoData as KnowledgeBaseProcess,
  nbiData as KnowledgeBaseProcess,
  philhealthData as KnowledgeBaseProcess,
  psaData as KnowledgeBaseProcess,
];

const SYSTEM_PROMPT = `You are a quest structuring AI for a Filipino government process tracker app inspired by Genshin Impact.

You receive a government process knowledge base entry and must return a structured quest JSON.

Return ONLY valid JSON with this exact structure:
{
  "title": "Quest title in Genshin-style",
  "description": "1-2 sentence overview of what the user will accomplish",
  "lore": "A short 1-sentence flavor text in fantasy/adventure style that makes the bureaucratic task feel epic",
  "chapters": [
    {
      "title": "Chapter name",
      "description": "Brief chapter summary",
      "steps": [
        {
          "type": "visit_url|fill_form|visit_office|wait|prepare_docs|complete",
          "title": "Short action title (verb-first, like Genshin objectives)",
          "description": "One sentence describing what this step accomplishes",
          "details": "Full step-by-step explanation of what to do, what to bring, what to expect. Be specific and practical.",
          "action_label": "Button label (2-4 words, action-oriented)",
          "action_url": "URL if applicable or null",
          "office_query": "Google Places search query if type is visit_office or null",
          "wait_days_min": number or null,
          "wait_days_max": number or null,
          "documents": ["list of required documents"] or null,
          "form_fields": ["list of form fields to fill"] or null
        }
      ]
    }
  ],
  "reward": {
    "title": "Name of the document/ID/permit received",
    "description": "What this reward unlocks or enables",
    "icon": "icon name",
    "type": "document|id|clearance|permit|registration"
  }
}

Rules:
- Step titles must start with a verb (e.g., "Gather Documents", "Visit the Office", "Fill Out Form")
- Keep details practical and specific to the Philippines
- The lore field should be fun and epic, referencing the bureaucratic task as if it were an adventure
- Do not add steps not in the knowledge base
- Maintain the exact chapter structure from the knowledge base`;

function matchProcessFromInput(userInput: string): KnowledgeBaseProcess | null {
  const input = userInput.toLowerCase();
  let bestMatch: KnowledgeBaseProcess | null = null;
  let bestScore = 0;

  for (const process of KNOWLEDGE_BASE) {
    let score = 0;
    for (const keyword of process.keywords) {
      if (input.includes(keyword.toLowerCase())) {
        score += keyword.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = process;
    }
  }

  return bestScore > 0 ? bestMatch : null;
}

export async function generateQuest(userId: string, userInput: string): Promise<Quest> {
  const process = matchProcessFromInput(userInput);

  if (!process) {
    throw new Error("UNKNOWN_PROCESS");
  }

  const userPrompt = `Structure this Philippine government process into a quest:

${JSON.stringify(process, null, 2)}

The user said: "${userInput}"`;

  const rawResponse = await generateWithGithubModels(SYSTEM_PROMPT, userPrompt);
  const structured = JSON.parse(rawResponse);

  return await saveQuestToDb(userId, process, structured);
}

async function saveQuestToDb(
  userId: string,
  process: KnowledgeBaseProcess,
  structured: any
): Promise<Quest> {
  const questId = uuidv4();

  const { error: questError } = await supabase.from("quests").insert({
    id: questId,
    user_id: userId,
    tier: process.tier,
    category: process.category,
    title: structured.title,
    description: structured.description,
    lore: structured.lore,
    total_steps: structured.chapters.reduce(
      (acc: number, ch: any) => acc + ch.steps.length,
      0
    ),
    completed_steps: 0,
    is_completed: false,
  });

  if (questError) throw questError;

  const chapters: QuestChapter[] = [];

  for (let ci = 0; ci < structured.chapters.length; ci++) {
    const ch = structured.chapters[ci];
    const chapterId = uuidv4();

    await supabase.from("quest_chapters").insert({
      id: chapterId,
      quest_id: questId,
      order: ci,
      title: ch.title,
      description: ch.description,
    });

    const steps: QuestStep[] = [];

    for (let si = 0; si < ch.steps.length; si++) {
      const step = ch.steps[si];
      const stepId = uuidv4();
      const isFirst = ci === 0 && si === 0;

      await supabase.from("quest_steps").insert({
        id: stepId,
        chapter_id: chapterId,
        quest_id: questId,
        order: si,
        type: step.type,
        title: step.title,
        description: step.description,
        details: step.details,
        action_label: step.action_label,
        action_url: step.action_url ?? null,
        office_query: step.office_query ?? null,
        wait_days_min: step.wait_days_min ?? null,
        wait_days_max: step.wait_days_max ?? null,
        documents: step.documents ?? [],
        form_fields: step.form_fields ?? [],
        status: isFirst ? "active" : "locked",
      });

      steps.push({ ...step, id: stepId, chapter_id: chapterId, status: isFirst ? "active" : "locked" });
    }

    chapters.push({ id: chapterId, quest_id: questId, order: ci, title: ch.title, description: ch.description, steps });
  }

  const rewardId = uuidv4();
  await supabase.from("quest_rewards").insert({
    id: rewardId,
    quest_id: questId,
    title: structured.reward.title,
    description: structured.reward.description,
    icon: structured.reward.icon,
    type: structured.reward.type,
  });

  const firstChapter = chapters[0];
  const firstStep = firstChapter?.steps[0];

  await supabase.from("user_progress").insert({
    user_id: userId,
    quest_id: questId,
    current_step_id: firstStep?.id,
    current_chapter_id: firstChapter?.id,
    completed_step_ids: [],
  });

  return {
    id: questId,
    user_id: userId,
    tier: process.tier,
    category: process.category,
    title: structured.title,
    description: structured.description,
    lore: structured.lore,
    total_steps: chapters.reduce((a, c) => a + c.steps.length, 0),
    completed_steps: 0,
    is_completed: false,
    chapters,
    reward: { id: rewardId, quest_id: questId, ...structured.reward },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export function listAvailableProcesses() {
  return KNOWLEDGE_BASE.map((p) => ({
    id: p.id,
    title: p.title,
    agency: p.agency,
    tier: p.tier,
    category: p.category,
    description: p.description,
    estimated_days: p.estimated_days,
    keywords: p.keywords,
  }));
}
