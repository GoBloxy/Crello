-- Allow all board members to see each other's progress
DROP POLICY IF EXISTS "Users can view their own completions" ON user_item_completions;

CREATE POLICY "Board members can view all completions on the board"
    ON user_item_completions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM checklist_items ci
            JOIN checklists c ON ci.checklist_id = c.id
            JOIN cards cd ON c.card_id = cd.id
            JOIN lists l ON cd.list_id = l.id
            JOIN board_members bm ON l.board_id = bm.board_id
            WHERE ci.id = item_id AND bm.user_id = auth.uid()
        )
    );
