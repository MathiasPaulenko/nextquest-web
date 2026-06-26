import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface TwitchTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

@Injectable()
export class IGDBService {
  private readonly logger = new Logger(IGDBService.name);
  private accessToken: string | null = null;
  private tokenExpiresAt: Date | null = null;

  constructor(private config: ConfigService) {}

  async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiresAt && new Date() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    const clientId = this.config.get<string>('IGDB_CLIENT_ID');
    const clientSecret = this.config.get<string>('IGDB_CLIENT_SECRET');

    if (!clientId || !clientSecret) {
      throw new Error('IGDB_CLIENT_ID and IGDB_CLIENT_SECRET must be set');
    }

    const url = `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`;

    const response = await fetch(url, { method: 'POST' });
    if (!response.ok) {
      const text = await response.text();
      this.logger.error(`Twitch OAuth failed: ${text}`);
      throw new Error(`Twitch OAuth failed: ${response.status}`);
    }

    const data = (await response.json()) as TwitchTokenResponse;
    this.accessToken = data.access_token;
    this.tokenExpiresAt = new Date(Date.now() + data.expires_in * 1000);

    this.logger.log('Twitch access token refreshed');
    return this.accessToken;
  }

  getClientId(): string {
    const id = this.config.get<string>('IGDB_CLIENT_ID');
    if (!id) throw new Error('IGDB_CLIENT_ID must be set');
    return id;
  }
}
