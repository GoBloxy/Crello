-- =============================================
-- FIX RLS POLICIES FOR CHECKLIST FUNCTIONALITY
-- Run this in your Supabase SQL Editor
-- =============================================

-- 0. Fix cards table policies (needed for card modal to load)
-- =============================================

ALTER TABLE cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view cards" ON cards;
DROP POLICY IF EXISTS "Users can insert cards" ON cards;
DROP POLICY IF EXISTS "Users can update cards" ON cards;
DROP POLICY IF EXISTS "Users can delete cards" ON cards;

CREATE POLICY "Users can view cards" ON cards
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM lists l
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE l.id = cards.list_id
            AND bm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert cards" ON cards
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM lists l
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE l.id = cards.list_id
            AND bm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update cards" ON cards
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM lists l
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE l.id = cards.list_id
            AND bm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete cards" ON cards
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM lists l
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE l.id = cards.list_id
            AND bm.user_id = auth.uid()
        )
    );

-- 1. Enable RLS on checklist_items if not already enabled
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies if they exist (to recreate them)
DROP POLICY IF EXISTS "Users can view checklist items" ON checklist_items;
DROP POLICY IF EXISTS "Users can insert checklist items" ON checklist_items;
DROP POLICY IF EXISTS "Users can update checklist items" ON checklist_items;
DROP POLICY IF EXISTS "Users can delete checklist items" ON checklist_items;

-- 3. Create policies for checklist_items
-- Allow users to view checklist items for boards they're members of
CREATE POLICY "Users can view checklist items" ON checklist_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM checklists c
            JOIN cards ca ON c.card_id = ca.id
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE c.id = checklist_items.checklist_id
            AND bm.user_id = auth.uid()
        )
    );

-- Allow users to insert checklist items for boards they're members of
CREATE POLICY "Users can insert checklist items" ON checklist_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM checklists c
            JOIN cards ca ON c.card_id = ca.id
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE c.id = checklist_items.checklist_id
            AND bm.user_id = auth.uid()
        )
    );

-- Allow users to update checklist items for boards they're members of
CREATE POLICY "Users can update checklist items" ON checklist_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM checklists c
            JOIN cards ca ON c.card_id = ca.id
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE c.id = checklist_items.checklist_id
            AND bm.user_id = auth.uid()
        )
    );

-- Allow users to delete checklist items for boards they're members of
CREATE POLICY "Users can delete checklist items" ON checklist_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM checklists c
            JOIN cards ca ON c.card_id = ca.id
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE c.id = checklist_items.checklist_id
            AND bm.user_id = auth.uid()
        )
    );

-- =============================================
-- 4. Fix user_item_completions table
-- =============================================

ALTER TABLE user_item_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their completions" ON user_item_completions;
DROP POLICY IF EXISTS "Users can insert their completions" ON user_item_completions;
DROP POLICY IF EXISTS "Users can delete their completions" ON user_item_completions;

-- Users can view all completions (to see who completed what)
CREATE POLICY "Users can view completions" ON user_item_completions
    FOR SELECT USING (true);

-- Users can only insert their own completions
CREATE POLICY "Users can insert their completions" ON user_item_completions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only delete their own completions
CREATE POLICY "Users can delete their completions" ON user_item_completions
    FOR DELETE USING (auth.uid() = user_id);

-- =============================================
-- 5. Fix checklists table policies (if needed)
-- =============================================

ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view checklists" ON checklists;
DROP POLICY IF EXISTS "Users can insert checklists" ON checklists;
DROP POLICY IF EXISTS "Users can update checklists" ON checklists;
DROP POLICY IF EXISTS "Users can delete checklists" ON checklists;

CREATE POLICY "Users can view checklists" ON checklists
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM cards ca
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE ca.id = checklists.card_id
            AND bm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert checklists" ON checklists
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM cards ca
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE ca.id = checklists.card_id
            AND bm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update checklists" ON checklists
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM cards ca
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE ca.id = checklists.card_id
            AND bm.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete checklists" ON checklists
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM cards ca
            JOIN lists l ON ca.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE ca.id = checklists.card_id
            AND bm.user_id = auth.uid()
        )
    );

-- =============================================
-- 6. Fix checklist_sub_items table policies (if exists)
-- =============================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'checklist_sub_items') THEN
        ALTER TABLE checklist_sub_items ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Users can manage sub items" ON checklist_sub_items;
        
        CREATE POLICY "Users can manage sub items" ON checklist_sub_items
            FOR ALL USING (true) WITH CHECK (true);
    END IF;
END $$;

-- =============================================
-- 7. Fix user_subitem_completions table policies (if exists)
-- =============================================

-- Run these individually if the DO block doesn't work
ALTER TABLE IF EXISTS user_subitem_completions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view subitem completions" ON user_subitem_completions;
DROP POLICY IF EXISTS "Users can insert subitem completions" ON user_subitem_completions;
DROP POLICY IF EXISTS "Users can update subitem completions" ON user_subitem_completions;
DROP POLICY IF EXISTS "Users can delete subitem completions" ON user_subitem_completions;
DROP POLICY IF EXISTS "Users can manage subitem completions" ON user_subitem_completions;

-- Simple policy: allow all operations for authenticated users
CREATE POLICY "Users can manage subitem completions" ON user_subitem_completions
    FOR ALL 
    USING (true) 
    WITH CHECK (auth.uid() = user_id);

-- =============================================
-- Done! Your checklist functionality should now work.
-- =============================================
