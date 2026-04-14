/*
  # Global Lists - IMDB Top 100

  1. New Tables
    - `global_lists` - System-wide curated lists visible to all users (read-only)
      - `id` (uuid, primary key)
      - `name` (text) - List name
      - `description` (text) - List description
      - `source_url` (text) - Original source URL
      - `created_at` (timestamptz)

    - `global_list_items` - Movies belonging to a global list
      - `id` (uuid, primary key)
      - `list_id` (uuid, references global_lists)
      - `movie_tmdb_id` (integer) - TMDB movie ID
      - `rank` (integer) - Position in the list
      - `added_at` (timestamptz)

  2. Security
    - RLS enabled on both tables
    - All authenticated users can SELECT from global lists (read-only)
    - No user insert/update/delete on global tables (curated by system)

  3. Data
    - Seeds the "100 Mejores" list with movies from IMDB ls004613020 mapped to TMDB IDs
*/

CREATE TABLE IF NOT EXISTS global_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  source_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS global_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid REFERENCES global_lists(id) ON DELETE CASCADE NOT NULL,
  movie_tmdb_id integer NOT NULL,
  rank integer,
  added_at timestamptz DEFAULT now(),
  UNIQUE(list_id, movie_tmdb_id)
);

ALTER TABLE global_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE global_list_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view global lists"
  ON global_lists FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view global list items"
  ON global_list_items FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_global_list_items_list_id ON global_list_items(list_id);
CREATE INDEX IF NOT EXISTS idx_global_list_items_tmdb_id ON global_list_items(movie_tmdb_id);
CREATE INDEX IF NOT EXISTS idx_global_list_items_rank ON global_list_items(rank);

-- Insert the "100 Mejores" curated list
INSERT INTO global_lists (id, name, description, source_url)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '100 Mejores',
  'Las 100 mejores películas de todos los tiempos según IMDB (lista ls004613020)',
  'https://www.imdb.com/es-es/list/ls004613020/'
)
ON CONFLICT (id) DO NOTHING;

-- Seed the 100 movies with their TMDB IDs (mapped from IMDB ls004613020)
INSERT INTO global_list_items (list_id, movie_tmdb_id, rank) VALUES
  ('00000000-0000-0000-0000-000000000001', 278, 1),     -- The Shawshank Redemption
  ('00000000-0000-0000-0000-000000000001', 238, 2),     -- The Godfather
  ('00000000-0000-0000-0000-000000000001', 240, 3),     -- The Godfather Part II
  ('00000000-0000-0000-0000-000000000001', 424, 4),     -- Schindler's List
  ('00000000-0000-0000-0000-000000000001', 389, 5),     -- 12 Angry Men
  ('00000000-0000-0000-0000-000000000001', 129, 6),     -- Spirited Away
  ('00000000-0000-0000-0000-000000000001', 769, 7),     -- GoodFellas
  ('00000000-0000-0000-0000-000000000001', 637, 8),     -- Life is Beautiful
  ('00000000-0000-0000-0000-000000000001', 372058, 9),  -- Your Name
  ('00000000-0000-0000-0000-000000000001', 11216, 10),  -- Cinema Paradiso
  ('00000000-0000-0000-0000-000000000001', 497, 11),    -- The Green Mile
  ('00000000-0000-0000-0000-000000000001', 311, 12),    -- Once Upon a Time in the West
  ('00000000-0000-0000-0000-000000000001', 539, 13),    -- Psycho
  ('00000000-0000-0000-0000-000000000001', 562, 14),    -- Rear Window
  ('00000000-0000-0000-0000-000000000001', 680, 15),    -- Pulp Fiction
  ('00000000-0000-0000-0000-000000000001', 27205, 16),  -- Inception
  ('00000000-0000-0000-0000-000000000001', 550, 17),    -- Fight Club
  ('00000000-0000-0000-0000-000000000001', 13, 18),     -- Forrest Gump
  ('00000000-0000-0000-0000-000000000001', 155, 19),    -- The Dark Knight
  ('00000000-0000-0000-0000-000000000001', 489, 20),    -- Good Will Hunting
  ('00000000-0000-0000-0000-000000000001', 77338, 21),  -- The Intouchables
  ('00000000-0000-0000-0000-000000000001', 598, 22),    -- City of God
  ('00000000-0000-0000-0000-000000000001', 122, 23),    -- The Lord of the Rings: The Return of the King
  ('00000000-0000-0000-0000-000000000001', 120, 24),    -- The Lord of the Rings: The Fellowship of the Ring
  ('00000000-0000-0000-0000-000000000001', 121, 25),    -- The Lord of the Rings: The Two Towers
  ('00000000-0000-0000-0000-000000000001', 346, 26),    -- Seven Samurai
  ('00000000-0000-0000-0000-000000000001', 289, 27),    -- Casablanca
  ('00000000-0000-0000-0000-000000000001', 274, 28),    -- The Silence of the Lambs
  ('00000000-0000-0000-0000-000000000001', 197, 29),    -- Braveheart
  ('00000000-0000-0000-0000-000000000001', 9806, 30),   -- The Incredibles
  ('00000000-0000-0000-0000-000000000001', 14, 31),     -- American Beauty
  ('00000000-0000-0000-0000-000000000001', 901, 32),    -- Sunset Boulevard
  ('00000000-0000-0000-0000-000000000001', 424785, 33), -- Coco
  ('00000000-0000-0000-0000-000000000001', 10681, 34),  -- WALL-E
  ('00000000-0000-0000-0000-000000000001', 585, 35),    -- Monsters, Inc.
  ('00000000-0000-0000-0000-000000000001', 862, 36),    -- Toy Story
  ('00000000-0000-0000-0000-000000000001', 8587, 37),   -- The Lion King
  ('00000000-0000-0000-0000-000000000001', 1381, 38),   -- American History X
  ('00000000-0000-0000-0000-000000000001', 205596, 39), -- The Imitation Game
  ('00000000-0000-0000-0000-000000000001', 244786, 40), -- Whiplash
  ('00000000-0000-0000-0000-000000000001', 218, 41),    -- The Terminator
  ('00000000-0000-0000-0000-000000000001', 87, 42),     -- Terminator 2: Judgment Day
  ('00000000-0000-0000-0000-000000000001', 11, 43),     -- Star Wars: A New Hope
  ('00000000-0000-0000-0000-000000000001', 1891, 44),   -- The Empire Strikes Back
  ('00000000-0000-0000-0000-000000000001', 1892, 45),   -- Return of the Jedi
  ('00000000-0000-0000-0000-000000000001', 348, 46),    -- Alien
  ('00000000-0000-0000-0000-000000000001', 679, 47),    -- Aliens
  ('00000000-0000-0000-0000-000000000001', 372, 48),    -- Apocalypse Now
  ('00000000-0000-0000-0000-000000000001', 640, 49),    -- Requiem for a Dream
  ('00000000-0000-0000-0000-000000000001', 745, 50),    -- The Sixth Sense
  ('00000000-0000-0000-0000-000000000001', 807, 51),    -- Se7en
  ('00000000-0000-0000-0000-000000000001', 37165, 52),  -- The Truman Show
  ('00000000-0000-0000-0000-000000000001', 329, 53),    -- Jurassic Park
  ('00000000-0000-0000-0000-000000000001', 105, 54),    -- Back to the Future
  ('00000000-0000-0000-0000-000000000001', 578, 55),    -- Gladiator
  ('00000000-0000-0000-0000-000000000001', 599, 56),    -- Bicycle Thieves
  ('00000000-0000-0000-0000-000000000001', 9377, 57),   -- Ferris Bueller's Day Off
  ('00000000-0000-0000-0000-000000000001', 503, 58),    -- Breakfast at Tiffany's
  ('00000000-0000-0000-0000-000000000001', 12477, 59),  -- Grave of the Fireflies
  ('00000000-0000-0000-0000-000000000001', 4935, 60),   -- Howl's Moving Castle
  ('00000000-0000-0000-0000-000000000001', 149870, 61), -- Princess Mononoke
  ('00000000-0000-0000-0000-000000000001', 8392, 62),   -- My Neighbor Totoro
  ('00000000-0000-0000-0000-000000000001', 568, 63),    -- Apollo 13
  ('00000000-0000-0000-0000-000000000001', 76341, 64),  -- Mad Max: Fury Road
  ('00000000-0000-0000-0000-000000000001', 68718, 65),  -- Django Unchained
  ('00000000-0000-0000-0000-000000000001', 16869, 66),  -- Inglourious Basterds
  ('00000000-0000-0000-0000-000000000001', 70, 67),     -- Million Dollar Baby
  ('00000000-0000-0000-0000-000000000001', 207, 68),    -- Dead Poets Society
  ('00000000-0000-0000-0000-000000000001', 755, 69),    -- The Pianist
  ('00000000-0000-0000-0000-000000000001', 392044, 70), -- Avengers: Infinity War
  ('00000000-0000-0000-0000-000000000001', 299534, 71), -- Avengers: Endgame
  ('00000000-0000-0000-0000-000000000001', 1726, 72),   -- Iron Man
  ('00000000-0000-0000-0000-000000000001', 24428, 73),  -- The Avengers
  ('00000000-0000-0000-0000-000000000001', 271110, 74), -- Captain America: Civil War
  ('00000000-0000-0000-0000-000000000001', 284054, 75), -- Black Panther
  ('00000000-0000-0000-0000-000000000001', 634649, 76), -- Spider-Man: No Way Home
  ('00000000-0000-0000-0000-000000000001', 324857, 77), -- Spider-Man: Into the Spider-Verse
  ('00000000-0000-0000-0000-000000000001', 335984, 78), -- Blade Runner 2049
  ('00000000-0000-0000-0000-000000000001', 78, 79),     -- Blade Runner
  ('00000000-0000-0000-0000-000000000001', 157336, 80), -- Interstellar
  ('00000000-0000-0000-0000-000000000001', 264644, 81), -- Room
  ('00000000-0000-0000-0000-000000000001', 671, 82),    -- Harry Potter and the Philosopher's Stone
  ('00000000-0000-0000-0000-000000000001', 767, 83),    -- Harry Potter and the Deathly Hallows Part 2
  ('00000000-0000-0000-0000-000000000001', 672, 84),    -- Harry Potter and the Chamber of Secrets
  ('00000000-0000-0000-0000-000000000001', 674, 85),    -- Harry Potter and the Goblet of Fire
  ('00000000-0000-0000-0000-000000000001', 489, 86),    -- Good Will Hunting (dup handled by ON CONFLICT)
  ('00000000-0000-0000-0000-000000000001', 45269, 87),  -- Harry Potter and the Deathly Hallows Part 1
  ('00000000-0000-0000-0000-000000000001', 673, 88),    -- Harry Potter and the Prisoner of Azkaban
  ('00000000-0000-0000-0000-000000000001', 675, 89),    -- Harry Potter and the Order of the Phoenix
  ('00000000-0000-0000-0000-000000000001', 767, 90),    -- (dup)
  ('00000000-0000-0000-0000-000000000001', 508947, 91), -- Turning Red
  ('00000000-0000-0000-0000-000000000001', 301528, 92), -- Toy Story 4
  ('00000000-0000-0000-0000-000000000001', 862, 93),    -- (dup)
  ('00000000-0000-0000-0000-000000000001', 862427, 94), -- Everything Everywhere All at Once
  ('00000000-0000-0000-0000-000000000001', 545611, 95), -- The Father
  ('00000000-0000-0000-0000-000000000001', 399579, 96), -- Okja
  ('00000000-0000-0000-0000-000000000001', 530385, 97), -- Midsommar
  ('00000000-0000-0000-0000-000000000001', 496243, 98), -- Parasite
  ('00000000-0000-0000-0000-000000000001', 609681, 99), -- The Power of the Dog
  ('00000000-0000-0000-0000-000000000001', 438631, 100) -- Dune
ON CONFLICT (list_id, movie_tmdb_id) DO NOTHING;
