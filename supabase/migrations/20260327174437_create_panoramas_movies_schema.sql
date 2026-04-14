/*
  Panoramas - Movies Feature Schema

  Overview:
  This migration creates the database schema for the Panoramas feature,
  specifically the Movies section where couples can discover and match
  on movies to watch together.

  New Tables:

  1. couples
    - id (uuid, primary key)
    - user1_id (uuid, references auth.users)
    - user2_id (uuid, references auth.users)
    - created_at (timestamptz)
    - Stores paired users/partners

  2. movies
    - id (uuid, primary key)
    - tmdb_id (integer, unique) - The Movie Database API ID
    - title (text)
    - poster_url (text)
    - overview (text)
    - genres (text array)
    - release_year (integer)
    - streaming_platforms (jsonb) - stores platform availability
    - created_at (timestamptz)
  
  3. movie_votes
    - id (uuid, primary key)
    - user_id (uuid, references auth.users)
    - movie_id (uuid, references movies)
    - vote (text) - 'like' or 'skip'
    - created_at (timestamptz)
    - Unique constraint on (user_id, movie_id)

  4. movie_matches
    - id (uuid, primary key)
    - couple_id (uuid, references couples)
    - movie_id (uuid, references movies)
    - status (text) - 'matched', 'watched', 'saved'
    - created_at (timestamptz)

  5. movie_memories
    - id (uuid, primary key)
    - couple_id (uuid, references couples)
    - movie_id (uuid, references movies)
    - photo_url (text)
    - location (text)
    - watch_date (date)
    - rating_user1 (integer) - 1-5 stars
    - rating_user2 (integer) - 1-5 stars
    - comments (text)
    - created_at (timestamptz)

  Security:
    - Enable RLS on all tables
    - Users can only access their own votes
    - Users can only access data for their couple
    - Movies table is readable by all authenticated users
*/

-- Create couples table
CREATE TABLE IF NOT EXISTS couples (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id uuid REFERENCES auth.users(id) NOT NULL,
  user2_id uuid REFERENCES auth.users(id) NOT NULL,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT different_users CHECK (user1_id != user2_id),
  CONSTRAINT ordered_users CHECK (user1_id < user2_id)
);

ALTER TABLE couples ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own couple"
  ON couples FOR SELECT
  TO authenticated
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "Users can create couples"
  ON couples FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Create movies table
CREATE TABLE IF NOT EXISTS movies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id integer UNIQUE,
  title text NOT NULL,
  poster_url text,
  overview text,
  genres text[] DEFAULT '{}',
  release_year integer,
  streaming_platforms jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE movies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view movies"
  ON movies FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert movies"
  ON movies FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create movie_votes table
CREATE TABLE IF NOT EXISTS movie_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  movie_id uuid REFERENCES movies(id) NOT NULL,
  vote text NOT NULL CHECK (vote IN ('like', 'skip')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, movie_id)
);

ALTER TABLE movie_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own votes"
  ON movie_votes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own votes"
  ON movie_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own votes"
  ON movie_votes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create movie_matches table
CREATE TABLE IF NOT EXISTS movie_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid REFERENCES couples(id) NOT NULL,
  movie_id uuid REFERENCES movies(id) NOT NULL,
  status text DEFAULT 'matched' CHECK (status IN ('matched', 'watched', 'saved')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(couple_id, movie_id)
);

ALTER TABLE movie_matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couple members can view their matches"
  ON movie_matches FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_matches.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can insert matches"
  ON movie_matches FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_matches.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can update matches"
  ON movie_matches FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_matches.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_matches.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

-- Create movie_memories table
CREATE TABLE IF NOT EXISTS movie_memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid REFERENCES couples(id) NOT NULL,
  movie_id uuid REFERENCES movies(id) NOT NULL,
  photo_url text,
  location text DEFAULT '',
  watch_date date DEFAULT CURRENT_DATE,
  rating_user1 integer CHECK (rating_user1 >= 1 AND rating_user1 <= 5),
  rating_user2 integer CHECK (rating_user2 >= 1 AND rating_user2 <= 5),
  comments text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE movie_memories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couple members can view their memories"
  ON movie_memories FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_memories.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can insert memories"
  ON movie_memories FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_memories.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can update memories"
  ON movie_memories FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_memories.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_memories.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );