/*
  # Add Comment Field to Movie Watches

  ## Overview
  This migration adds a comment field to the user_movie_watches table to allow
  users to leave written feedback about movies they've watched.

  ## Changes
  1. New Column
     - `comment` (text): Optional text field for user comments about the movie

  ## Security
  - No RLS changes needed - existing policies cover this column
*/

-- Add comment column to user_movie_watches
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_movie_watches' AND column_name = 'comment'
  ) THEN
    ALTER TABLE user_movie_watches ADD COLUMN comment text;
  END IF;
END $$;
