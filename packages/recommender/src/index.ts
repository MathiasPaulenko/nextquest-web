import { GenreCode, PlatformCode, PresetCode, FactorLabels } from '@nextquest/shared-types';

export interface RecommenderInput {
  user: UserContext;
  candidates: CandidateGame[];
  preset: PresetConfig;
  recentlyPlayedGenres: GenreCode[];
  excludedGameIds: string[];
  now: Date;
}

export interface UserContext {
  userId: string;
  weeklyHours: number;
  ownedPlatforms: PlatformCode[];
  avoidedGenres: GenreCode[];
  genreAffinity: Record<GenreCode, number>;
  avgCompletedDurationHours: number | null;
}

export interface CandidateGame {
  id: string;
  title: string;
  durationMainHours: number | null;
  genres: GenreCode[];
  platforms: PlatformCode[];
  addedAt: Date;
  priority: number;
  aggregatedRating: number | null;
  releaseYear: number | null;
}

export interface PresetConfig {
  code: PresetCode;
  weights: FactorWeights;
  targetDurationHours: number;
  sortBy?: 'score' | 'duration' | 'newest' | 'oldest' | 'completion' | 'rating' | 'ratio';
}

export interface FactorWeights {
  duration: number;
  genreAffinity: number;
  ageInBacklog: number;
  userPriority: number;
  variety: number;
  completionLikelihood: number;
}

export interface FactorBreakdown {
  duration: number;
  genreAffinity: number;
  ageInBacklog: number;
  userPriority: number;
  variety: number;
  completionLikelihood: number;
}

export interface RankedGame {
  gameId: string;
  title: string;
  score: number;
  factors: FactorBreakdown;
}

// ─── PRESETS ─────────────────────────────────────────────

export const PRESETS: Record<PresetCode, PresetConfig> = {
  [PresetCode.HIGHEST_SCORE]: {
    code: PresetCode.HIGHEST_SCORE,
    weights: {
      duration: 0,
      genreAffinity: 0,
      ageInBacklog: 0,
      userPriority: 0,
      variety: 0,
      completionLikelihood: 0,
    },
    targetDurationHours: 15,
    sortBy: 'rating',
  },
  [PresetCode.SHORTEST]: {
    code: PresetCode.SHORTEST,
    weights: { duration: 1, genreAffinity: 0, ageInBacklog: 0, userPriority: 0, variety: 0, completionLikelihood: 0 },
    targetDurationHours: 5,
    sortBy: 'duration',
  },
  [PresetCode.NEWEST]: {
    code: PresetCode.NEWEST,
    weights: {
      duration: 0,
      genreAffinity: 0,
      ageInBacklog: 0,
      userPriority: 0,
      variety: 0,
      completionLikelihood: 0,
    },
    targetDurationHours: 15,
    sortBy: 'newest',
  },
  [PresetCode.OLDEST]: {
    code: PresetCode.OLDEST,
    weights: {
      duration: 0,
      genreAffinity: 0,
      ageInBacklog: 0,
      userPriority: 0,
      variety: 0,
      completionLikelihood: 0,
    },
    targetDurationHours: 15,
    sortBy: 'oldest',
  },
  [PresetCode.COMPLETIONIST]: {
    code: PresetCode.COMPLETIONIST,
    weights: {
      duration: 0.10,
      genreAffinity: 0.15,
      ageInBacklog: 0.10,
      userPriority: 0.15,
      variety: 0.10,
      completionLikelihood: 0.40,
    },
    targetDurationHours: 25,
    sortBy: 'completion',
  },
  [PresetCode.BACKLOG_CLEANUP]: {
    code: PresetCode.BACKLOG_CLEANUP,
    weights: {
      duration: 0,
      genreAffinity: 0,
      ageInBacklog: 0,
      userPriority: 0,
      variety: 0,
      completionLikelihood: 0,
    },
    targetDurationHours: 12,
    sortBy: 'ratio',
  },
  [PresetCode.BALANCED]: {
    code: PresetCode.BALANCED,
    weights: {
      duration: 0.20,
      genreAffinity: 0.15,
      ageInBacklog: 0.15,
      userPriority: 0.15,
      variety: 0.15,
      completionLikelihood: 0.20,
    },
    targetDurationHours: 15,
    sortBy: 'score',
  },
};

// ─── FACTOR FUNCTIONS ──────────────────────────────────
// Each returns a value in [0, 1]

export function fDuration(durationHours: number | null, targetHours: number): number {
  if (!durationHours || durationHours <= 0) return 0.5;
  const ratio = durationHours / targetHours;
  // Peak at ratio=1, fall off symmetrically
  return Math.max(0, 1 - Math.abs(Math.log(ratio)) / 2);
}

export function fGenreAffinity(genres: GenreCode[], affinity: Record<GenreCode, number>): number {
  if (genres.length === 0) return 0.5;
  let sum = 0;
  for (const g of genres) {
    sum += affinity[g] ?? 0.5;
  }
  return sum / genres.length;
}

export function fAgeInBacklog(addedAt: Date, now: Date): number {
  const days = (now.getTime() - addedAt.getTime()) / (1000 * 60 * 60 * 24);
  // Older = higher score, saturates at 180 days
  return Math.min(1, days / 180);
}

export function fUserPriority(priority: number): number {
  // priority 1-5 -> normalize to 0-1
  return Math.max(0, Math.min(1, (priority - 1) / 4));
}

export function fVariety(genres: GenreCode[], recentlyPlayed: GenreCode[]): number {
  if (recentlyPlayed.length === 0) return 1;
  const overlap = genres.filter((g) => recentlyPlayed.includes(g)).length;
  const maxOverlap = Math.min(genres.length, recentlyPlayed.length);
  if (maxOverlap === 0) return 1;
  return 1 - overlap / maxOverlap;
}

export function fCompletionLikelihood(
  durationHours: number | null,
  aggregatedRating: number | null,
  avgCompletedDuration: number | null,
): number {
  if (!aggregatedRating) return 0.5;
  let score = aggregatedRating / 100; // IGDB rating is 0-100
  if (durationHours && avgCompletedDuration && avgCompletedDuration > 0) {
    // Favor games with duration similar to what user usually completes
    const ratio = durationHours / avgCompletedDuration;
    score *= Math.max(0, 1 - Math.abs(Math.log(ratio)));
  }
  return Math.max(0, Math.min(1, score));
}

// ─── RECOMMENDER ─────────────────────────────────────────

export function recommend(input: RecommenderInput): RankedGame[] {
  const { user, candidates, preset, recentlyPlayedGenres, excludedGameIds, now } = input;

  const filtered = candidates.filter(
    (c) => !excludedGameIds.includes(c.id) && !c.genres.some((g) => user.avoidedGenres.includes(g)),
  );

  const scored: RankedGame[] = filtered.map((game) => {
    const factors: FactorBreakdown = {
      duration: fDuration(game.durationMainHours, preset.targetDurationHours),
      genreAffinity: fGenreAffinity(game.genres, user.genreAffinity),
      ageInBacklog: fAgeInBacklog(game.addedAt, now),
      userPriority: fUserPriority(game.priority),
      variety: fVariety(game.genres, recentlyPlayedGenres),
      completionLikelihood: fCompletionLikelihood(
        game.durationMainHours,
        game.aggregatedRating,
        user.avgCompletedDurationHours,
      ),
    };

    const score =
      preset.sortBy === 'rating'
        ? (game.aggregatedRating ?? 0) / 100
        : factors.duration * preset.weights.duration +
          factors.genreAffinity * preset.weights.genreAffinity +
          factors.ageInBacklog * preset.weights.ageInBacklog +
          factors.userPriority * preset.weights.userPriority +
          factors.variety * preset.weights.variety +
          factors.completionLikelihood * preset.weights.completionLikelihood;

    return {
      gameId: game.id,
      title: game.title,
      score: Math.round(score * 1000) / 1000,
      factors,
    };
  });

  scored.sort((a, b) => {
    switch (preset.sortBy) {
      case 'duration': {
        const durA = filtered.find(c => c.id === a.gameId)?.durationMainHours ?? 999;
        const durB = filtered.find(c => c.id === b.gameId)?.durationMainHours ?? 999;
        return durA - durB;
      }
      case 'newest': {
        const yearA = filtered.find(c => c.id === a.gameId)?.releaseYear ?? 0;
        const yearB = filtered.find(c => c.id === b.gameId)?.releaseYear ?? 0;
        return yearB - yearA;
      }
      case 'oldest': {
        const oldA = filtered.find(c => c.id === a.gameId)?.releaseYear ?? 9999;
        const oldB = filtered.find(c => c.id === b.gameId)?.releaseYear ?? 9999;
        return oldA - oldB;
      }
      case 'completion': {
        return b.factors.completionLikelihood - a.factors.completionLikelihood;
      }
      case 'rating': {
        const ratA = filtered.find(c => c.id === a.gameId)?.aggregatedRating ?? 0;
        const ratB = filtered.find(c => c.id === b.gameId)?.aggregatedRating ?? 0;
        return ratB - ratA;
      }
      case 'ratio': {
        const getRatio = (gameId: string) => {
          const g = filtered.find(c => c.id === gameId);
          if (!g?.aggregatedRating || !g?.durationMainHours || g.durationMainHours <= 0) return 0;
          return (g.aggregatedRating / 10) / g.durationMainHours;
        };
        return getRatio(b.gameId) - getRatio(a.gameId);
      }
      default:
        return b.score - a.score;
    }
  });
  return scored;
}

export function explain(ranked: RankedGame, presetCode?: string): string {
  switch (presetCode) {
    case 'HIGHEST_SCORE':
      return 'Ordenado por rating IGDB descendente';
    case 'SHORTEST':
      return 'Ordenado por duracion mas corta';
    case 'NEWEST':
      return 'Ordenado por fecha de lanzamiento mas reciente';
    case 'OLDEST':
      return 'Ordenado por fecha de lanzamiento mas antigua';
    case 'BACKLOG_CLEANUP':
      return 'Ordenado por ratio puntuacion/duracion mas alto';
    default: {
      const topFactors = Object.entries(ranked.factors)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3);
      const parts = topFactors.map(([key, val]) => `${FactorLabels[key] ?? key} (${(val * 100).toFixed(0)}%)`);
      return `Puntuado alto por: ${parts.join(', ')}`;
    }
  }
}

