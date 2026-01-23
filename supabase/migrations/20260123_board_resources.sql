-- Create board_resources table for storing shared learning materials
CREATE TABLE IF NOT EXISTS board_resources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id UUID NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    category TEXT NOT NULL CHECK (category IN ('course', 'playlist', 'book', 'article', 'video', 'link', 'other')),
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    thumbnail_url TEXT,
    added_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS board_resources_board_id_idx ON board_resources(board_id);
CREATE INDEX IF NOT EXISTS board_resources_category_idx ON board_resources(category);

-- Enable RLS
ALTER TABLE board_resources ENABLE ROW LEVEL SECURITY;

-- Policy: Board members can view resources
CREATE POLICY "Board members can view resources" ON board_resources
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_resources.board_id
            AND board_members.user_id = auth.uid()
        )
    );

-- Policy: Board members can insert resources
CREATE POLICY "Board members can insert resources" ON board_resources
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_resources.board_id
            AND board_members.user_id = auth.uid()
        )
    );

-- Policy: Resource creator or board admin can update
CREATE POLICY "Resource creator or admin can update" ON board_resources
    FOR UPDATE
    USING (
        added_by = auth.uid() OR
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_resources.board_id
            AND board_members.user_id = auth.uid()
            AND board_members.role = 'admin'
        )
    );

-- Policy: Resource creator or board admin can delete
CREATE POLICY "Resource creator or admin can delete" ON board_resources
    FOR DELETE
    USING (
        added_by = auth.uid() OR
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_resources.board_id
            AND board_members.user_id = auth.uid()
            AND board_members.role = 'admin'
        )
    );
