import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles('institution_admin', 'super_admin', 'teacher')
  @ApiOperation({ summary: 'Get institution dashboard summary' })
  async getDashboardSummary(@TenantId() tenantId: string) {
    return this.analyticsService.getDashboardSummary(tenantId);
  }

  @Get('reports/attendance')
  @Roles('institution_admin', 'teacher', 'super_admin')
  @ApiOperation({ summary: 'Get attendance report' })
  async getAttendanceReport(
    @TenantId() tenantId: string,
    @Query('classId') classId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getAttendanceReport(tenantId, {
      classId,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('reports/grades')
  @Roles('institution_admin', 'teacher', 'super_admin')
  @ApiOperation({ summary: 'Get grade distribution report' })
  async getGradeReport(
    @TenantId() tenantId: string,
    @Query('classId') classId?: string,
    @Query('termId') termId?: string,
  ) {
    return this.analyticsService.getGradeReport(tenantId, { classId, termId });
  }

  @Get('reports/enrollment')
  @Roles('institution_admin', 'super_admin')
  @ApiOperation({ summary: 'Get enrollment trends' })
  async getEnrollmentTrends(@TenantId() tenantId: string) {
    return this.analyticsService.getEnrollmentTrends(tenantId);
  }

  @Get('platform/revenue')
  @Roles('super_admin')
  @ApiOperation({ summary: 'Get platform-wide revenue (Super Admin only)' })
  async getPlatformRevenue() {
    return this.analyticsService.getPlatformRevenue();
  }

  @Get('platform/health')
  @Roles('super_admin')
  @ApiOperation({ summary: 'Get system health status (Super Admin only)' })
  async getSystemHealth() {
    return this.analyticsService.getSystemHealth();
  }
}
