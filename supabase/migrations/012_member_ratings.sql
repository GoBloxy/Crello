-- Migration: Member Rating System
-- Rate teammates based on their progress on completing assigned tasks

-- Member Ratings table (rate board members)
CREATE TABLE member_ratings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
  rated_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rater_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  -- Each user can only rate another user once per board (can update)
  UNIQUE(board_id, rated_user_id, rater_user_id)
);

-- Member Performance Stats (computed per board)
CREATE TABLE member_performance (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  board_id UUID REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  -- Task completion stats
  tasks_assigned INTEGER DEFAULT 0,
  tasks_completed INTEGER DEFAULT 0,
  checklist_items_completed INTEGER DEFAULT 0,
  -- Computed average rating
  avg_rating DECIMAL(3,2) DEFAULT 0,
  total_ratings INTEGER DEFAULT 0,
  -- Time stats
  last_activity_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(board_id, user_id)
);

-- Indexes for better performance
CREATE INDEX idx_member_ratings_board ON member_ratings(board_id);
CREATE INDEX idx_member_ratings_rated_user ON member_ratings(rated_user_id);
CREATE INDEX idx_member_ratings_rater ON member_ratings(rater_user_id);
CREATE INDEX idx_member_performance_board ON member_performance(board_id);
CREATE INDEX idx_member_performance_user ON member_performance(user_id);

-- Trigger to update member_performance when rating is added/updated
CREATE OR REPLACE FUNCTION update_member_performance_rating()
RETURNS TRIGGER AS $$
DECLARE
  new_avg DECIMAL(3,2);
  new_total INTEGER;
BEGIN
  -- Calculate new average rating
  SELECT AVG(rating), COUNT(*)
  INTO new_avg, new_total
  FROM member_ratings
  WHERE board_id = NEW.board_id AND rated_user_id = NEW.rated_user_id;

  -- Upsert member_performance
  INSERT INTO member_performance (board_id, user_id, avg_rating, total_ratings, updated_at)
  VALUES (NEW.board_id, NEW.rated_user_id, COALESCE(new_avg, 0), COALESCE(new_total, 0), NOW())
  ON CONFLICT (board_id, user_id)
  DO UPDATE SET
    avg_rating = COALESCE(new_avg, 0),
    total_ratings = COALESCE(new_total, 0),
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_member_rating_change
  AFTER INSERT OR UPDATE ON member_ratings
  FOR EACH ROW
  EXECUTE FUNCTION update_member_performance_rating();

-- Enable RLS
ALTER TABLE member_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_performance ENABLE ROW LEVEL SECURITY;

-- RLS Policies for member_ratings
CREATE POLICY "Board members can view ratings"
  ON member_ratings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM board_members
      WHERE board_members.board_id = member_ratings.board_id
      AND board_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Board members can rate others"
  ON member_ratings FOR INSERT
  WITH CHECK (
    rater_user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM board_members
      WHERE board_members.board_id = member_ratings.board_id
      AND board_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own ratings"
  ON member_ratings FOR UPDATE
  USING (rater_user_id = auth.uid());

CREATE POLICY "Users can delete their own ratings"
  ON member_ratings FOR DELETE
  USING (rater_user_id = auth.uid());

-- RLS Policies for member_performance
CREATE POLICY "Board members can view performance"
  ON member_performance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM board_members
      WHERE board_members.board_id = member_performance.board_id
      AND board_members.user_id = auth.uid()
    )
  );

-- Function to recalculate member task completion stats
CREATE OR REPLACE FUNCTION recalculate_member_stats(p_board_id UUID, p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_tasks_assigned INTEGER;
  v_tasks_completed INTEGER;
  v_checklist_completed INTEGER;
BEGIN
  -- Count cards assigned to user on this board
  SELECT COUNT(*)
  INTO v_tasks_assigned
  FROM card_members cm
  JOIN cards c ON c.id = cm.card_id
  JOIN lists l ON l.id = c.list_id
  WHERE l.board_id = p_board_id AND cm.user_id = p_user_id;

  -- Count completed cards (cards marked as completed or in a "Done" list)
  SELECT COUNT(*)
  INTO v_tasks_completed
  FROM card_members cm
  JOIN cards c ON c.id = cm.card_id
  JOIN lists l ON l.id = c.list_id
  WHERE l.board_id = p_board_id 
    AND cm.user_id = p_user_id
    AND (c.completed = true OR LOWER(l.title) LIKE '%done%');

  -- Count checklist items completed by user
  SELECT COUNT(*)
  INTO v_checklist_completed
  FROM user_item_completions uic
  JOIN checklist_items ci ON ci.id = uic.item_id
  JOIN checklists ch ON ch.id = ci.checklist_id
  JOIN cards c ON c.id = ch.card_id
  JOIN lists l ON l.id = c.list_id
  WHERE l.board_id = p_board_id AND uic.user_id = p_user_id;

  -- Upsert performance stats
  INSERT INTO member_performance (board_id, user_id, tasks_assigned, tasks_completed, checklist_items_completed, last_activity_at, updated_at)
  VALUES (p_board_id, p_user_id, v_tasks_assigned, v_tasks_completed, COALESCE(v_checklist_completed, 0), NOW(), NOW())
  ON CONFLICT (board_id, user_id)
  DO UPDATE SET
    tasks_assigned = v_tasks_assigned,
    tasks_completed = v_tasks_completed,
    checklist_items_completed = COALESCE(v_checklist_completed, 0),
    last_activity_at = NOW(),
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
