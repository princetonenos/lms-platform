import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { CreateUserDto, UpdateUserDto, InviteUserDto } from './dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string, options: { role?: string; search?: string; page: number; limit: number }) {
    const { role, search, page, limit } = options;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {
      deleted_at: null,
      userRoles: {
        some: { tenant_id: tenantId },
      },
    };

    if (role) {
      where.userRoles = {
        some: {
          tenant_id: tenantId,
          role: {
            name: role,
          },
        },
      };
    }

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { profile: { first_name: { contains: search, mode: 'insensitive' } } },
        { profile: { last_name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: {
          profile: true,
          userRoles: {
            where: { tenant_id: tenantId },
            include: { role: true },
          },
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users.map((u) => this.sanitizeUser(u)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, tenantId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        userRoles: {
          some: { tenant_id: tenantId },
        },
        deleted_at: null,
      },
      include: {
        profile: true,
        userRoles: {
          where: { tenant_id: tenantId },
          include: { role: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  async create(data: CreateUserDto, tenantId: string) {
    const hashedPassword = await bcrypt.hash(data.password || 'changeme123', 12);

    const user = await this.prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password_hash: hashedPassword,
        status: (data.status as Prisma.UserCreateInput['status']) || 'active',
        profile: {
          create: {
            first_name: data.first_name,
            last_name: data.last_name,
            phone: data.phone,
            gender: data.gender as Prisma.UserProfileCreateWithoutUserInput['gender'],
            date_of_birth: data.date_of_birth ? new Date(data.date_of_birth) : undefined,
          },
        },
        userRoles: {
          create: {
            tenant_id: tenantId,
            role_id: data.role_id,
            is_primary: true,
          },
        },
      },
      include: { profile: true, userRoles: { include: { role: true } } },
    });

    // Create role-specific record
    if (data.role === 'teacher') {
      await this.prisma.teacher.create({
        data: {
          tenant_id: tenantId,
          user_id: user.id,
          employee_id: data.employee_id,
          specialization: data.specialization,
          employment_status: 'active',
        },
      });
    } else if (data.role === 'student') {
      await this.prisma.student.create({
        data: {
          tenant_id: tenantId,
          user_id: user.id,
          admission_number: data.admission_number || `ADM-${Date.now()}`,
          class_id: data.class_id,
          enrollment_status: 'active',
        },
      });
    } else if (data.role === 'parent') {
      await this.prisma.parent.create({
        data: {
          tenant_id: tenantId,
          user_id: user.id,
          relationship: data.relationship,
        },
      });
    }

    return this.sanitizeUser(user);
  }

  async update(id: string, data: UpdateUserDto, tenantId: string) {
    const userRole = await this.prisma.userRole.findFirst({
      where: { user_id: id, tenant_id: tenantId },
    });
    if (!userRole) throw new NotFoundException('User not found in this institution');

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        email: data.email?.toLowerCase(),
        status: data.status as Prisma.UserUpdateInput['status'],
        profile: {
          update: {
            first_name: data.first_name,
            last_name: data.last_name,
            phone: data.phone,
            gender: data.gender as Prisma.UserProfileCreateWithoutUserInput['gender'],
          },
        },
      },
      include: { profile: true, userRoles: { include: { role: true } } },
    });

    return this.sanitizeUser(user);
  }

  async remove(id: string, tenantId: string) {
    const userRole = await this.prisma.userRole.findFirst({
      where: { user_id: id, tenant_id: tenantId },
    });
    if (!userRole) throw new NotFoundException('User not found in this institution');

    await this.prisma.user.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'User deleted successfully' };
  }

  async inviteUser(tenantId: string, data: InviteUserDto, _invitedBy: string) {
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existing) {
      throw new ConflictException('User with this email already exists');
    }

    const invitationToken = crypto.randomBytes(32).toString('hex');

    const role = await this.prisma.role.findFirst({
      where: { name: data.role },
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    const user = await this.prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password_hash: '', // Will be set when user accepts invitation
        status: 'pending_verification',
        invitation_token: invitationToken,
        invitation_expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        profile: {
          create: {
            first_name: data.first_name,
            last_name: data.last_name,
            phone: data.phone,
            gender: data.gender as Prisma.UserProfileCreateWithoutUserInput['gender'],
            date_of_birth: data.date_of_birth ? new Date(data.date_of_birth) : undefined,
          },
        },
        userRoles: {
          create: {
            tenant_id: tenantId,
            role_id: role.id,
            is_primary: true,
          },
        },
      },
      include: { profile: true, userRoles: { include: { role: true } } },
    });

    // Create role-specific record
    if (data.role === 'teacher') {
      await this.prisma.teacher.create({
        data: {
          tenant_id: tenantId,
          user_id: user.id,
          employee_id: data.employee_id,
          specialization: data.specialization,
          employment_status: 'active',
        },
      });
    } else if (data.role === 'student') {
      await this.prisma.student.create({
        data: {
          tenant_id: tenantId,
          user_id: user.id,
          admission_number: data.admission_number || `ADM-${Date.now()}`,
          class_id: data.class_id,
          enrollment_status: 'active',
        },
      });
    } else if (data.role === 'parent') {
      await this.prisma.parent.create({
        data: {
          tenant_id: tenantId,
          user_id: user.id,
          relationship: data.relationship,
        },
      });
    }

    // TODO: Send invitation email
    // await this.emailService.sendInvitationEmail(user.email, invitationToken);

    return {
      message: 'Invitation sent successfully',
      user: this.sanitizeUser(user),
      invitationToken, // Remove in production - for testing only
    };
  }

  // ─── Role-specific getters ───

  async getTeachers(tenantId: string) {
    return this.prisma.teacher.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
      },
      include: {
        user: {
          include: { profile: true },
        },
        classes: {
          where: { deleted_at: null },
          include: { class: true },
        },
        subjects: {
          where: { deleted_at: null },
          include: { subject: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async getStudents(tenantId: string) {
    return this.prisma.student.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
      },
      include: {
        user: {
          include: { profile: true },
        },
        class: true,
        stream: true,
        parentLinks: {
          where: { deleted_at: null },
          include: { parent: { include: { user: { include: { profile: true } } } } },
        },
      },
      orderBy: { admission_number: 'asc' },
    });
  }

  async getParents(tenantId: string) {
    return this.prisma.parent.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
      },
      include: {
        user: {
          include: { profile: true },
        },
        children: {
          where: { deleted_at: null },
          include: {
            student: {
              include: {
                user: { include: { profile: true } },
                class: true,
              },
            },
          },
        },
      },
      orderBy: { created_at: 'desc' },
    });
  }

  private sanitizeUser(user: Record<string, unknown>) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password_hash: _pw, mfa_secret: _mfa, mfa_backup_codes: _codes, reset_token: _token, ...safe } = user;
    return safe;
  }
}
