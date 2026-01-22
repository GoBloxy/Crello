-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE board_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- ================== PROFILES ==================

-- Users can read all profiles (for member search/display)
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ================== BOARDS ==================

-- Users can view boards they're members of
CREATE POLICY "Users can view boards they're members of"
  ON boards FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = id
    )
  );

-- Users can create boards
CREATE POLICY "Users can create boards"
  ON boards FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Board admins can update boards
CREATE POLICY "Board admins can update boards"
  ON boards FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = id AND role = 'admin'
    )
  );

-- Board admins can delete boards
CREATE POLICY "Board admins can delete boards"
  ON boards FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = id AND role = 'admin'
    )
  );

-- ================== BOARD MEMBERS ==================

-- Users can view board members of boards they're members of
CREATE POLICY "Users can view board members of their boards"
  ON board_members FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members bm WHERE bm.board_id = board_members.board_id
    )
  );

-- Board admins can add members
CREATE POLICY "Board admins can add members"
  ON board_members FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members bm
      WHERE bm.board_id = board_members.board_id AND bm.role = 'admin'
    )
  );

-- Board admins can update members
CREATE POLICY "Board admins can update members"
  ON board_members FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members bm
      WHERE bm.board_id = board_members.board_id AND bm.role = 'admin'
    )
  );

-- Board admins can remove members
CREATE POLICY "Board admins can remove members"
  ON board_members FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members bm
      WHERE bm.board_id = board_members.board_id AND bm.role = 'admin'
    )
  );

-- ================== LISTS ==================

-- Users can view lists of boards they're members of
CREATE POLICY "Users can view lists of their boards"
  ON lists FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = lists.board_id
    )
  );

-- Board members can create lists
CREATE POLICY "Board members can create lists"
  ON lists FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = lists.board_id
    )
  );

-- Board members can update lists
CREATE POLICY "Board members can update lists"
  ON lists FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = lists.board_id
    )
  );

-- Board members can delete lists
CREATE POLICY "Board members can delete lists"
  ON lists FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = lists.board_id
    )
  );

-- ================== CARDS ==================

-- Users can view cards of boards they're members of
CREATE POLICY "Users can view cards of their boards"
  ON cards FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = cards.list_id)
    )
  );

-- Board members can create cards
CREATE POLICY "Board members can create cards"
  ON cards FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = cards.list_id)
    )
  );

-- Board members can update cards
CREATE POLICY "Board members can update cards"
  ON cards FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = cards.list_id)
    )
  );

-- Board members can delete cards
CREATE POLICY "Board members can delete cards"
  ON cards FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = cards.list_id)
    )
  );

-- ================== LABELS ==================

-- Users can view labels of boards they're members of
CREATE POLICY "Users can view labels of their boards"
  ON labels FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = labels.board_id
    )
  );

-- Board members can create labels
CREATE POLICY "Board members can create labels"
  ON labels FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = labels.board_id
    )
  );

-- Board members can update labels
CREATE POLICY "Board members can update labels"
  ON labels FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = labels.board_id
    )
  );

-- Board admins can delete labels
CREATE POLICY "Board admins can delete labels"
  ON labels FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = labels.board_id AND role = 'admin'
    )
  );

-- ================== CARD LABELS ==================

-- Users can view card labels
CREATE POLICY "Users can view card labels"
  ON card_labels FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = card_labels.card_id))
    )
  );

-- Board members can add/remove card labels
CREATE POLICY "Board members can add card labels"
  ON card_labels FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = card_labels.card_id))
    )
  );

CREATE POLICY "Board members can remove card labels"
  ON card_labels FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = card_labels.card_id))
    )
  );

-- ================== CARD MEMBERS ==================

-- Users can view card members
CREATE POLICY "Users can view card members"
  ON card_members FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = card_members.card_id))
    )
  );

-- Board members can add/remove card members
CREATE POLICY "Board members can add card members"
  ON card_members FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = card_members.card_id))
    )
  );

CREATE POLICY "Board members can remove card members"
  ON card_members FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = card_members.card_id))
    )
  );

-- ================== CHECKLISTS ==================

-- Users can view checklists of cards they can access
CREATE POLICY "Users can view checklists"
  ON checklists FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = checklists.card_id))
    )
  );

CREATE POLICY "Board members can create checklists"
  ON checklists FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = checklists.card_id))
    )
  );

CREATE POLICY "Board members can update checklists"
  ON checklists FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = checklists.card_id))
    )
  );

CREATE POLICY "Board members can delete checklists"
  ON checklists FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = checklists.card_id))
    )
  );

-- ================== CHECKLIST ITEMS ==================

-- Users can view checklist items
CREATE POLICY "Users can view checklist items"
  ON checklist_items FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (
        SELECT board_id FROM lists WHERE id = (
          SELECT list_id FROM cards WHERE id = (
            SELECT card_id FROM checklists WHERE id = checklist_items.checklist_id
          )
        )
      )
    )
  );

CREATE POLICY "Board members can manage checklist items"
  ON checklist_items FOR ALL USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (
        SELECT board_id FROM lists WHERE id = (
          SELECT list_id FROM cards WHERE id = (
            SELECT card_id FROM checklists WHERE id = checklist_items.checklist_id
          )
        )
      )
    )
  );

-- ================== COMMENTS ==================

CREATE POLICY "Users can view comments"
  ON comments FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = comments.card_id))
    )
  );

CREATE POLICY "Board members can create comments"
  ON comments FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = comments.card_id))
    )
  );

CREATE POLICY "Users can update own comments"
  ON comments FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON comments FOR DELETE USING (auth.uid() = user_id);

-- ================== ATTACHMENTS ==================

CREATE POLICY "Users can view attachments"
  ON attachments FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = attachments.card_id))
    )
  );

CREATE POLICY "Board members can create attachments"
  ON attachments FOR INSERT WITH CHECK (
    auth.uid() = uploaded_by AND
    auth.uid() IN (
      SELECT user_id FROM board_members 
      WHERE board_id = (SELECT board_id FROM lists WHERE id = (SELECT list_id FROM cards WHERE id = attachments.card_id))
    )
  );

CREATE POLICY "Attachment uploaders can delete"
  ON attachments FOR DELETE USING (auth.uid() = uploaded_by);

-- ================== ACTIVITIES ==================

CREATE POLICY "Users can view activities of their boards"
  ON activities FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = activities.board_id
    )
  );

CREATE POLICY "Board members can create activities"
  ON activities FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM board_members WHERE board_id = activities.board_id
    )
  );
