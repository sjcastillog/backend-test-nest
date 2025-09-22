import { IsNotEmpty, IsString, IsUrl, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadImageFromUrlDto {
  @ApiProperty({ 
    example: 'https://images.unsplash.com/photo-1234567890',
    description: 'URL de la imagen a subir'
  })
  @IsUrl()
  @IsNotEmpty()
  imageUrl: string;

  @ApiProperty({ 
    example: 'mi-imagen.jpg',
    required: false,
    description: 'Nombre opcional para el archivo'
  })
  @IsString()
  @IsOptional()
  fileName?: string;
}