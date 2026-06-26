import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CatalogModule } from './catalog/catalog.module';
import { LibraryModule } from './library/library.module';
import { RecommendModule } from './recommend/recommend.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, CatalogModule, LibraryModule, RecommendModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
