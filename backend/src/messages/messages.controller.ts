import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageQueryDto } from './dto/message-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Internal Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'TEACHER', 'STUDENT', 'PARENT')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send an internal peer message' })
  send(@Body() dto: SendMessageDto, @CurrentUser() user: any) {
    return this.messagesService.send(dto, user.id);
  }

  @Get('inbox')
  @ApiOperation({ summary: 'Get current user\'s received inbox messages' })
  findInbox(@Query() query: MessageQueryDto, @CurrentUser() user: any) {
    return this.messagesService.findInbox(user.id, query);
  }

  @Get('sent')
  @ApiOperation({ summary: 'Get current user\'s sent messages log' })
  findSent(@Query() query: MessageQueryDto, @CurrentUser() user: any) {
    return this.messagesService.findSent(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific message (marks as read if receiver)' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.messagesService.findOne(id, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete an internal message by ID' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.messagesService.remove(id, user.id);
  }
}
