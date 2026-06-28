import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RecommendService } from './recommend.service';
import { PresetCode } from '@nextquest/shared-types';

@ApiTags('recommend')
@Controller('recommend')
export class RecommendController {
  constructor(private recommendService: RecommendService) {}

  @Get()
  async recommend(
    @Query('preset') preset: string = 'HIGHEST_SCORE',
  ) {
    const presetCode = Object.values(PresetCode).includes(preset as PresetCode)
      ? (preset as PresetCode)
      : PresetCode.HIGHEST_SCORE;

    const ranked = await this.recommendService.getRecommendations(presetCode);
    return ranked.map((r) => ({
      gameId: r.realGameId ?? r.gameId,
      title: r.title,
      score: r.score,
      factors: r.factors,
      durationMainHours: r.durationMainHours,
      stores: r.stores,
      steamDeck: r.steamDeck,
      coverUrl: r.coverUrl,
      releaseYear: r.releaseYear,
      summary: r.summary,
      summaryEs: r.summaryEs,
      genres: r.genres,
      platforms: r.platforms,
      aggregatedRating: r.aggregatedRating,
      explanation: this.recommendService.explain(r, presetCode),
    }));
  }
}
