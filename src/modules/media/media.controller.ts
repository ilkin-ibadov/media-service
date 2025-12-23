import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Query,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { MediaItem } from './media-item.entity';
import { JwtAuthGuard } from '../../middlewares/auth.guard';

@ApiTags('Media')
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) { }

  @Post('upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a new file (image or video)' })
  @ApiConsumes('multipart/form-data')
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
  @ApiResponse({
    status: 201,
    description: 'File uploaded successfully.',
    type: MediaItem,
  })
  @ApiBadRequestResponse({ description: 'No file uploaded or invalid file.' })
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Req() req,
  ) {
    return this.mediaService.uploadFile(file, req.user.sub);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated user’s uploaded files (paginated)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiOkResponse({
    description: 'List of user media files.',
    type: [MediaItem],
  })
  getAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Req() req,
  ) {
    return this.mediaService.listFiles(
      Number(page) || 1,
      Number(limit) || 10,
      req.user.sub,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a file by ID (public)' })
  @ApiOkResponse({ description: 'The media file.', type: MediaItem })
  @ApiNotFoundResponse({ description: 'File not found.' })
  getById(@Param('id') id: string) {
    return this.mediaService.getFileDetails(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a file (owner only)' })
  @ApiOkResponse({ description: 'File deleted successfully.' })
  @ApiNotFoundResponse({ description: 'File not found.' })
  delete(@Param('id') id: string, @Req() req) {
    return this.mediaService.deleteFile(id, req.user.sub);
  }
}
