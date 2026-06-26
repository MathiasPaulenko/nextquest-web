import { Module } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { CatalogController } from './catalog.controller';
import { IGDBModule } from '../igdb/igdb.module';
import { PrismaModule } from '../prisma/prisma.module';
import { TranslationService } from '../common/translation.service';

@Module({
  imports: [IGDBModule, PrismaModule],
  controllers: [CatalogController],
  providers: [CatalogService, TranslationService],
})
export class CatalogModule {}
