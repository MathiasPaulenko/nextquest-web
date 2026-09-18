import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLibraryEntryDto } from './dto/create-library-entry.dto';
import { UpdateLibraryEntryDto } from './dto/update-library-entry.dto';

const VALID_STORE_CODES = new Set([
  'STEAM',
  'EPIC',
  'GOG',
  'GAMEPASS',
  'PSN',
  'XBOX',
  'SWITCH_ESHOP',
  'UBISOFT_CONNECT',
  'HUMBLE',
  'ITCH_IO',
  'AMAZON_GAMES',
]);

function validateStoreCodes(codes?: string[]): string[] {
  if (!codes) return [];
  const invalid = codes.filter(c => !VALID_STORE_CODES.has(c));
  if (invalid.length) {
    throw new BadRequestException({ code: 'INVALID_STORE_CODES', stores: invalid });
  }
  return codes;
}

// Games owned on Steam are treated as paid; anything else is treated as free
function deriveIsFree(storeCodes?: string[]): boolean {
  return !(storeCodes || []).includes('STEAM');
}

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

    const storeCodes = validateStoreCodes(dto.storeCodes);
    const durationSource = dto.hoursTotal !== undefined && dto.durationSource === undefined
      ? 'MANUAL'
      : dto.durationSource;

    if (dto.aggregatedRating !== undefined) {
      await this.prisma.game.update({
        where: { id: dto.gameId },
        data: { aggregatedRating: dto.aggregatedRating },
      });
    }

    return this.prisma.libraryEntry.create({
      data: {
        gameId: dto.gameId,
        status: dto.status,
        hoursPlayed: dto.hoursPlayed,
        hoursTotal: dto.hoursTotal,
        durationSource,
        playingDevice: dto.playingDevice,
        steamDeck: dto.steamDeck,
        isFree: dto.isFree ?? deriveIsFree(dto.storeCodes),
        priority: dto.priority ?? 3,
        notes: dto.notes,
        stores: {
          create: storeCodes.map((code) => ({ storeCode: code })),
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
    if (dto.hoursTotal !== undefined && dto.durationSource === undefined) {
      data.durationSource = 'MANUAL';
    }
    if (dto.storeCodes) {
      validateStoreCodes(dto.storeCodes);
      data.stores = {
        deleteMany: {},
        create: dto.storeCodes.map((code) => ({ storeCode: code })),
      };
      if (dto.isFree === undefined) {
        data.isFree = deriveIsFree(dto.storeCodes);
      }
    }
    if (dto.releaseYear !== undefined) {
      data.game = { update: { releaseYear: dto.releaseYear } };
    }
    if (dto.title !== undefined) {
      data.game = { update: { ...(data.game?.update || {}), title: dto.title } };
    }
    if (dto.aggregatedRating !== undefined) {
      data.game = { update: { ...(data.game?.update || {}), aggregatedRating: dto.aggregatedRating } };
    }
    delete data.releaseYear;
    delete data.title;
    delete data.aggregatedRating;
    delete data.storeCodes;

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
