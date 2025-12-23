import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MediaItem } from './media-item.entity';
import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { s3 } from '../../config/s3.client';
import { v4 as uuidv4 } from 'uuid';

const BUCKET = process.env.AWS_BUCKET_NAME!;

@Injectable()
export class MediaService {
  constructor(
    @InjectRepository(MediaItem)
    private readonly mediaRepo: Repository<MediaItem>,
  ) { }

  async uploadFile(file: Express.Multer.File, userId: string) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const id = uuidv4();
    const key = `${id}_${file.originalname}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const url = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    const media = this.mediaRepo.create({
      key,
      name: file.originalname,
      url,
      type: file.mimetype,
      size: file.size,
      userId: userId,
    });

    return this.mediaRepo.save(media);
  }


  async listFiles(page = 1, limit = 10, userId?: string) {
    const skip = (page - 1) * limit;

    const [items, total] = await this.mediaRepo.findAndCount({
      where: userId ? { userId: userId } : {},
      order: { createdAt: 'DESC' },
      take: limit,
      skip,
    });

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }


  async getFileDetails(id: string) {
    const file = await this.mediaRepo.findOne({ where: { id } });
    if (!file) throw new NotFoundException('File not found');
    return file;
  }

  async deleteFile(id: string, userId: string) {
    const file = await this.mediaRepo.findOne({ where: { id } });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    if (file.userId !== userId) {
      throw new ForbiddenException('You do not own this file');
    }

    await s3.send(
      new DeleteObjectCommand({
        Bucket: BUCKET,
        Key: file.key,
      }),
    );

    await this.mediaRepo.remove(file);

    return { message: 'File deleted successfully' };
  }

}
