import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLibraryEntryDto } from './dto/create-library-entry.dto';
import { UpdateLibraryEntryDto } from './dto/update-library-entry.dto';

const GAME_INCLUDE = {
  game: {
    include: { genres: { include: { genre: true } }, platforms: { include: { platform: true } } },
  },
  stores: true,
} as const;

@Injectable()
export class LibraryService {
  constructor(private prisma: PrismaService) {}

  async findAll(status?: string) {
    const where: any = {};
    if (status) where.status = status;

    return this.prisma.libraryEntry.findMany({
      where,
      include: GAME_INCLUDE,
      orderBy: { addedAt: 'desc' },
    });
  }

  async create(dto: CreateLibraryEntryDto) {
    const existing = await this.prisma.libraryEntry.findUnique({
      where: { gameId: dto.gameId },
    });
    if (existing) {
      throw new ConflictException({ code: 'ALREADY_IN_LIBRARY' });
    }

    return this.prisma.libraryEntry.create({
      data: {
        gameId: dto.gameId,
        status: dto.status,
        userRating: dto.userRating,
        hoursPlayed: dto.hoursPlayed,
        hoursTotal: dto.hoursTotal,
        playingDevice: dto.playingDevice,
        priority: dto.priority ?? 3,
        notes: dto.notes,
        stores: {
          create: dto.storeCodes?.map((code) => ({ storeCode: code })) ?? [],
        },
      },
      include: GAME_INCLUDE,
    });
  }

  async update(entryId: string, dto: UpdateLibraryEntryDto) {
    const entry = await this.prisma.libraryEntry.findUnique({
      where: { id: entryId },
    });
    if (!entry) {
      throw new NotFoundException({ code: 'ENTRY_NOT_FOUND' });
    }

    const data: any = { ...dto };
    if (dto.storeCodes) {
      data.stores = {
        deleteMany: {},
        create: dto.storeCodes.map((code) => ({ storeCode: code })),
      };
    }

    return this.prisma.libraryEntry.update({
      where: { id: entryId },
      data,
      include: GAME_INCLUDE,
    });
  }

  async remove(entryId: string) {
    const entry = await this.prisma.libraryEntry.findUnique({
      where: { id: entryId },
    });
    if (!entry) {
      throw new NotFoundException({ code: 'ENTRY_NOT_FOUND' });
    }

    await this.prisma.libraryEntry.delete({ where: { id: entryId } });
    return { ok: true };
  }

  async findByGameId(gameId: string) {
    const entry = await this.prisma.libraryEntry.findUnique({
      where: { gameId },
      include: GAME_INCLUDE,
    });
    if (!entry) {
      throw new NotFoundException({ code: 'ENTRY_NOT_FOUND' });
    }
    return entry;
  }
}
