import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Service } from '../s3/s3.service';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ImagesService {
  private unsplashApiUrl = 'https://api.unsplash.com';
  private accessKey: string;

  constructor(
    private configService: ConfigService,
    private s3Service: S3Service,
  ) {
    this.accessKey = this.configService.get('unsplash.accessKey');
  }

  async searchImages(query: string, page: number = 1, perPage: number = 10) {
    try {
      const response = await axios.get(`${this.unsplashApiUrl}/search/photos`, {
        params: {
          query,
          page,
          per_page: perPage,
        },
        headers: {
          Authorization: `Client-ID ${this.accessKey}`,
        },
      });

      return {
        total: response.data.total,
        total_pages: response.data.total_pages,
        results: response.data.results.map((photo: any) => ({
          id: photo.id,
          description: photo.description || photo.alt_description,
          urls: {
            raw: photo.urls.raw,
            full: photo.urls.full,
            regular: photo.urls.regular,
            small: photo.urls.small,
            thumb: photo.urls.thumb,
          },
          user: {
            name: photo.user.name,
            username: photo.user.username,
          },
          width: photo.width,
          height: photo.height,
        })),
      };
    } catch (error) {
      throw new BadRequestException('Error al buscar imágenes en Unsplash');
    }
  }

  async uploadImageFromUrl(imageUrl: string, userId: string, fileName?: string): Promise<any> {
    try {
      new URL(imageUrl);

      const extension = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
      const finalFileName = fileName || `${uuidv4()}.${extension}`;
      const s3Key = `uploads/${userId}/images/${finalFileName}`;

      const result = await this.s3Service.uploadFromUrl(imageUrl, s3Key);

      return {
        fileName: finalFileName,
        s3Key: result.key,
        url: result.url,
        originalUrl: imageUrl,
      };
    } catch (error) {
      throw new BadRequestException('Error al descargar o subir la imagen');
    }
  }
}