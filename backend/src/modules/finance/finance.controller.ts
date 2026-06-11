import {
  Controller, Get, Post, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateFeeStructureDto, FeeStructureFiltersDto, CreateFeeItemDto, AssignFeeDto, RecordPaymentDto, PaymentFiltersDto, FinancialSummaryFiltersDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Finance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('finance')
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  // ─── Fee Structures ───

  @Post('structures')
  @Roles('institution_admin')
  @RequirePermissions('fee_structure:create:institution')
  createFeeStructure(
    @TenantId() tenantId: string,
    @Body() dto: CreateFeeStructureDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.financeService.createFeeStructure(tenantId, dto, userId);
  }

  @Get('structures')
  @Roles('institution_admin')
  @RequirePermissions('fee_structure:read:institution')
  findAllFeeStructures(
    @TenantId() tenantId: string,
    @Query() query: FeeStructureFiltersDto,
  ) {
    return this.financeService.findAllFeeStructures(tenantId, query);
  }

  @Get('structures/:id')
  @Roles('institution_admin')
  @RequirePermissions('fee_structure:read:institution')
  findOneFeeStructure(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.financeService.findOneFeeStructure(id, tenantId);
  }

  // ─── Fee Items ───

  @Post('items')
  @Roles('institution_admin')
  @RequirePermissions('fee_item:create:institution')
  createFeeItem(
    @TenantId() tenantId: string,
    @Body() dto: CreateFeeItemDto,
  ) {
    return this.financeService.createFeeItem(tenantId, dto);
  }

  // ─── Fee Assignments ───

  @Post('assignments')
  @Roles('institution_admin')
  @RequirePermissions('fee_assignment:create:institution')
  assignFeeToStudent(
    @TenantId() tenantId: string,
    @Body() dto: AssignFeeDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.financeService.assignFeeToStudent(tenantId, dto, userId);
  }

  @Get('students/:id/fees')
  @Roles('institution_admin', 'parent', 'student')
  @RequirePermissions('fee_assignment:read:own')
  getStudentFees(
    @Param('id') studentId: string,
    @TenantId() tenantId: string,
  ) {
    return this.financeService.getStudentFees(tenantId, studentId);
  }

  // ─── Payments ───

  @Post('payments')
  @Roles('institution_admin')
  @RequirePermissions('payment:create:institution')
  recordPayment(
    @TenantId() tenantId: string,
    @Body() dto: RecordPaymentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.financeService.recordPayment(tenantId, dto, userId);
  }

  @Get('payments')
  @Roles('institution_admin')
  @RequirePermissions('payment:read:institution')
  getPayments(
    @TenantId() tenantId: string,
    @Query() query: PaymentFiltersDto,
  ) {
    return this.financeService.getPayments(tenantId, query);
  }

  // ─── Summary ───

  @Get('summary')
  @Roles('institution_admin')
  @RequirePermissions('finance:read:institution')
  getFinancialSummary(
    @TenantId() tenantId: string,
    @Query() query: FinancialSummaryFiltersDto,
  ) {
    return this.financeService.getFinancialSummary(tenantId, query);
  }
}
