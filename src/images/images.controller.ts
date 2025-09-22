import { Controller, Get, Post, Body, Query, UseGuards, Request, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ImagesService } from './images.service';
import { UploadImageFromUrlDto } from './dto/upload-image-from-url.dto';

@ApiTags('images')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('images')
export class ImagesController {
  constructor(private imagesService: ImagesService) {}

  @Get('search')
  @ApiOperation({ summary: 'Buscar imágenes en Unsplash' })
  @ApiQuery({ name: 'query', required: true, example: 'nature' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'perPage', required: false, example: 10 })
  @ApiResponse({ status: 200, description: 'Resultados de búsqueda' })
  async searchImages(
    @Query('query') query: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('perPage', new DefaultValuePipe(10), ParseIntPipe) perPage: number,
  ) {
    return this.imagesService.searchImages(query, page, perPage);
  }

  @Post('upload-from-url')
  @ApiOperation({ summary: 'Subir imagen desde URL externa a S3' })
  @ApiResponse({ status: 201, description: 'Imagen subida exitosamente' })
  async uploadFromUrl(@Body() uploadDto: UploadImageFromUrlDto, @Request() req) {
    return this.imagesService.uploadImageFromUrl(
      uploadDto.imageUrl,
      req.user.id,
      uploadDto.fileName,
    );
  }
}