import { Injectable, Logger } from '@nestjs/common';
import { IGDBService } from './igdb.service';
import type { IgdbCache } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface IGDBGame {
  id: number;
  name: string;
  slug: string;
  first_release_date?: number;
  cover?: { url: string };
  summary?: string;
  storyline?: string;
  time_to_beat?: {
    normally?: number;
    hastily?: number;
    completely?: number;
  };
  total_rating?: number;
  aggregated_rating?: number;
  rating?: number;
  rating_count?: number;
  total_rating_count?: number;
  aggregated_rating_count?: number;
  genres?: { id: number; name: string }[];
  platforms?: { id: number; name: string }[];
  game_modes?: { id: number; name: string }[];
  themes?: { id: number; name: string }[];
  player_perspectives?: { id: number; name: string }[];
  keywords?: { id: number; name: string }[];
  involved_companies?: {
    company: { id: number; name: string };
    developer?: boolean;
    publisher?: boolean;
  }[];
  game_engines?: { id: number; name: string }[];
  screenshots?: { id: number; url: string }[];
  artworks?: { id: number; url: string }[];
  videos?: { id: number; name: string; video_id: string }[];
  websites?: { id: number; url: string; category: number }[];
  age_ratings?: { id: number; category: number; rating: number }[];
  release_dates?: {
    id: number;
    date?: number;
    platform?: { id: number; name: string };
    region?: number;
    human?: string;
  }[];
  dlcs?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
  expansions?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
  similar_games?: { id: number; name: string; cover?: { url: string }; first_release_date?: number }[];
  franchise?: { id: number; name: string };
  franchises?: { id: number; name: string }[];
  parent_game?: { id: number; name: string };
  version_parent?: { id: number; name: string };
  version_title?: string;
  status?: number;
  game_status?: { id: number; name: string };
  hypes?: number;
  follows?: number;
}

@Injectable()
export class IGDBAdapter {
  private readonly logger = new Logger(IGDBAdapter.name);
  private readonly baseUrl = 'https://api.igdb.com/v4';

  constructor(
    private igdbService: IGDBService,
    private prisma: PrismaService,
  ) {}

  async searchGames(query: string, limit = 10): Promise<IGDBGame[]> {
    const cacheKey = `search:${query}:${limit}`;
    const cached = await this.getCache(cacheKey);
    if (cached) return JSON.parse(cached.response) as IGDBGame[];

    const token = await this.igdbService.getAccessToken();
    const clientId = this.igdbService.getClientId();

    const body = `search "${query.replace(/"/g, '\\"')}"; fields name,slug,first_release_date,cover.url,summary,total_rating,aggregated_rating,rating,genres.id,genres.name,platforms.id,platforms.name; limit ${limit};`;

    const response = await fetch(`${this.baseUrl}/games`, {
      method: 'POST',
      headers: {
        'Client-ID': clientId,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'text/plain',
      },
      body,
    });

    if (!response.ok) {
      const text = await response.text();
      this.logger.error(`IGDB search failed: ${text}`);
      throw new Error(`IGDB search failed: ${response.status}`);
    }

    const data = (await response.json()) as IGDBGame[];
    await this.setCache(cacheKey, data, 7);
    return data;
  }

  async getGameById(igdbId: number): Promise<IGDBGame | null> {
    const cacheKey = `game-detail:${igdbId}`;
    const cached = await this.getCache(cacheKey);
    if (cached) return JSON.parse(cached.response) as IGDBGame;

    const token = await this.igdbService.getAccessToken();
    const clientId = this.igdbService.getClientId();

    const body = `fields name,slug,first_release_date,cover.url,summary,storyline,total_rating,aggregated_rating,rating,genres.id,genres.name,platforms.id,platforms.name,game_modes.id,game_modes.name,themes.id,themes.name,player_perspectives.id,player_perspectives.name,keywords.id,keywords.name,involved_companies.company.id,involved_companies.company.name,involved_companies.developer,involved_companies.publisher,game_engines.id,game_engines.name,screenshots.id,screenshots.url,videos.id,videos.name,videos.video_id,websites.id,websites.url,websites.category,age_ratings.id,age_ratings.category,age_ratings.rating,release_dates.id,release_dates.date,release_dates.platform.id,release_dates.platform.name,release_dates.region,dlcs.id,dlcs.name,dlcs.cover.url,dlcs.first_release_date,expansions.id,expansions.name,expansions.cover.url,expansions.first_release_date,similar_games.id,similar_games.name,similar_games.cover.url,similar_games.first_release_date,franchise.id,franchise.name,parent_game.id,parent_game.name,hypes,follows; where id = ${igdbId};`;

    const response = await fetch(`${this.baseUrl}/games`, {
      method: 'POST',
      headers: {
        'Client-ID': clientId,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'text/plain',
      },
      body,
    });

    if (!response.ok) {
      const text = await response.text();
      this.logger.error(`IGDB get game failed: ${text}`);
      throw new Error(`IGDB get game failed: ${response.status}`);
    }

    const data = (await response.json()) as IGDBGame[];
    if (!data || data.length === 0) return null;

    const game = data[0]!;
    await this.setCache(cacheKey, game, 30);
    return game;
  }

  private async getCache(key: string): Promise<IgdbCache | null> {
    const entry = await this.prisma.igdbCache.findUnique({ where: { key } });
    if (!entry) return null;
    if (new Date() > entry.expiresAt) {
      await this.prisma.igdbCache.delete({ where: { key } });
      return null;
    }
    return entry;
  }

  private async setCache(key: string, data: unknown, ttlDays: number): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + ttlDays);

    await this.prisma.igdbCache.upsert({
      where: { key },
      update: { response: JSON.stringify(data), expiresAt },
      create: { key, response: JSON.stringify(data), expiresAt },
    });
  }
}
