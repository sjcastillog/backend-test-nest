import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { File } from './file.entity';
import { S3Service } from '../s3/s3.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(File)
    private filesRepository: Repository<File>,
    private s3Service: S3Service,
  ) {}

  async uploadFile(file: Express.Multer.File, userId: string): Promise<File> {
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    const s3Key = `uploads/${userId}/${fileName}`;

    const s3Result = await this.s3Service.uploadFile(file.buffer, s3Key, file.mimetype);

    const fileEntity = this.filesRepository.create({
      originalName: file.originalname,
      fileName,
      s3Key,
      s3Url: s3Result.url,
      mimeType: file.mimetype,
      size: file.size,
      userId,
    });

    return this.filesRepository.save(fileEntity);
  }

  async findAllByUser(userId: string): Promise<File[]> {
    return this.filesRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<File> {
    const file = await this.filesRepository.findOne({ where: { id } });

    if (!file) {
      throw new NotFoundException('Archivo no encontrado');
    }

    if (file.userId !== userId) {
      throw new ForbiddenException('No tienes permiso para acceder a este archivo');
    }

    return file;
  }

  async getDownloadUrl(id: string, userId: string): Promise<{ url: string }> {
    const file = await this.findOne(id, userId);
    const url = await this.s3Service.getSignedUrl(file.s3Key);
    
    return { url };
  }

  async renameFile(id: string, userId: string, newName: string): Promise<File> {
    const file = await this.findOne(id, userId);
    
    file.originalName = newName;
    return this.filesRepository.save(file);
  }

  async deleteFile(id: string, userId: string): Promise<void> {
    const file = await this.findOne(id, userId);
    
    await this.s3Service.deleteFile(file.s3Key);
    await this.filesRepository.remove(file);
  }
}