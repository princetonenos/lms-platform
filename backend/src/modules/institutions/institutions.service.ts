import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateInstitutionDto, UpdateInstitutionDto } from './dto';

@Injectable()
export class InstitutionsService {
  constructor(private prisma: PrismaService) {}

  async findAll(options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.institution.findMany({
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          _count: {
            select: { userRoles: true },
          },
        },
      }),
      this.prisma.institution.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const institution = await this.prisma.institution.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            userRoles: true,
            courses: true,
            classes: true,
          },
        },
      },
    });

    if (!institution) {
      throw new NotFoundException('Institution not found');
    }

    return institution;
  }

  async create(data: CreateInstitutionDto) {
    const institution = await this.prisma.institution.create({
      data: {
        slug: data.slug,
        name: data.name,
        description: data.description,
        status: 'trial',
        subscription_tier: 'free',
        settings: (data.settings || {}) as Prisma.InputJsonValue,
        branding: (data.branding || {}) as Prisma.InputJsonValue,
      },
    });

    // Create default academic year
    const currentYear = new Date().getFullYear();
    await this.prisma.academicYear.create({
      data: {
        tenant_id: institution.id,
        name: `${currentYear}-${currentYear + 1}`,
        start_date: new Date(currentYear, 0, 1),
        end_date: new Date(currentYear + 1, 11, 31),
        is_current: true,
      },
    });

    return institution;
  }

  async update(id: string, data: UpdateInstitutionDto) {
    return this.prisma.institution.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        status: data.status as Prisma.InstitutionUpdateInput['status'],
        settings: data.settings as Prisma.InputJsonValue | undefined,
        branding: data.branding as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async remove(id: string) {
    await this.prisma.institution.update({
      where: { id },
      data: { deleted_at: new Date() },
    });

    return { message: 'Institution deleted successfully' };
  }
}
