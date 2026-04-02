export type StepType = "visit_url" | "fill_form" | "visit_office" | "wait" | "prepare_docs" | "complete";
export type StepStatus = "locked" | "active" | "completed";
export type QuestTier = "archon" | "story" | "world" | "daily";
export type RewardType = "document" | "id" | "clearance" | "permit" | "registration";

export interface QuestStep {
  id: string;
  chapter_id: string;
  quest_id: string;
  order: number;
  type: StepType;
  title: string;
  description: string;
  details: string;
  action_label: string;
  action_url?: string | null;
  office_query?: string | null;
  wait_days_min?: number | null;
  wait_days_max?: number | null;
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
  quest_steps: QuestStep[];
}

export interface QuestReward {
  id: string;
  quest_id: string;
  title: string;
  description: string;
  icon: string;
  type: RewardType;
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
  quest_chapters: QuestChapter[];
  quest_rewards: QuestReward[];
  created_at: string;
  updated_at: string;
}

export interface UserProgress {
  id: string;
  user_id: string;
  quest_id: string;
  current_step_id: string | null;
  current_chapter_id: string | null;
  completed_step_ids: string[];
  wait_until: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface NearbyPlace {
  place_id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  opening_hours?: { open_now: boolean; weekday_text?: string[] };
}

export interface AvailableProcess {
  id: string;
  title: string;
  agency: string;
  tier: QuestTier;
  category: string;
  description: string;
  estimated_days: number;
  keywords: string[];
}
