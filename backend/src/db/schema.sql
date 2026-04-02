CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE quests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('archon', 'story', 'world', 'daily')),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  lore TEXT NOT NULL,
  total_steps INTEGER DEFAULT 0,
  completed_steps INTEGER DEFAULT 0,
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE quest_chapters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_id UUID REFERENCES quests(id) ON DELETE CASCADE,
  "order" INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE quest_steps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  chapter_id UUID REFERENCES quest_chapters(id) ON DELETE CASCADE,
  quest_id UUID REFERENCES quests(id) ON DELETE CASCADE,
  "order" INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('visit_url', 'fill_form', 'visit_office', 'wait', 'prepare_docs', 'complete')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  details TEXT NOT NULL,
  action_label TEXT NOT NULL,
  action_url TEXT,
  office_query TEXT,
  wait_days_min INTEGER,
  wait_days_max INTEGER,
  documents JSONB DEFAULT '[]',
  form_fields JSONB DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'active', 'completed'))
);

CREATE TABLE quest_rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quest_id UUID UNIQUE REFERENCES quests(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('document', 'id', 'clearance', 'permit', 'registration'))
);

CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  quest_id UUID REFERENCES quests(id) ON DELETE CASCADE,
  current_step_id UUID REFERENCES quest_steps(id),
  current_chapter_id UUID REFERENCES quest_chapters(id),
  completed_step_ids UUID[] DEFAULT '{}',
  wait_until TIMESTAMPTZ,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, quest_id)
);

CREATE INDEX idx_quests_user_id ON quests(user_id);
CREATE INDEX idx_quest_steps_quest_id ON quest_steps(quest_id);
CREATE INDEX idx_quest_steps_chapter_id ON quest_steps(chapter_id);
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER quests_updated_at BEFORE UPDATE ON quests
FOR EACH ROW EXECUTE FUNCTION update_updated_at();
