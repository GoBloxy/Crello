-- Board Invitation Links Migration
-- Allows board owners to generate shareable invite links

CREATE TABLE IF NOT EXISTS board_invitations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    board_id UUID REFERENCES boards(id) ON DELETE CASCADE NOT NULL,
    invite_code TEXT UNIQUE NOT NULL,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    expires_at TIMESTAMPTZ,
    max_uses INTEGER,
    use_count INTEGER DEFAULT 0,
    role TEXT CHECK (role IN ('admin', 'member')) DEFAULT 'member',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_invitations_board ON board_invitations(board_id);
CREATE INDEX IF NOT EXISTS idx_invitations_code ON board_invitations(invite_code);

-- RLS Policies
ALTER TABLE board_invitations ENABLE ROW LEVEL SECURITY;

-- Anyone can read invitations (to join via link)
CREATE POLICY "Invitations are readable by anyone" ON board_invitations
    FOR SELECT USING (true);

-- Only board admins can create invitations
CREATE POLICY "Board admins can create invitations" ON board_invitations
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_invitations.board_id
            AND board_members.user_id = auth.uid()
            AND board_members.role = 'admin'
        )
    );

-- Only board admins can update invitations
CREATE POLICY "Board admins can update invitations" ON board_invitations
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_invitations.board_id
            AND board_members.user_id = auth.uid()
            AND board_members.role = 'admin'
        )
    );

-- Only board admins can delete invitations
CREATE POLICY "Board admins can delete invitations" ON board_invitations
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM board_members
            WHERE board_members.board_id = board_invitations.board_id
            AND board_members.user_id = auth.uid()
            AND board_members.role = 'admin'
        )
    );

-- Function to generate random invite code
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TEXT AS $$
BEGIN
    RETURN encode(gen_random_bytes(6), 'base64');
END;
$$ LANGUAGE plpgsql;
