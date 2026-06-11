import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.headers['x-tenant-id'] as string | undefined;
    const user = request.user as { userId: string; isSuperAdmin?: boolean } | undefined;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    // Super admin can operate without tenant or access any tenant
    if (user.isSuperAdmin) {
      request.tenantId = tenantId || null;
      return true;
    }

    if (!tenantId) {
      throw new ForbiddenException('Tenant ID is required');
    }

    // Verify user belongs to this tenant
    const userRole = await this.prisma.userRole.findFirst({
      where: {
        user_id: user.userId,
        tenant_id: tenantId,
      },
      include: {
        role: true,
      },
    });

    if (!userRole) {
      throw new ForbiddenException('You do not have access to this institution');
    }

    // Verify tenant is active
    const institution = await this.prisma.institution.findFirst({
      where: {
        id: tenantId,
        status: 'active',
        deleted_at: null,
      },
    });

    if (!institution) {
      throw new ForbiddenException('Institution is not active');
    }

    // Attach tenant context and roles to request
    request.tenantId = tenantId;
    request.user.roles = userRole.role ? [userRole.role.name] : [];
    request.user.permissions = userRole.role?.permissions || [];

    return true;
  }
}
