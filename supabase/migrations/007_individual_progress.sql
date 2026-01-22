-- Support for individual checklist progress per user

-- 1. Create the completion table
CREATE TABLE IF NOT EXISTS public.user_item_completions (
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES public.checklist_items(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, item_id)
);

-- 2. Enable RLS
ALTER TABLE public.user_item_completions ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
CREATE POLICY "Users can view their own completions"
    ON user_item_completions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own completions"
    ON user_item_completions FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- 4. Re-enable Realtime for this new table
ALTER PUBLICATION supabase_realtime ADD TABLE user_item_completions;

-- Optional: Comment out the global checked column in checklist_items view logic
-- We will keep the column in DB for now to avoid breaking existing queries, 
-- but we will switch the UI to use this new table.
