import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RenameFileDto {
  @ApiProperty({ example: 'nuevo-nombre.pdf' })
  @IsString()
  @IsNotEmpty()
  newName: string;
}