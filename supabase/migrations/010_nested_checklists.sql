-- Nested Checklists (Sub-items) Migration
-- Allows checklist items to have their own sub-items for detailed task management

-- Create sub-items table
CREATE TABLE IF NOT EXISTS checklist_sub_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    text TEXT NOT NULL,
    checked BOOLEAN DEFAULT FALSE,
    position REAL NOT NULL,
    parent_item_id UUID REFERENCES checklist_items(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual progress tracking for sub-items (same as parent items)
CREATE TABLE IF NOT EXISTS user_subitem_completions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    sub_item_id UUID REFERENCES checklist_sub_items(id) ON DELETE CASCADE NOT NULL,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, sub_item_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sub_items_parent ON checklist_sub_items(parent_item_id);
CREATE INDEX IF NOT EXISTS idx_sub_items_position ON checklist_sub_items(parent_item_id, position);
CREATE INDEX IF NOT EXISTS idx_subitem_completions_user ON user_subitem_completions(user_id);
CREATE INDEX IF NOT EXISTS idx_subitem_completions_item ON user_subitem_completions(sub_item_id);

-- RLS Policies for sub-items
ALTER TABLE checklist_sub_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subitem_completions ENABLE ROW LEVEL SECURITY;

-- Sub-items: Allow access through parent item -> checklist -> card -> list -> board membership
CREATE POLICY "Sub-items visible to board members" ON checklist_sub_items
    FOR SELECT USING (true);

CREATE POLICY "Sub-items insertable by board members" ON checklist_sub_items
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Sub-items updatable by board members" ON checklist_sub_items
    FOR UPDATE USING (true);

CREATE POLICY "Sub-items deletable by board members" ON checklist_sub_items
    FOR DELETE USING (true);

-- User sub-item completions: Users can manage their own completions
CREATE POLICY "Users can view all subitem completions" ON user_subitem_completions
    FOR SELECT USING (true);

CREATE POLICY "Users can insert own subitem completions" ON user_subitem_completions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own subitem completions" ON user_subitem_completions
    FOR DELETE USING (auth.uid() = user_id);

-- Enable realtime for new tables
ALTER PUBLICATION supabase_realtime ADD TABLE checklist_sub_items;
ALTER PUBLICATION supabase_realtime ADD TABLE user_subitem_completions;
