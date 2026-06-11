import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateAnnouncementDto, AnnouncementFiltersDto, CreateDiscussionDto, DiscussionFiltersDto } from './dto';

@Injectable()
export class CommunicationService {
  constructor(private prisma: PrismaService) {}

  // ─── Messages ───

  async sendMessage(tenantId: string, data: {
    senderId: string;
    receiverId: string;
    content: string;
    attachmentUrl?: string;
  }) {
    return this.prisma.message.create({
      data: {
        tenant_id: tenantId,
        sender_id: data.senderId,
        recipient_id: data.receiverId,
        content: data.content,
        attachments: data.attachmentUrl ? [data.attachmentUrl] : [],
      },
      include: {
        sender: { include: { profile: true } },
      },
    });
  }

  async getConversation(tenantId: string, userId: string, otherUserId: string) {
    return this.prisma.message.findMany({
      where: {
        tenant_id: tenantId,
        OR: [
          { sender_id: userId, recipient_id: otherUserId },
          { sender_id: otherUserId, recipient_id: userId },
        ],
        deleted_at: null,
      },
      orderBy: { created_at: 'asc' },
      include: {
        sender: { include: { profile: true } },
      },
    });
  }

  async getConversations(tenantId: string, userId: string) {
    const messages = await this.prisma.message.findMany({
      where: {
        tenant_id: tenantId,
        OR: [
          { sender_id: userId },
          { recipient_id: userId },
        ],
        deleted_at: null,
      },
      orderBy: { created_at: 'desc' },
      include: {
        sender: { include: { profile: true } },
      },
    });

    // Group by conversation partner
    const conversations = new Map<string, any>();
    messages.forEach((msg) => {
      const partnerId = msg.sender_id === userId ? msg.recipient_id : msg.sender_id;
      if (!partnerId) return;
      if (!conversations.has(partnerId)) {
        conversations.set(partnerId, {
          partner: msg.sender_id === userId ? msg.recipient_id : msg.sender_id,
          lastMessage: msg,
          unreadCount: msg.recipient_id === userId && !msg.read_at ? 1 : 0,
        });
      } else if (msg.recipient_id === userId && !msg.read_at) {
        const conv = conversations.get(partnerId);
        if (conv) conv.unreadCount += 1;
      }
    });

    return Array.from(conversations.values());
  }

  async markAsRead(tenantId: string, messageIds: string[], userId: string) {
    return this.prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        tenant_id: tenantId,
        recipient_id: userId,
      },
      data: { is_read: true, read_at: new Date() },
    });
  }

  // ─── Announcements ───

  async createAnnouncement(tenantId: string, data: CreateAnnouncementDto, createdBy: string) {
    return this.prisma.announcement.create({
      data: {
        tenant_id: tenantId,
        title: data.title,
        content: data.content,
        audience_type: data.targetType as Prisma.AnnouncementCreateInput['audience_type'],
        audience_ids: data.targetId ? [data.targetId] : [],
        priority: (data.priority || 'normal') as Prisma.AnnouncementCreateInput['priority'],
        published_at: data.publishAt ? new Date(data.publishAt) : undefined,
        expires_at: data.expiresAt ? new Date(data.expiresAt) : undefined,
        created_by: createdBy,
      },
      include: {
        creator: { include: { profile: true } },
      },
    });
  }

  async getAnnouncements(tenantId: string, filters?: AnnouncementFiltersDto & { userId?: string }) {
    const where: Prisma.AnnouncementWhereInput = {
      tenant_id: tenantId,
      deleted_at: null,
      OR: [
        { published_at: null },
        { published_at: { lte: new Date() } },
      ],
    };

    if (filters?.targetType) {
      where.audience_type = filters.targetType as Prisma.AnnouncementWhereInput['audience_type'];
    }

    const announcements = await this.prisma.announcement.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { created_at: 'desc' },
      ],
      include: {
        creator: { include: { profile: true } },
        ...(filters?.userId && {
          announcementReads: {
            where: { user_id: filters.userId },
          },
        }),
      },
    });

    if (filters?.userId) {
      return announcements.map((a) => ({
        ...a,
        isRead: a.announcementReads?.length > 0,
      }));
    }

    return announcements;
  }

  async markAnnouncementRead(tenantId: string, announcementId: string, userId: string) {
    return this.prisma.announcementRead.upsert({
      where: {
        announcement_id_user_id: {
          announcement_id: announcementId,
          user_id: userId,
        },
      },
      create: {
        tenant_id: tenantId,
        announcement_id: announcementId,
        user_id: userId,
      },
      update: {},
    });
  }

  // ─── Discussions ───

  async createDiscussion(tenantId: string, data: CreateDiscussionDto, createdBy: string) {
    return this.prisma.discussion.create({
      data: {
        tenant_id: tenantId,
        course_id: data.courseId,
        class_id: data.classId,
        title: data.title,
        content: data.content,
        is_pinned: data.isPinned ?? false,
        created_by: createdBy,
      },
      include: {
        creator: { include: { profile: true } },
        _count: { select: { replies: true } },
      },
    });
  }

  async getDiscussions(tenantId: string, filters?: DiscussionFiltersDto) {
    return this.prisma.discussion.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        ...(filters?.courseId && { course_id: filters.courseId }),
        ...(filters?.classId && { class_id: filters.classId }),
      },
      orderBy: [
        { is_pinned: 'desc' },
        { created_at: 'desc' },
      ],
      include: {
        creator: { include: { profile: true } },
        _count: { select: { replies: true } },
      },
    });
  }

  async getDiscussion(id: string, tenantId: string) {
    const discussion = await this.prisma.discussion.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        creator: { include: { profile: true } },
        replies: {
          where: { deleted_at: null },
          orderBy: { created_at: 'asc' },
          include: {
            author: { include: { profile: true } },
          },
        },
        _count: { select: { replies: true } },
      },
    });

    if (!discussion) throw new NotFoundException('Discussion not found');
    return discussion;
  }

  async addReply(tenantId: string, discussionId: string, data: {
    content: string;
    parentReplyId?: string;
  }, authorId: string) {
    return this.prisma.discussionReply.create({
      data: {
        tenant_id: tenantId,
        discussion_id: discussionId,
        content: data.content,
        parent_reply_id: data.parentReplyId,
        author_id: authorId,
      },
      include: {
        author: { include: { profile: true } },
      },
    });
  }
}
