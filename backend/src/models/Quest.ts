export type StepType = "visit_url" | "fill_form" | "visit_office" | "wait" | "prepare_docs" | "complete";

export type QuestTier = "archon" | "story" | "world" | "daily";

export type StepStatus = "locked" | "active" | "completed";

export interface QuestStep {
  id: string;
  chapter_id: string;
  order: number;
  type: StepType;
  title: string;
  description: string;
  details: string;
  action_label: string;
  action_url?: string;
  office_query?: string;
  wait_days_min?: number;
  wait_days_max?: number;
  documents?: string[];
  form_fields?: string[];
  status: StepStatus;
}

export interface QuestChapter {
  id: string;
  quest_id: string;
  order: number;
  title: string;
  description: string;
  steps: QuestStep[];
}

export interface QuestReward {
  id: string;
  quest_id: string;
  title: string;
  description: string;
  icon: string;
  type: "document" | "id" | "clearance" | "permit" | "registration";
}

export interface Quest {
  id: string;
  user_id: string;
  tier: QuestTier;
  category: string;
  title: string;
  description: string;
  lore: string;
  total_steps: number;
  completed_steps: number;
  is_completed: boolean;
  chapters: QuestChapter[];
  reward: QuestReward;
  created_at: string;
  updated_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  quest_id: string;
  current_step_id: string;
  current_chapter_id: string;
  completed_step_ids: string[];
  started_at: string;
  completed_at?: string;
  wait_until?: string;
}

export interface KnowledgeBaseProcess {
  id: string;
  category: string;
  title: string;
  agency: string;
  tier: QuestTier;
  description: string;
  estimated_days: number;
  chapters: {
    title: string;
    description: string;
    steps: {
      type: StepType;
      title: string;
      description: string;
      details: string;
      action_label: string;
      action_url?: string;
      office_query?: string;
      wait_days_min?: number;
      wait_days_max?: number;
      documents?: string[];
      form_fields?: string[];
    }[];
  }[];
  reward: {
    title: string;
    description: string;
    icon: string;
    type: QuestReward["type"];
  };
  keywords: string[];
}
