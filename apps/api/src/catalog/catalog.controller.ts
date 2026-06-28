import { Controller, Get, Post, Query, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CatalogService } from './catalog.service';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private catalogService: CatalogService) {}

  @Get('search')
  async search(@Query('q') query: string) {
    if (!query || query.trim().length < 2) {
      return [];
    }
    return this.catalogService.search(query.trim());
  }

  @Post('import/:igdbId')
  async importGame(@Param('igdbId') igdbId: string) {
    return this.catalogService.importGame(Number(igdbId));
  }

  @Get('games/:id')
  async getById(@Param('id') id: string) {
    const game = await this.catalogService.getById(id);
    if (!game) {
      return { code: 'GAME_NOT_FOUND', httpStatus: 404 };
    }
    return game;
  }

  @Get('games/:id/detail')
  async getDetail(@Param('id') id: string) {
    const detail = await this.catalogService.getDetail(id);
    if (!detail) {
      return { code: 'GAME_NOT_FOUND', httpStatus: 404 };
    }
    return detail;
  }

  @Get('preview/:igdbId')
  async preview(@Param('igdbId') igdbId: string) {
    const detail = await this.catalogService.previewByIgdbId(Number(igdbId));
    if (!detail) {
      return { code: 'GAME_NOT_FOUND', httpStatus: 404 };
    }
    return detail;
  }
}
