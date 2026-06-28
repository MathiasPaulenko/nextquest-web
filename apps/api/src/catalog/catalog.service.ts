import { Injectable } from '@nestjs/common';
import { IGDBAdapter, IGDBGame } from '../igdb/igdb.adapter';
import { PrismaService } from '../prisma/prisma.service';
import { TranslationService } from '../common/translation.service';
import { IGDBGenreMap, IGDBPlatformMap } from '@nextquest/shared-types';

const GAME_INCLUDE = {
  genres: { include: { genre: true } },
  platforms: { include: { platform: true } },
} as const;

export interface CatalogGame {
  id: string;
  externalId: string;
  title: string;
  slug: string;
  releaseYear: number | null;
  coverUrl: string | null;
  summary: string | null;
  summaryEs: string | null;
  durationMainHours: number | null;
  aggregatedRating: number | null;
  genres: { code: string; name: string }[];
  platforms: { code: string; name: string }[];
  dbId?: string | null;
}

@Injectable()
export class CatalogService {
  constructor(
    private igdb: IGDBAdapter,
    private prisma: PrismaService,
    private translation: TranslationService,
  ) {}

  async search(query: string): Promise<CatalogGame[]> {
    const igdbGames = await this.igdb.searchGames(query);
    const results = igdbGames.map((g) => this.mapIGDBToCatalog(g));
    const externalIds = results.map((r) => r.externalId);
    const existing = await this.prisma.game.findMany({
      where: { externalId: { in: externalIds }, externalSource: 'IGDB' },
      select: { id: true, externalId: true },
    });
    const idMap = new Map(existing.map((g) => [g.externalId, g.id]));
    for (const r of results) {
      r.dbId = idMap.get(r.externalId) ?? null;
    }
    return results;
  }

  async importGame(igdbId: number): Promise<CatalogGame> {
    const existing = await this.prisma.game.findFirst({
      where: { externalId: String(igdbId), externalSource: 'IGDB' },
      include: GAME_INCLUDE,
    });

    if (existing) {
      return this.mapDbToCatalog(existing);
    }

    const igdbGame = await this.igdb.getGameById(igdbId);
    if (!igdbGame) {
      throw new Error('GAME_NOT_FOUND');
    }

    return this.saveGame(igdbGame);
  }

  async getById(id: string): Promise<CatalogGame | null> {
    const game = await this.prisma.game.findUnique({
      where: { id },
      include: GAME_INCLUDE,
    });

    if (!game) return null;
    return this.mapDbToCatalog(game);
  }

  async getDetail(id: string): Promise<any | null> {
    const game = await this.prisma.game.findUnique({
      where: { id },
      include: GAME_INCLUDE,
    });

    if (!game) return null;

    const base = this.mapDbToCatalog(game);

    let igdbId: number | null = null;

    // If IGDB source, use stored externalId directly
    if (game.externalSource === 'IGDB' && game.externalId) {
      igdbId = Number(game.externalId);
    } else {
      // Otherwise search IGDB by game title
      try {
        const results = await this.igdb.searchGames(game.title, 1);
        if (results.length > 0) {
          igdbId = results[0]!.id;
        }
      } catch {
        // Ignore search errors
      }
    }

    if (igdbId) {
      try {
        const igdbData = await this.igdb.getGameById(igdbId);
        if (igdbData) {
          return {
            ...base,
            igdb: igdbData,
          };
        }
      } catch {
        // Fall back to DB data only
      }
    }

    return base;
  }

  async previewByIgdbId(igdbId: number): Promise<any | null> {
    const igdbData = await this.igdb.getGameById(igdbId);
    if (!igdbData) return null;

    const existing = await this.prisma.game.findFirst({
      where: { externalId: String(igdbId), externalSource: 'IGDB' },
      include: GAME_INCLUDE,
    });

    if (existing) {
      const base = this.mapDbToCatalog(existing);
      return { ...base, igdb: igdbData };
    }

    const preview: CatalogGame = {
      id: String(igdbData.id),
      externalId: String(igdbData.id),
      dbId: null,
      title: igdbData.name,
      slug: igdbData.slug,
      releaseYear: igdbData.first_release_date ? new Date(igdbData.first_release_date * 1000).getFullYear() : null,
      coverUrl: igdbData.cover ? `https:${igdbData.cover.url.replace('t_thumb', 't_cover_big')}` : null,
      summary: igdbData.summary || null,
      summaryEs: null,
      durationMainHours: null,
      aggregatedRating: igdbData.aggregated_rating || null,
      genres: (igdbData.genres || []).map((g) => ({ code: this.mapGenreName(g.name), name: g.name })),
      platforms: (igdbData.platforms || []).map((p) => ({ code: this.mapPlatformName(p.name), name: p.name })),
    };

    return { ...preview, igdb: igdbData };
  }

  private async saveGame(igdbGame: IGDBGame): Promise<CatalogGame> {
    const genreMap = this.buildGenreMap(igdbGame.genres || []);
    const platformMap = this.buildPlatformMap(igdbGame.platforms || []);

    const game = await this.prisma.game.create({
      data: {
        externalSource: 'IGDB',
        externalId: String(igdbGame.id),
        slug: igdbGame.slug,
        title: igdbGame.name,
        releaseYear: igdbGame.first_release_date ? new Date(igdbGame.first_release_date * 1000).getFullYear() : null,
        coverUrl: igdbGame.cover ? `https:${igdbGame.cover.url.replace('t_thumb', 't_cover_big')}` : null,
        summary: igdbGame.summary || null,
        summaryEs: igdbGame.summary ? await this.translation.translateToSpanish(igdbGame.summary) : null,
        durationMainHours: igdbGame.time_to_beat?.normally ? igdbGame.time_to_beat.normally / 3600 : null,
        aggregatedRating: igdbGame.total_rating ?? igdbGame.aggregated_rating ?? igdbGame.rating ?? null,
        genres: {
          create: genreMap.map((g) => ({
            genre: {
              connectOrCreate: {
                where: { code: g.code },
                create: { code: g.code, name: g.name },
              },
            },
          })),
        },
        platforms: {
          create: platformMap.map((p) => ({
            platform: {
              connectOrCreate: {
                where: { code: p.code },
                create: { code: p.code, name: p.name },
              },
            },
          })),
        },
      },
      include: GAME_INCLUDE,
    });

    return this.mapDbToCatalog(game);
  }

  private mapIGDBToCatalog(igdbGame: IGDBGame): CatalogGame {
    return {
      id: String(igdbGame.id),
      externalId: String(igdbGame.id),
      title: igdbGame.name,
      slug: igdbGame.slug,
      releaseYear: igdbGame.first_release_date ? new Date(igdbGame.first_release_date * 1000).getFullYear() : null,
      coverUrl: igdbGame.cover ? `https:${igdbGame.cover.url.replace('t_thumb', 't_cover_big')}` : null,
      summary: igdbGame.summary || null,
      summaryEs: null,
      durationMainHours: igdbGame.time_to_beat?.normally ? igdbGame.time_to_beat.normally / 3600 : null,
      aggregatedRating: igdbGame.aggregated_rating || null,
      genres: (igdbGame.genres || []).map((g) => ({ code: this.mapGenreName(g.name), name: g.name })),
      platforms: (igdbGame.platforms || []).map((p) => ({ code: this.mapPlatformName(p.name), name: p.name })),
    };
  }

  private mapDbToCatalog(game: any): CatalogGame {
    return {
      id: game.id,
      externalId: game.externalId,
      title: game.title,
      slug: game.slug,
      releaseYear: game.releaseYear,
      coverUrl: game.coverUrl,
      summary: game.summary,
      summaryEs: game.summaryEs,
      durationMainHours: game.durationMainHours,
      aggregatedRating: game.aggregatedRating,
      genres: game.genres.map((gg: any) => ({ code: gg.genre.code, name: gg.genre.name })),
      platforms: game.platforms.map((gp: any) => ({ code: gp.platform.code, name: gp.platform.name })),
    };
  }

  private buildGenreMap(genres: { id: number; name: string }[]): { code: string; name: string }[] {
    const map = new Map<string, string>();
    for (const g of genres) {
      const code = this.mapGenreName(g.name);
      if (!map.has(code)) {
        map.set(code, g.name);
      }
    }
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }

  private buildPlatformMap(platforms: { id: number; name: string }[]): { code: string; name: string }[] {
    const map = new Map<string, string>();
    for (const p of platforms) {
      const code = this.mapPlatformName(p.name);
      if (!map.has(code)) {
        map.set(code, p.name);
      }
    }
    return Array.from(map.entries()).map(([code, name]) => ({ code, name }));
  }

  private mapGenreName(name: string): string {
    return IGDBGenreMap[name] || 'OTHER';
  }

  private mapPlatformName(name: string): string {
    return IGDBPlatformMap[name] || 'OTHER';
  }
}
