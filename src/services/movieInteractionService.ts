import { supabase } from '../lib/supabase';

export interface UserMovieVote {
  id: string;
  user_id: string;
  movie_tmdb_id: number;
  vote_type: 'like' | 'skip';
  created_at: string;
  updated_at: string;
}

export interface UserMovieWatch {
  id: string;
  user_id: string;
  movie_tmdb_id: number;
  rating?: number;
  comment?: string;
  watched_at: string;
  created_at: string;
  updated_at: string;
}

export interface PartnerMovieStatus {
  hasLiked: boolean;
  hasSkipped: boolean;
  hasWatched: boolean;
  rating?: number;
}

export interface UserMovieInteraction {
  id: string;
  user_id: string;
  movie_tmdb_id: number;
  interaction_type: 'like' | 'skip' | 'watch';
  created_at: string;
}

export const movieInteractionService = {
  saveVote: async (movieTmdbId: number, voteType: 'like' | 'skip'): Promise<void> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('user_movie_votes')
      .upsert({
        user_id: user.id,
        movie_tmdb_id: movieTmdbId,
        vote_type: voteType,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,movie_tmdb_id'
      });

    if (error) throw error;
  },

  getUserVote: async (movieTmdbId: number): Promise<UserMovieVote | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('user_movie_votes')
      .select('*')
      .eq('user_id', user.id)
      .eq('movie_tmdb_id', movieTmdbId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  getLikedMovies: async (): Promise<UserMovieVote[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('user_movie_votes')
      .select('*')
      .eq('user_id', user.id)
      .eq('vote_type', 'like')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  saveWatch: async (movieTmdbId: number, rating?: number, comment?: string): Promise<void> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('user_movie_watches')
      .upsert({
        user_id: user.id,
        movie_tmdb_id: movieTmdbId,
        rating,
        comment,
        watched_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,movie_tmdb_id'
      });

    if (error) throw error;
  },

  updateRating: async (movieTmdbId: number, rating: number): Promise<void> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('user_movie_watches')
      .update({
        rating,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
      .eq('movie_tmdb_id', movieTmdbId);

    if (error) throw error;
  },

  getUserWatch: async (movieTmdbId: number): Promise<UserMovieWatch | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('user_movie_watches')
      .select('*')
      .eq('user_id', user.id)
      .eq('movie_tmdb_id', movieTmdbId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  getWatchedMovies: async (): Promise<UserMovieWatch[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('user_movie_watches')
      .select('*')
      .eq('user_id', user.id)
      .order('watched_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  getPartnerMovieStatus: async (movieTmdbId: number): Promise<PartnerMovieStatus | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: coupleData } = await supabase
      .from('couples')
      .select('user1_id, user2_id')
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .maybeSingle();

    if (!coupleData) return null;

    const partnerId = coupleData.user1_id === user.id ? coupleData.user2_id : coupleData.user1_id;

    const [voteResult, watchResult] = await Promise.all([
      supabase
        .from('user_movie_votes')
        .select('*')
        .eq('user_id', partnerId)
        .eq('movie_tmdb_id', movieTmdbId)
        .maybeSingle(),
      supabase
        .from('user_movie_watches')
        .select('*')
        .eq('user_id', partnerId)
        .eq('movie_tmdb_id', movieTmdbId)
        .maybeSingle(),
    ]);

    return {
      hasLiked: voteResult.data?.vote_type === 'like',
      hasSkipped: voteResult.data?.vote_type === 'skip',
      hasWatched: !!watchResult.data,
      rating: watchResult.data?.rating,
    };
  },

  getPartnerId: async (): Promise<string | null> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: coupleData } = await supabase
      .from('couples')
      .select('user1_id, user2_id')
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .maybeSingle();

    if (!coupleData) return null;

    return coupleData.user1_id === user.id ? coupleData.user2_id : coupleData.user1_id;
  },

  getUserInteractions: async (): Promise<UserMovieInteraction[]> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const [votes, watches] = await Promise.all([
      supabase
        .from('user_movie_votes')
        .select('id, user_id, movie_tmdb_id, vote_type, created_at')
        .eq('user_id', user.id),
      supabase
        .from('user_movie_watches')
        .select('id, user_id, movie_tmdb_id, created_at')
        .eq('user_id', user.id),
    ]);

    const interactions: UserMovieInteraction[] = [];

    if (votes.data) {
      votes.data.forEach((vote) => {
        interactions.push({
          id: vote.id,
          user_id: vote.user_id,
          movie_tmdb_id: vote.movie_tmdb_id,
          interaction_type: vote.vote_type as 'like' | 'skip',
          created_at: vote.created_at,
        });
      });
    }

    if (watches.data) {
      watches.data.forEach((watch) => {
        interactions.push({
          id: watch.id,
          user_id: watch.user_id,
          movie_tmdb_id: watch.movie_tmdb_id,
          interaction_type: 'watch',
          created_at: watch.created_at,
        });
      });
    }

    return interactions;
  },
};
