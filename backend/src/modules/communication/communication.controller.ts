import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CommunicationService } from './communication.service';
import { CreateAnnouncementDto, AnnouncementFiltersDto, CreateDiscussionDto, DiscussionFiltersDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Communication')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('communication')
export class CommunicationController {
  constructor(private readonly communicationService: CommunicationService) {}

  // ─── Messages ───

  @Post('messages')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('message:create:own')
  sendMessage(
    @TenantId() tenantId: string,
    @Body() dto: { receiverId: string; content: string; attachmentUrl?: string },
    @CurrentUser('sub') senderId: string,
  ) {
    return this.communicationService.sendMessage(tenantId, { ...dto, senderId });
  }

  @Get('messages/conversations')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('message:read:own')
  getConversations(
    @TenantId() tenantId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.getConversations(tenantId, userId);
  }

  @Get('messages/conversation/:userId')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('message:read:own')
  getConversation(
    @Param('userId') otherUserId: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.getConversation(tenantId, userId, otherUserId);
  }

  @Patch('messages/read')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('message:update:own')
  markAsRead(
    @TenantId() tenantId: string,
    @Body() dto: { messageIds: string[] },
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.markAsRead(tenantId, dto.messageIds, userId);
  }

  // ─── Announcements ───

  @Post('announcements')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('announcement:create:institution')
  createAnnouncement(
    @TenantId() tenantId: string,
    @Body() dto: CreateAnnouncementDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.createAnnouncement(tenantId, dto, userId);
  }

  @Get('announcements')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('announcement:read:institution')
  getAnnouncements(
    @TenantId() tenantId: string,
    @Query() query: AnnouncementFiltersDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.getAnnouncements(tenantId, { ...query, userId });
  }

  @Patch('announcements/:id/read')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('announcement:update:own')
  markAnnouncementRead(
    @Param('id') id: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.markAnnouncementRead(tenantId, id, userId);
  }

  // ─── Discussions ───

  @Post('discussions')
  @Roles('student', 'teacher', 'institution_admin')
  @RequirePermissions('discussion:create:own')
  createDiscussion(
    @TenantId() tenantId: string,
    @Body() dto: CreateDiscussionDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.createDiscussion(tenantId, dto, userId);
  }

  @Get('discussions')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('discussion:read:institution')
  getDiscussions(
    @TenantId() tenantId: string,
    @Query() query: DiscussionFiltersDto,
  ) {
    return this.communicationService.getDiscussions(tenantId, query);
  }

  @Get('discussions/:id')
  @Roles('student', 'teacher', 'parent', 'institution_admin')
  @RequirePermissions('discussion:read:institution')
  getDiscussion(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.communicationService.getDiscussion(id, tenantId);
  }

  @Post('discussions/:id/replies')
  @Roles('student', 'teacher', 'institution_admin')
  @RequirePermissions('discussion_reply:create:own')
  addReply(
    @Param('id') discussionId: string,
    @TenantId() tenantId: string,
    @Body() dto: { content: string; parentReplyId?: string },
    @CurrentUser('sub') userId: string,
  ) {
    return this.communicationService.addReply(tenantId, discussionId, dto, userId);
  }
}
