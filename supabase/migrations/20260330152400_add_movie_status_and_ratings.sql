/*
  Add movie status and ratings functionality

  Overview:
  This migration adds columns to track movie watching status and user ratings
  for the couples movie feature.

  Changes:
  1. Add status column to movie_votes table to track like/skip status
  2. Create movie_statuses table to track overall couple movie status
  3. Add ratings table for watched movies with user ratings
  4. Update security policies for new tables

  New Tables:
  - movie_statuses: tracks couple's status for each movie
  - movie_ratings: stores individual user ratings for watched movies

  New Columns:
  - movie_votes.status: 'interested' or 'skipped'
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movie_votes' AND column_name = 'status'
  ) THEN
    ALTER TABLE movie_votes ADD COLUMN status text DEFAULT 'interested' CHECK (status IN ('interested', 'skipped'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS movie_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid REFERENCES couples(id) NOT NULL,
  movie_id uuid REFERENCES movies(id) NOT NULL,
  status text NOT NULL DEFAULT 'interested' CHECK (status IN ('interested', 'skipped', 'matched', 'watched')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(couple_id, movie_id)
);

ALTER TABLE movie_statuses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couple members can view their movie statuses"
  ON movie_statuses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_statuses.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can insert movie statuses"
  ON movie_statuses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_statuses.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can update movie statuses"
  ON movie_statuses FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_statuses.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_statuses.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE TABLE IF NOT EXISTS movie_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id uuid REFERENCES couples(id) NOT NULL,
  movie_id uuid REFERENCES movies(id) NOT NULL,
  user1_rating integer CHECK (user1_rating >= 0 AND user1_rating <= 5),
  user2_rating integer CHECK (user2_rating >= 0 AND user2_rating <= 5),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(couple_id, movie_id)
);

ALTER TABLE movie_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Couple members can view ratings"
  ON movie_ratings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_ratings.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can insert ratings"
  ON movie_ratings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_ratings.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );

CREATE POLICY "Couple members can update ratings"
  ON movie_ratings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_ratings.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM couples
      WHERE couples.id = movie_ratings.couple_id
      AND (couples.user1_id = auth.uid() OR couples.user2_id = auth.uid())
    )
  );
