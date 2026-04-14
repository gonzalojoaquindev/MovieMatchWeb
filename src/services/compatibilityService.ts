import { supabase } from '../lib/supabase';
import { tmdbService } from './tmdbService';

export interface GenreCompatibility {
  genre: string;
  percentage: number;
  userCount: number;
  partnerCount: number;
  matchCount: number;
}

export interface CompatibilityData {
  overallCompatibility: number;
  genreCompatibility: GenreCompatibility[];
  totalSharedLikes: number;
  totalSharedWatches: number;
  averageRatingDifference: number;
}


export const compatibilityService = {
  calculateCompatibility: async (): Promise<CompatibilityData> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return {
        overallCompatibility: 0,
        genreCompatibility: [],
        totalSharedLikes: 0,
        totalSharedWatches: 0,
        averageRatingDifference: 0,
      };
    }

    const { data: coupleData } = await supabase
      .from('couples')
      .select('user1_id, user2_id')
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .maybeSingle();

    if (!coupleData) {
      return {
        overallCompatibility: 0,
        genreCompatibility: [],
        totalSharedLikes: 0,
        totalSharedWatches: 0,
        averageRatingDifference: 0,
      };
    }

    const partnerId = coupleData.user1_id === user.id ? coupleData.user2_id : coupleData.user1_id;

    const [userLikes, partnerLikes, userWatches, partnerWatches] = await Promise.all([
      supabase
        .from('user_movie_votes')
        .select('movie_tmdb_id')
        .eq('user_id', user.id)
        .eq('vote_type', 'like'),
      supabase
        .from('user_movie_votes')
        .select('movie_tmdb_id')
        .eq('user_id', partnerId)
        .eq('vote_type', 'like'),
      supabase
        .from('user_movie_watches')
        .select('movie_tmdb_id, rating')
        .eq('user_id', user.id),
      supabase
        .from('user_movie_watches')
        .select('movie_tmdb_id, rating')
        .eq('user_id', partnerId),
    ]);

    const userLikeIds = new Set(userLikes.data?.map(l => l.movie_tmdb_id) || []);
    const partnerLikeIds = new Set(partnerLikes.data?.map(l => l.movie_tmdb_id) || []);
    const userWatchIds = new Set(userWatches.data?.map(w => w.movie_tmdb_id) || []);
    const partnerWatchIds = new Set(partnerWatches.data?.map(w => w.movie_tmdb_id) || []);

    const sharedLikes = [...userLikeIds].filter(id => partnerLikeIds.has(id));
    const sharedWatches = [...userWatchIds].filter(id => partnerWatchIds.has(id));

    let totalRatingDiff = 0;
    let ratingCount = 0;

    sharedWatches.forEach(movieId => {
      const userWatch = userWatches.data?.find(w => w.movie_tmdb_id === movieId);
      const partnerWatch = partnerWatches.data?.find(w => w.movie_tmdb_id === movieId);

      if (userWatch?.rating && partnerWatch?.rating) {
        totalRatingDiff += Math.abs(userWatch.rating - partnerWatch.rating);
        ratingCount++;
      }
    });

    const averageRatingDifference = ratingCount > 0 ? totalRatingDiff / ratingCount : 0;

    const allMovieIds = new Set([
      ...userLikeIds,
      ...partnerLikeIds,
      ...userWatchIds,
      ...partnerWatchIds,
    ]);

    const movieGenres: { [movieId: number]: Array<{ id: number; name: string }> } = {};

    for (const movieId of allMovieIds) {
      try {
        const movie = await tmdbService.getMovieDetails(movieId);
        if (movie.genres) {
          movieGenres[movieId] = movie.genres;
        }
      } catch (error) {
        console.error(`Failed to fetch genres for movie ${movieId}:`, error);
      }
    }

    const userGenres = new Map<string, number>();
    const partnerGenres = new Map<string, number>();
    const sharedGenres = new Map<string, number>();

    [...userLikeIds, ...userWatchIds].forEach(movieId => {
      const genres = movieGenres[movieId] || [];
      genres.forEach(genre => {
        userGenres.set(genre.name, (userGenres.get(genre.name) || 0) + 1);
      });
    });

    [...partnerLikeIds, ...partnerWatchIds].forEach(movieId => {
      const genres = movieGenres[movieId] || [];
      genres.forEach(genre => {
        partnerGenres.set(genre.name, (partnerGenres.get(genre.name) || 0) + 1);
      });
    });

    [...sharedLikes, ...sharedWatches].forEach(movieId => {
      const genres = movieGenres[movieId] || [];
      genres.forEach(genre => {
        sharedGenres.set(genre.name, (sharedGenres.get(genre.name) || 0) + 1);
      });
    });

    const allGenres = new Set([...userGenres.keys(), ...partnerGenres.keys()]);
    const genreCompatibility: GenreCompatibility[] = [];

    allGenres.forEach(genre => {
      const userCount = userGenres.get(genre) || 0;
      const partnerCount = partnerGenres.get(genre) || 0;
      const matchCount = sharedGenres.get(genre) || 0;

      if (userCount > 0 || partnerCount > 0) {
        const totalInteractions = userCount + partnerCount;
        const percentage = Math.round((matchCount * 2 / totalInteractions) * 100);

        genreCompatibility.push({
          genre,
          percentage,
          userCount,
          partnerCount,
          matchCount,
        });
      }
    });

    genreCompatibility.sort((a, b) => b.percentage - a.percentage);

    const topGenres = genreCompatibility.slice(0, 5);

    const totalUserMovies = userLikeIds.size + userWatchIds.size;
    const totalPartnerMovies = partnerLikeIds.size + partnerWatchIds.size;
    const totalSharedMovies = sharedLikes.length + sharedWatches.length;

    let overallCompatibility = 0;

    if (totalUserMovies > 0 && totalPartnerMovies > 0) {
      const totalMovies = Math.max(totalUserMovies, totalPartnerMovies);
      const matchPercentage = (totalSharedMovies / totalMovies) * 100;

      const ratingCompatibility = ratingCount > 0
        ? Math.max(0, 100 - (averageRatingDifference * 20))
        : 50;

      overallCompatibility = Math.round((matchPercentage * 0.7) + (ratingCompatibility * 0.3));
    }

    return {
      overallCompatibility: Math.min(100, overallCompatibility),
      genreCompatibility: topGenres,
      totalSharedLikes: sharedLikes.length,
      totalSharedWatches: sharedWatches.length,
      averageRatingDifference,
    };
  },
};
