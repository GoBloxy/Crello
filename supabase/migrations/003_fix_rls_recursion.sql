-- Fix for infinite recursion in RLS policies

-- 1. Drop the problematic policies
DROP POLICY IF EXISTS "Users can view boards they're members of" ON boards;
DROP POLICY IF EXISTS "Users can view board members of their boards" ON board_members;
DROP POLICY IF EXISTS "Users can view lists of their boards" ON lists;
DROP POLICY IF EXISTS "Users can view cards of their boards" ON cards;
DROP POLICY IF EXISTS "Users can view labels of their boards" ON labels;
DROP POLICY IF EXISTS "Users can view card labels" ON card_labels;
DROP POLICY IF EXISTS "Users can view card members" ON card_members;
DROP POLICY IF EXISTS "Users can view checklists" ON checklists;
DROP POLICY IF EXISTS "Users can view checklist items" ON checklist_items;
DROP POLICY IF EXISTS "Users can view comments" ON comments;
DROP POLICY IF EXISTS "Users can view attachments" ON attachments;
DROP POLICY IF EXISTS "Users can view activities of their boards" ON activities;

-- 2. Create security definer functions to check access
-- These bypass RLS checks inside the function to break recursion loops

CREATE OR REPLACE FUNCTION check_is_board_member(board_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.board_members
    WHERE board_id = board_uuid
    AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION check_is_board_admin(board_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.board_members
    WHERE board_id = board_uuid
    AND user_id = auth.uid()
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Re-create policies using the helper functions

-- BOARDS
CREATE POLICY "Users can view boards they're members of"
  ON boards FOR SELECT USING (
    auth.uid() = owner_id OR check_is_board_member(id)
  );

-- BOARD MEMBERS
CREATE POLICY "Users can view board members of their boards"
  ON board_members FOR SELECT USING (check_is_board_member(board_id));

-- LISTS
CREATE POLICY "Users can view lists of their boards"
  ON lists FOR SELECT USING (check_is_board_member(board_id));

-- CARDS
CREATE POLICY "Users can view cards of their boards"
  ON cards FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM lists l 
      WHERE l.id = cards.list_id AND check_is_board_member(l.board_id)
    )
  );

-- LABELS
CREATE POLICY "Users can view labels of their boards"
  ON labels FOR SELECT USING (check_is_board_member(board_id));

-- CHECKLISTS
CREATE POLICY "Users can view checklists"
  ON checklists FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM cards c
      JOIN lists l ON l.id = c.list_id
      WHERE c.id = checklists.card_id AND check_is_board_member(l.board_id)
    )
  );

-- COMMENTS
CREATE POLICY "Users can view comments"
  ON comments FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM cards c
      JOIN lists l ON l.id = c.list_id
      WHERE c.id = comments.card_id AND check_is_board_member(l.board_id)
    )
  );

-- ATTACHMENTS
CREATE POLICY "Users can view attachments"
  ON attachments FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM cards c
      JOIN lists l ON l.id = c.list_id
      WHERE c.id = attachments.card_id AND check_is_board_member(l.board_id)
    )
  );

-- ACTIVITIES
CREATE POLICY "Users can view activities of their boards"
  ON activities FOR SELECT USING (check_is_board_member(board_id));
