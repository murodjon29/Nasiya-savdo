import {  
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { LikesService } from './likes.service';
import { CreateLikeDto } from './dto/create-like.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiBearerAuth('Authorization')
@ApiTags('Likes Api')
@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @ApiOperation({
    summary: 'Create Likes',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Created Likes',
    schema: {
      example: {
        status_code: 201,
        message: 'success',
        data: {
          store: 1,
          debtor: 12,
          id: 5,
          created_at: '2025-01-24T20:52:50.592Z',
          updated_at: '2025-01-24T20:52:50.592Z',
        },
      },
    },
  })
  @Post()
  create(@Body() createLikeDto: CreateLikeDto) {
    return this.likesService.create(createLikeDto);
  }

  @ApiOperation({
    summary: 'Find all Likes',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Find all Likes',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 5,
            store: 1,
            debtor: 12,
            created_at: '2025-01-24T20:52:50.592Z',
            updated_at: '2025-01-24T20:52:50.592Z',
          },
        ],
      },
    },
  })
  @Get()
  findAll() {
    return this.likesService.findAll({
      relations: ['store', 'debtor'],
    });
  }

  @ApiOperation({
    summary: 'Find One Like',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Find One Like',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 5,
          store: 1,
          debtor: 12,
          created_at: '2025-01-24T20:52:50.592Z',
          updated_at: '2025-01-24T20:52:50.592Z',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation failed',
    schema: {
      example: {
        status_code: 400,
        error: { message: 'Validation failed (number is expected)' },
      },
    },
  })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.likesService.findOneById(id, {
      relations: ['store', 'debtor'],
    });
  }

  @ApiOperation({
    summary: 'Delete Like',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Delete Like',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {},
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Validation failed',
    schema: {
      example: {
        status_code: 400,
        error: { message: 'Validation failed (number is expected)' },
      },
    },
  })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.likesService.delete(id);
  }
}
