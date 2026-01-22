-- Enable Realtime for all tables
-- This is required for supabase.channel('board:...').on('postgres_changes', ...) to work

BEGIN;
  -- If you already have a publication named 'supabase_realtime', add tables to it.
  -- If not, this might fail or you might need to create it.
  -- In Supabase, the default publication is often 'supabase_realtime'
  
  -- Create the publication if it doesn't exist (optional, usually exists in Supabase)
  -- DO NOT run CREATE PUBLICATION if it already exists, use ALTER instead.
  
  -- The safest way in a script:
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime FOR TABLE 
    boards, 
    lists, 
    cards, 
    board_members, 
    checklist_items, 
    checklists, 
    comments, 
    profiles;
COMMIT;
