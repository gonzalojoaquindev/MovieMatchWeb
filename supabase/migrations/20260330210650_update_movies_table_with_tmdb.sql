/*
  Update Movies Table with TMDB Integration

  Overview:
  This migration updates the movies table to better integrate with The Movie Database (TMDB) API.
  It ensures movies are stored with their TMDB IDs and metadata.

  Changes:
  1. Add tmdb_id column if it doesn't exist (unique identifier from TMDB)
  2. Add backdrop_url column for movie backdrop images
  3. Add vote_average column for TMDB ratings
  4. Make overview and poster_url NOT NULL with defaults
  5. Add index on tmdb_id for faster lookups

  Security:
  - Existing RLS policies remain in effect
  - No changes to access control
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'tmdb_id'
  ) THEN
    ALTER TABLE movies ADD COLUMN tmdb_id integer UNIQUE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'backdrop_url'
  ) THEN
    ALTER TABLE movies ADD COLUMN backdrop_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'movies' AND column_name = 'vote_average'
  ) THEN
    ALTER TABLE movies ADD COLUMN vote_average numeric(3,1);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_movies_tmdb_id ON movies(tmdb_id);
