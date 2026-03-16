import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiOkResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiTags } from '@nestjs/swagger';
import { SampleMassagesService } from './sample_massages.service';
import { CreateSampleMessagesDto } from './dto/create-sample_massage.dto';
import { UpdateSampleMassageDto } from './dto/update-sample_massage.dto';
import { UserID } from 'src/common/decorator/user-id.decorator';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';

@ApiTags('Sample Messages')
@ApiBearerAuth('Authorization')
@UseGuards(JwtGuard)
@Controller('sample/messages')
export class SampleMessagesController {
  constructor(private readonly sampleMessagesService: SampleMassagesService) {}

  /**
   * Create a new sample message
   */
  @Post()
  @ApiOperation({ summary: 'Create a new sample message' })
  @ApiCreatedResponse({
    description: 'Sample message created successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'Sample message created successfully',
        data: {
          id: 1,
          sample_massage: 'This is a sample message',
          store: { id: 2 },
          created_at: '2025-12-15T12:00:00.000Z',
          updated_at: '2025-12-15T12:00:00.000Z',
        },
      },
    },
  })
  create(@Body() dto: CreateSampleMessagesDto, @UserID() storeId: string) {
    return this.sampleMessagesService.create({
      ...dto,
      store: Number(storeId),
    });
  }

  /**
   * Retrieve all sample messages for the authenticated store
   */
  @Get()
  @ApiOperation({ summary: 'Get all sample messages' })
  @ApiOkResponse({
    description: 'List of sample messages',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 1,
            sample_massage: 'This is a sample message',
            store: { id: 2 },
            created_at: '2025-12-15T12:00:00.000Z',
            updated_at: '2025-12-15T12:00:00.000Z',
          },
          {
            id: 2,
            sample_massage: 'Another sample message',
            store: { id: 2 },
            created_at: '2025-12-16T09:00:00.000Z',
            updated_at: '2025-12-16T09:00:00.000Z',
          },
        ],
      },
    },
  })
  findAll(@UserID() storeId: string) {
    return this.sampleMessagesService.findAll({
      where: { store: { id: Number(storeId) } },
    });
  }

  /**
   * Get one sample message by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get sample message by ID' })
  @ApiOkResponse({
    description: 'Sample message retrieved successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 1,
          sample_massage: 'This is a sample message',
          store: { id: 2 },
          created_at: '2025-12-15T12:00:00.000Z',
          updated_at: '2025-12-15T12:00:00.000Z',
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Sample message not found' })
  findOne(@Param('id', ParseIntPipe) id: number, @UserID() storeId: string) {
    return this.sampleMessagesService.findOneById(id, {
      where: { store: { id: Number(storeId) } },
    });
  }

  /**
   * Update sample message by ID
   */
  @Put(':id')
  @ApiOperation({ summary: 'Update sample message by ID' })
  @ApiOkResponse({
    description: 'Sample message updated successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'Sample message updated successfully',
        data: {
          id: 1,
          sample_massage: 'Updated sample message',
          store: { id: 2 },
          created_at: '2025-12-15T12:00:00.000Z',
          updated_at: '2025-12-15T13:00:00.000Z',
        },
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Sample message not found' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSampleMassageDto) {
    return this.sampleMessagesService.update(id, dto);
  }

  /**
   * Delete sample message by ID
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Delete sample message by ID' })
  @ApiOkResponse({
    description: 'Sample message deleted successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'Sample message deleted successfully',
      },
    },
  })
  @ApiNotFoundResponse({ description: 'Sample message not found' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.sampleMessagesService.delete(id);
  }
}
