/*
  # Fix Movie Lists Schema

  1. Changes
    - Drop and recreate `movie_list_items` table to use `movie_tmdb_id` (integer) instead of `movie_id` (uuid)
    - This allows lists to work with TMDB movie IDs directly without requiring entries in the movies table
    - Preserve `movie_lists` table structure
    
  2. Security
    - Maintain RLS policies for both tables
    - Ensure users can only access their own lists and list items
*/

-- Drop existing movie_list_items table if it exists
DROP TABLE IF EXISTS movie_list_items CASCADE;

-- Create movie_lists table if it doesn't exist
CREATE TABLE IF NOT EXISTS movie_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create movie_list_items table with tmdb_id instead of movie_id
CREATE TABLE IF NOT EXISTS movie_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid REFERENCES movie_lists(id) ON DELETE CASCADE NOT NULL,
  movie_tmdb_id integer NOT NULL,
  added_at timestamptz DEFAULT now(),
  UNIQUE(list_id, movie_tmdb_id)
);

-- Enable RLS
ALTER TABLE movie_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE movie_list_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own lists" ON movie_lists;
DROP POLICY IF EXISTS "Users can insert own lists" ON movie_lists;
DROP POLICY IF EXISTS "Users can update own lists" ON movie_lists;
DROP POLICY IF EXISTS "Users can delete own lists" ON movie_lists;

DROP POLICY IF EXISTS "Users can view items in own lists" ON movie_list_items;
DROP POLICY IF EXISTS "Users can insert items in own lists" ON movie_list_items;
DROP POLICY IF EXISTS "Users can delete items in own lists" ON movie_list_items;

-- RLS Policies for movie_lists
CREATE POLICY "Users can view own lists"
  ON movie_lists FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lists"
  ON movie_lists FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lists"
  ON movie_lists FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own lists"
  ON movie_lists FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for movie_list_items
CREATE POLICY "Users can view items in own lists"
  ON movie_list_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM movie_lists
      WHERE movie_lists.id = movie_list_items.list_id
      AND movie_lists.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert items in own lists"
  ON movie_list_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM movie_lists
      WHERE movie_lists.id = movie_list_items.list_id
      AND movie_lists.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete items in own lists"
  ON movie_list_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM movie_lists
      WHERE movie_lists.id = movie_list_items.list_id
      AND movie_lists.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_movie_lists_user_id ON movie_lists(user_id);
CREATE INDEX IF NOT EXISTS idx_movie_list_items_list_id ON movie_list_items(list_id);
CREATE INDEX IF NOT EXISTS idx_movie_list_items_tmdb_id ON movie_list_items(movie_tmdb_id);