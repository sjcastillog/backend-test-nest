import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  ParseFilePipe,
  MaxFileSizeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FilesService } from './files.service';
import { RenameFileDto } from './dto/rename-file.dto';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
  constructor(private filesService: FilesService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir archivo a S3' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Archivo subido exitosamente' })
  async uploadFile(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 100 * 1024 * 1024 }), // 100MB
        ],
      }),
    )
    file: Express.Multer.File,
    @Request() req,
  ) {
    return this.filesService.uploadFile(file, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Listar archivos del usuario' })
  @ApiResponse({ status: 200, description: 'Lista de archivos' })
  async findAll(@Request() req) {
    return this.filesService.findAllByUser(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalles de un archivo' })
  @ApiResponse({ status: 200, description: 'Detalles del archivo' })
  @ApiResponse({ status: 404, description: 'Archivo no encontrado' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.filesService.findOne(id, req.user.id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Obtener URL de descarga del archivo' })
  @ApiResponse({ status: 200, description: 'URL de descarga generada' })
  async getDownloadUrl(@Param('id') id: string, @Request() req) {
    return this.filesService.getDownloadUrl(id, req.user.id);
  }

  @Get(':id/url')
  @ApiOperation({ summary: 'Obtener URL pública del archivo' })
  @ApiResponse({ status: 200, description: 'URL del archivo' })
  async getFileUrl(@Param('id') id: string, @Request() req) {
    const file = await this.filesService.findOne(id, req.user.id);
    return { url: file.s3Url };
  }

  @Patch(':id/rename')
  @ApiOperation({ summary: 'Renombrar archivo' })
  @ApiResponse({ status: 200, description: 'Archivo renombrado' })
  async renameFile(
    @Param('id') id: string,
    @Body() renameFileDto: RenameFileDto,
    @Request() req,
  ) {
    return this.filesService.renameFile(id, req.user.id, renameFileDto.newName);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar archivo' })
  @ApiResponse({ status: 200, description: 'Archivo eliminado' })
  async deleteFile(@Param('id') id: string, @Request() req) {
    await this.filesService.deleteFile(id, req.user.id);
    return { message: 'Archivo eliminado exitosamente' };
  }
}