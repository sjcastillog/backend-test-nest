import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { FilesService } from './files.service';
import { File } from './file.entity';
import { S3Service } from '../s3/s3.service';

describe('FilesService', () => {
  let service: FilesService;

  const mockFileRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockS3Service = {
    uploadFile: jest.fn(),
    deleteFile: jest.fn(),
    getSignedUrl: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
        { provide: getRepositoryToken(File), useValue: mockFileRepository },
        { provide: S3Service, useValue: mockS3Service },
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Upload exitoso
  it('should upload file successfully', async () => {
    const mockFile = {
      originalname: 'test.pdf',
      buffer: Buffer.from('test'),
      mimetype: 'application/pdf',
      size: 1024,
    } as Express.Multer.File;

    const savedFile = { id: 'file-123', originalName: 'test.pdf' };

    mockS3Service.uploadFile.mockResolvedValue({ key: 'test-key', url: 'test-url' });
    mockFileRepository.create.mockReturnValue(savedFile);
    mockFileRepository.save.mockResolvedValue(savedFile);

    const result = await service.uploadFile(mockFile, 'user-123');

    expect(mockS3Service.uploadFile).toHaveBeenCalled();
    expect(mockFileRepository.save).toHaveBeenCalled();
    expect(result).toEqual(savedFile);
  });

  // Test 2: Archivo no encontrado
  it('should throw error if file not found', async () => {
    mockFileRepository.findOne.mockResolvedValue(null);

    await expect(service.findOne('file-123', 'user-123')).rejects.toThrow(NotFoundException);
  });

  // Test 3: Listar archivos
  it('should return user files', async () => {
    const files = [{ id: 'file-1' }, { id: 'file-2' }];
    mockFileRepository.find.mockResolvedValue(files);

    const result = await service.findAllByUser('user-123');

    expect(result).toEqual(files);
  });
});