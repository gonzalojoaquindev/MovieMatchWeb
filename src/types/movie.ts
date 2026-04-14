export interface Movie {
  id: string;
  tmdb_id: number;
  title: string;
  poster_url: string;
  backdrop_url?: string;
  overview: string;
  genres: string[];
  release_year: number;
  vote_average?: number;
  streaming_platforms?: string[];
  created_at?: string;
}

export interface MovieVote {
  id: string;
  user_id: string;
  movie_id: string;
  vote: 'like' | 'skip';
  created_at: string;
}

export interface MovieMatch {
  id: string;
  couple_id: string;
  movie_id: string;
  status: 'matched' | 'watched' | 'saved';
  created_at: string;
}

export interface MovieMemory {
  id: string;
  couple_id: string;
  movie_id: string;
  photo_url?: string;
  location: string;
  watch_date: string;
  rating_user1?: number;
  rating_user2?: number;
  comments: string;
  created_at: string;
}

export interface MovieStatus {
  id: string;
  couple_id: string;
  movie_id: string;
  status: 'interested' | 'skipped' | 'matched' | 'watched';
  created_at: string;
  updated_at: string;
}

export interface MovieRating {
  id: string;
  couple_id: string;
  movie_id: string;
  user1_rating?: number;
  user2_rating?: number;
  created_at: string;
  updated_at: string;
}

export interface MovieWithRating extends Movie {
  status?: MovieStatus['status'];
  ratings?: MovieRating;
  comment?: string;
}
