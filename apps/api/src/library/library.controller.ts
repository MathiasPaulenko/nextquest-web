import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LibraryService } from './library.service';
import { CreateLibraryEntryDto } from './dto/create-library-entry.dto';
import { UpdateLibraryEntryDto } from './dto/update-library-entry.dto';

@ApiTags('library')
@Controller('library')
export class LibraryController {
  constructor(private libraryService: LibraryService) {}

  @Get()
  async findAll(@Query('status') status?: string) {
    return this.libraryService.findAll(status);
  }

  @Post()
  async create(@Body() dto: CreateLibraryEntryDto) {
    return this.libraryService.create(dto);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateLibraryEntryDto,
  ) {
    return this.libraryService.update(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.libraryService.remove(id);
  }

  @Get('game/:gameId')
  async findByGameId(@Param('gameId') gameId: string) {
    return this.libraryService.findByGameId(gameId);
  }
}
