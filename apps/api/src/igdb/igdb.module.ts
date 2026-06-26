import { Module } from '@nestjs/common';
import { IGDBService } from './igdb.service';
import { IGDBAdapter } from './igdb.adapter';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [IGDBService, IGDBAdapter],
  exports: [IGDBAdapter],
})
export class IGDBModule {}
