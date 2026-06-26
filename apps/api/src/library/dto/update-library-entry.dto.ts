import { IsString, IsOptional, IsInt, IsNumber, Min, Max } from 'class-validator';

export class UpdateLibraryEntryDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  userRating?: number;

  @IsOptional()
  @IsNumber()
  hoursPlayed?: number;

  @IsOptional()
  @IsNumber()
  hoursTotal?: number;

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
  storeCodes?: string[];
}
