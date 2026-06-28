import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  recommend,
  PRESETS,
  type CandidateGame,
  type UserContext,
  type RecommenderInput,
  type RankedGame,
  explain,
} from '@nextquest/recommender';
import { GenreCode, PlatformCode, PresetCode } from '@nextquest/shared-types';

@Injectable()
export class RecommendService {
  constructor(private prisma: PrismaService) {}

  async getRecommendations(presetCode: PresetCode): Promise<(RankedGame & { realGameId: string | null; durationMainHours: number | null; stores: string[]; steamDeck: string | null; coverUrl: string | null; releaseYear: number | null; summary: string | null; summaryEs: string | null; genres: string[]; platforms: string[]; aggregatedRating: number | null })[]> {
    const preset = PRESETS[presetCode];

    const library = await this.prisma.libraryEntry.findMany({
      where: { status: 'BACKLOG' },
      include: {
        stores: true,
        game: {
          include: { genres: { include: { genre: true } }, platforms: { include: { platform: true } } },
        },
      },
    });

    const completed = await this.prisma.libraryEntry.findMany({
      where: { status: 'COMPLETED' },
      include: { game: { include: { genres: { include: { genre: true } } } } },
    });

    const recentlyPlayed = await this.prisma.libraryEntry.findMany({
      where: { status: 'IN_PROGRESS' },
      include: { game: { include: { genres: { include: { genre: true } } } } },
      orderBy: { startedAt: 'desc' },
      take: 3,
    });

    const recentlyPlayedGenres: GenreCode[] = [];
    for (const entry of recentlyPlayed) {
      for (const gg of entry.game.genres) {
        if (!recentlyPlayedGenres.includes(gg.genre.code as GenreCode)) {
          recentlyPlayedGenres.push(gg.genre.code as GenreCode);
        }
      }
    }

    // Build genre affinity from completed games
    const genreCounts: Record<string, { count: number; totalRating: number }> = {};
    for (const entry of completed) {
      for (const gg of entry.game.genres) {
        const code = gg.genre.code;
        if (!genreCounts[code]) genreCounts[code] = { count: 0, totalRating: 0 };
        genreCounts[code].count++;
        if (entry.game.aggregatedRating) genreCounts[code].totalRating += entry.game.aggregatedRating / 10;
      }
    }

    const genreAffinity: Record<string, number> = {};
    for (const [code, data] of Object.entries(genreCounts)) {
      genreAffinity[code] = data.count > 0 ? Math.min(1, data.totalRating / (data.count * 5) + 0.5) : 0.5;
    }

    const avgCompletedDuration =
      completed.length > 0
        ? completed.reduce((sum, e) => sum + (e.hoursTotal || e.game.durationMainHours || 0), 0) /
          completed.length
        : null;

    const avoidedGenres: GenreCode[] = [];

    const entryMeta = new Map<string, { realGameId: string; durationMainHours: number | null; stores: string[]; steamDeck: string | null; coverUrl: string | null; releaseYear: number | null; summary: string | null; summaryEs: string | null; genres: string[]; platforms: string[]; aggregatedRating: number | null }>();

    const effectiveDuration = (entry: typeof library[0]) => entry.hoursTotal ?? entry.game.durationMainHours ?? null;

    const candidates: CandidateGame[] = library.map((entry) => {
      const duration = effectiveDuration(entry);
      entryMeta.set(entry.id, {
        realGameId: entry.gameId,
        durationMainHours: duration,
        stores: entry.stores.map((s) => s.storeCode),
        steamDeck: entry.steamDeck,
        coverUrl: entry.game.coverUrl,
        releaseYear: entry.game.releaseYear,
        summary: entry.game.summary,
        summaryEs: entry.game.summaryEs,
        genres: entry.game.genres.map((gg) => gg.genre.name),
        platforms: entry.game.platforms.map((gp) => gp.platform.name),
        aggregatedRating: entry.game.aggregatedRating,
      });
      return {
        id: entry.id,
        title: entry.game.title,
        durationMainHours: duration,
        genres: entry.game.genres.map((gg) => gg.genre.code as GenreCode),
        platforms: entry.game.platforms.map((gp) => gp.platform.code as PlatformCode),
        addedAt: entry.addedAt,
        priority: entry.priority,
        aggregatedRating: entry.game.aggregatedRating,
        releaseYear: entry.game.releaseYear,
      };
    });

    const user: UserContext = {
      userId: 'local',
      weeklyHours: 6,
      ownedPlatforms: [],
      avoidedGenres,
      genreAffinity: genreAffinity as Record<GenreCode, number>,
      avgCompletedDurationHours: avgCompletedDuration,
    };

    const input: RecommenderInput = {
      user,
      candidates,
      preset: preset!,
      recentlyPlayedGenres,
      excludedGameIds: [],
      now: new Date(),
    };

    const ranked = recommend(input);
    return ranked.slice(0, 10).map((r) => {
      const meta = entryMeta.get(r.gameId);
      return {
        ...r,
        realGameId: meta?.realGameId ?? null,
        durationMainHours: meta?.durationMainHours ?? null,
        stores: meta?.stores ?? [],
        steamDeck: meta?.steamDeck ?? null,
        coverUrl: meta?.coverUrl ?? null,
        releaseYear: meta?.releaseYear ?? null,
        summary: meta?.summary ?? null,
        summaryEs: meta?.summaryEs ?? null,
        genres: meta?.genres ?? [],
        platforms: meta?.platforms ?? [],
        aggregatedRating: meta?.aggregatedRating ?? null,
      };
    });
  }

  explain(ranked: RankedGame, presetCode?: string): string {
    return explain(ranked, presetCode);
  }
}
