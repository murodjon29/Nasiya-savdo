import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { UserID } from 'src/common/decorator/user-id.decorator';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';

@ApiTags('Messages')
@ApiBearerAuth('Authorization')
@UseGuards(JwtGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new message' })
  @ApiResponse({
    status: 200,
    description: 'Message created successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 1,
          message: 'Hello, this is a test message',
          store: { id: 1, name: 'Store 1' },
          debtor: { id: 1, name: 'John Doe', phone_numbers: ['998901234567'] },
          status: 'PENDING',
          created_at: '2025-12-15T10:00:00.000Z',
          updated_at: '2025-12-15T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() createMessagesDto: CreateMessageDto, @UserID() storeId: string) {
    return this.messagesService.create({
      ...createMessagesDto,
      store_id: Number(storeId),
    });
  }

  @Get('chats')
  @ApiOperation({ summary: 'Get latest messages per debtor for the store' })
  @ApiResponse({
    status: 200,
    description: 'List of latest messages per debtor',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 1,
            message: 'Hello!',
            debtor: { id: 1, name: 'John Doe', phone_numbers: ['998901234567'] },
            store: { id: 1, name: 'Store 1' },
            status: 'PENDING',
            created_at: '2025-12-15T10:00:00.000Z',
            updated_at: '2025-12-15T10:00:00.000Z',
          },
        ],
      },
    },
  })
  getChats(@UserID() storeId: string) {
    return this.messagesService.chats(Number(storeId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Retrieve a message by ID' })
  @ApiParam({ name: 'id', description: 'Message ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Message retrieved successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 1,
          message: 'Hello, this is a test message',
          store: { id: 1, name: 'Store 1' },
          debtor: { id: 1, name: 'John Doe', phone_numbers: ['998901234567'] },
          status: 'PENDING',
          created_at: '2025-12-15T10:00:00.000Z',
          updated_at: '2025-12-15T10:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Message not found' })
  getOne(@Param('id', ParseIntPipe) id: number, @UserID() storeId: string) {
    return this.messagesService.findOneById(id, {
      where: { store: { id: Number(storeId) } },
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a message by ID' })
  @ApiParam({ name: 'id', description: 'Message ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Message updated successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 1,
          message: 'Updated message content',
          store: { id: 1, name: 'Store 1' },
          debtor: { id: 1, name: 'John Doe', phone_numbers: ['998901234567'] },
          status: 'SENT',
          created_at: '2025-12-15T10:00:00.000Z',
          updated_at: '2025-12-15T12:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMessagesDto: UpdateMessageDto) {
    return this.messagesService.update(id, updateMessagesDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a message by ID' })
  @ApiParam({ name: 'id', description: 'Message ID', example: 1 })
  @ApiResponse({ status: 200, description: 'Message deleted successfully' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.messagesService.delete(id);
  }

  @Get('debtors/:id')
  @ApiOperation({ summary: 'Retrieve all messages for a debtor' })
  @ApiParam({ name: 'id', description: 'Debtor ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'Debtor messages retrieved successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 1,
            message: 'Hello!',
            store: { id: 1, name: 'Store 1' },
            debtor: { id: 1, name: 'John Doe', phone_numbers: ['998901234567'] },
            status: 'PENDING',
            created_at: '2025-12-15T10:00:00.000Z',
            updated_at: '2025-12-15T10:00:00.000Z',
          },
        ],
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Debtor messages not found' })
  debtorsMessages(@Param('id', ParseIntPipe) id: number) {
    return this.messagesService.debtorMessages(id);
  }
}
