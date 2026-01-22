-- Fix for board_members INSERT policy
-- Allow board owners to add members (including themselves)

DROP POLICY IF EXISTS "Board admins can add members" ON board_members;

CREATE POLICY "Board admins or owners can add members"
  ON board_members FOR INSERT WITH CHECK (
    auth.uid() IN (
      -- Check if user is already an admin member
      SELECT user_id FROM board_members bm
      WHERE bm.board_id = board_members.board_id AND bm.role = 'admin'
    )
    OR
    auth.uid() IN (
      -- OR check if user is the board owner
      SELECT owner_id FROM boards
      WHERE id = board_members.board_id
    )
  );

-- Also ensure the profile check function is more robust
CREATE OR REPLACE FUNCTION check_is_board_member(board_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.board_members
    WHERE board_id = board_uuid
    AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.boards
    WHERE id = board_uuid
    AND owner_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
