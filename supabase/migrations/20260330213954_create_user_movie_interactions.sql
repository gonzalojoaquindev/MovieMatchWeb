/*
  # User Movie Interactions System

  ## Overview
  This migration creates a comprehensive system for tracking user interactions with movies,
  including likes, skips, watches, and ratings.

  ## New Tables

  1. **user_movie_votes**
     - Tracks individual user votes (like/skip) on movies
     - `id` (uuid, primary key)
     - `user_id` (uuid, references auth.users)
     - `movie_tmdb_id` (integer, TMDB movie ID)
     - `vote_type` (text, 'like' or 'skip')
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

  2. **user_movie_watches**
     - Tracks movies watched by users with their ratings
     - `id` (uuid, primary key)
     - `user_id` (uuid, references auth.users)
     - `movie_tmdb_id` (integer, TMDB movie ID)
     - `rating` (integer, 1-5 stars)
     - `watched_at` (timestamptz)
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only read/write their own data
  - Users can view their partner's data (via couples table)
  - Authenticated users only

  ## Indexes
  - Index on user_id for both tables for fast lookups
  - Index on movie_tmdb_id for filtering
  - Unique constraint on user_id + movie_tmdb_id to prevent duplicates
*/

-- Create user_movie_votes table
CREATE TABLE IF NOT EXISTS user_movie_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_tmdb_id integer NOT NULL,
  vote_type text NOT NULL CHECK (vote_type IN ('like', 'skip')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, movie_tmdb_id)
);

-- Create user_movie_watches table
CREATE TABLE IF NOT EXISTS user_movie_watches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_tmdb_id integer NOT NULL,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  watched_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, movie_tmdb_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_user_movie_votes_user_id ON user_movie_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_user_movie_votes_movie_id ON user_movie_votes(movie_tmdb_id);
CREATE INDEX IF NOT EXISTS idx_user_movie_watches_user_id ON user_movie_watches(user_id);
CREATE INDEX IF NOT EXISTS idx_user_movie_watches_movie_id ON user_movie_watches(movie_tmdb_id);

-- Enable RLS
ALTER TABLE user_movie_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_movie_watches ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_movie_votes

CREATE POLICY "Users can view own votes"
  ON user_movie_votes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own votes"
  ON user_movie_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own votes"
  ON user_movie_votes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own votes"
  ON user_movie_votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_movie_watches

CREATE POLICY "Users can view own watches"
  ON user_movie_watches FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own watches"
  ON user_movie_watches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own watches"
  ON user_movie_watches FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own watches"
  ON user_movie_watches FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Add policies to view partner's data (for couples)

CREATE POLICY "Users can view partner votes"
  ON user_movie_votes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE (couples.user1_id = auth.uid() AND couples.user2_id = user_movie_votes.user_id)
      OR (couples.user2_id = auth.uid() AND couples.user1_id = user_movie_votes.user_id)
    )
  );

CREATE POLICY "Users can view partner watches"
  ON user_movie_watches FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE (couples.user1_id = auth.uid() AND couples.user2_id = user_movie_watches.user_id)
      OR (couples.user2_id = auth.uid() AND couples.user1_id = user_movie_watches.user_id)
    )
  );
