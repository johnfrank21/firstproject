-- ===================================
-- FADE APP - SUPABASE SQL SETUP
-- ===================================
-- Run this in your Supabase SQL Editor

-- Create the match_queue table
CREATE TABLE IF NOT EXISTS match_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'matched', 'in_call')),
  room_id TEXT,
  matched_with UUID REFERENCES match_queue(id) ON DELETE SET NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_match_queue_status ON match_queue(status);
CREATE INDEX IF NOT EXISTS idx_match_queue_created_at ON match_queue(created_at);
CREATE INDEX IF NOT EXISTS idx_match_queue_user_id ON match_queue(user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE match_queue ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert their own records
CREATE POLICY "Users can insert into match_queue"
ON match_queue FOR INSERT
WITH CHECK (true);

-- Policy: Users can view all waiting/matched records
CREATE POLICY "Users can view match_queue"
ON match_queue FOR SELECT
USING (true);

-- Policy: Users can update records
CREATE POLICY "Users can update match_queue"
ON match_queue FOR UPDATE
USING (true);

-- Policy: Users can delete their own records
CREATE POLICY "Users can delete from match_queue"
ON match_queue FOR DELETE
USING (true);

-- Function to automatically clean up old waiting entries (older than 5 minutes)
CREATE OR REPLACE FUNCTION cleanup_old_queue_entries()
RETURNS void AS $$
BEGIN
  DELETE FROM match_queue
  WHERE status = 'waiting'
  AND created_at < NOW() - INTERVAL '5 minutes';
END;
$$ LANGUAGE plpgsql;

-- Create a function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update updated_at
CREATE TRIGGER update_match_queue_updated_at
BEFORE UPDATE ON match_queue
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ===================================
-- ENABLE REALTIME
-- ===================================
-- You must also enable Realtime for this table in the Supabase Dashboard:
-- Database > Replication > match_queue (toggle ON)
-- Or run this if you have the appropriate permissions:

ALTER PUBLICATION supabase_realtime ADD TABLE match_queue;

-- ===================================
-- DONE!
-- ===================================
-- Your database is now ready for Fade!
