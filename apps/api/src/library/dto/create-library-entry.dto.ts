import { IsString, IsOptional, IsInt, IsNumber, IsBoolean, Min, Max } from 'class-validator';

export class CreateLibraryEntryDto {
  @IsString()
  gameId: string;

  @IsString()
  status: string;

  @IsOptional()
  @IsNumber()
  hoursPlayed?: number;

  @IsOptional()
  @IsNumber()
  hoursTotal?: number;

  @IsOptional()
  @IsString()
  durationSource?: string;

  @IsOptional()
  @IsString()
  playingDevice?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  priority?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  steamDeck?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  aggregatedRating?: number | null;

  @IsOptional()
  @IsBoolean()
  isFree?: boolean;

  @IsOptional()
  storeCodes?: string[];
}
