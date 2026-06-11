import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PaymentMethod, Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateFeeStructureDto, FeeStructureFiltersDto, CreateFeeItemDto, AssignFeeDto, RecordPaymentDto, PaymentFiltersDto, FinancialSummaryFiltersDto } from './dto';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  /** Prevent floating-point errors by rounding to 2 decimal places */
  private roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
  }

  // ─── Fee Structures ───

  async createFeeStructure(tenantId: string, data: CreateFeeStructureDto, userId: string) {
    return this.prisma.feeStructure.create({
      data: {
        tenant_id: tenantId,
        name: data.name,
        description: data.description,
        year_id: data.academicYearId,
        amount: data.amount,
        created_by: userId,
      },
      include: {
        year: true,
        feeItems: true,
      },
    });
  }

  async findAllFeeStructures(tenantId: string, filters?: FeeStructureFiltersDto) {
    return this.prisma.feeStructure.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters?.yearId && { year_id: filters.yearId }),
      },
      orderBy: { created_at: 'desc' },
      include: {
        year: true,
        feeItems: true,
        _count: { select: { feeAssignments: true } },
      },
    });
  }

  async findOneFeeStructure(id: string, tenantId: string) {
    const structure = await this.prisma.feeStructure.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        year: true,
        feeItems: true,
        feeAssignments: {
          where: { deleted_at: null },
          include: {
            student: { include: { profile: true } },
          },
        },
      },
    });
    if (!structure) throw new NotFoundException('Fee structure not found');
    return structure;
  }

  // ─── Fee Items ───

  async createFeeItem(tenantId: string, data: CreateFeeItemDto) {
    return this.prisma.feeItem.create({
      data: {
        tenant_id: tenantId,
        structure_id: data.structureId,
        name: data.name,
        description: data.description,
        amount: data.amount,
        is_mandatory: data.isMandatory ?? true,
        frequency: (data.frequency || 'one_time') as Prisma.FeeItemCreateInput['frequency'],
      },
    });
  }

  // ─── Fee Assignments ───

  async assignFeeToStudent(tenantId: string, data: AssignFeeDto, userId: string) {
    const totalAmount = this.roundMoney(
      data.items.reduce((sum, item) => sum + item.amount - (item.discount || 0), 0),
    );

    return this.prisma.$transaction(async (tx) => {
      const assignment = await tx.feeAssignment.create({
        data: {
          tenant_id: tenantId,
          structure_id: data.structureId,
          student_id: data.studentId,
          total_amount: totalAmount,
          due_date: data.dueDate ? new Date(data.dueDate) : undefined,
          notes: data.notes,
          created_by: userId,
        },
      });

      await tx.feeAssignmentItem.createMany({
        data: data.items.map((item) => ({
          assignment_id: assignment.id,
          item_id: item.itemId,
          amount: item.amount,
          discount: item.discount || 0,
        })),
      });

      return tx.feeAssignment.findUnique({
        where: { id: assignment.id },
        include: {
          student: { include: { profile: true } },
          items: { include: { fee_item: true } },
        },
      });
    });
  }

  async getStudentFees(tenantId: string, studentId: string) {
    return this.prisma.feeAssignment.findMany({
      where: {
        tenant_id: tenantId,
        student_id: studentId,
        deleted_at: null,
      },
      orderBy: { created_at: 'desc' },
      include: {
        structure: true,
        items: { include: { fee_item: true } },
        payments: {
          where: { deleted_at: null },
        },
      },
    });
  }

  // ─── Payments ───

  async recordPayment(tenantId: string, data: RecordPaymentDto, recordedBy: string) {
    return this.prisma.$transaction(async (tx) => {
      const assignment = await tx.feeAssignment.findFirst({
        where: { id: data.assignmentId, tenant_id: tenantId },
        include: { payments: { where: { deleted_at: null } } },
      });

      if (!assignment) throw new NotFoundException('Fee assignment not found');

      const totalPaid = this.roundMoney(
        assignment.payments.reduce((sum, p) => sum + Number(p.amount), 0) + data.amount,
      );

      if (totalPaid > Number(assignment.total_amount)) {
        throw new BadRequestException('Payment exceeds remaining balance');
      }

      const payment = await tx.payment.create({
        data: {
          tenant_id: tenantId,
          assignment_id: data.assignmentId,
          student_id: assignment.student_id,
          amount: data.amount,
          method: data.paymentMethod as PaymentMethod,
          transaction_id: data.transactionId,
          reference: data.reference,
          notes: data.notes,
          paid_at: data.paidAt ? new Date(data.paidAt) : new Date(),
          created_by: recordedBy,
        },
      });

      const status = totalPaid >= this.roundMoney(Number(assignment.total_amount)) ? 'paid' : 'partial';
      await tx.feeAssignment.update({
        where: { id: data.assignmentId },
        data: {
          paid_amount: totalPaid,
          status,
          ...(status === 'paid' && { paid_at: new Date() }),
        },
      });

      return payment;
    });
  }

  async getPayments(tenantId: string, filters?: PaymentFiltersDto) {
    return this.prisma.payment.findMany({
      where: {
        tenant_id: tenantId,
        deleted_at: null,
        ...(filters?.studentId && { assignment: { student_id: filters.studentId } }),
        ...(filters?.method && { method: filters.method as PaymentMethod }),
        ...(filters?.dateFrom && { paid_at: { gte: new Date(filters.dateFrom) } }),
        ...(filters?.dateTo && { paid_at: { lte: new Date(filters.dateTo) } }),
      },
      orderBy: { paid_at: 'desc' },
      include: {
        assignment: {
          include: {
            student: { include: { profile: true } },
            structure: true,
          },
        },
      },
    });
  }

  // ─── Financial Summary ───

  async getFinancialSummary(tenantId: string, filters?: FinancialSummaryFiltersDto) {
    const where: Prisma.PaymentWhereInput = {
      tenant_id: tenantId,
      deleted_at: null,
    };

    if (filters?.yearId) {
      where.assignment = { structure: { year_id: filters.yearId } };
    }

    const [totalExpected, totalCollected, totalPending, paymentCount] = await Promise.all([
      this.prisma.feeAssignment.aggregate({
        where: { tenant_id: tenantId, deleted_at: null },
        _sum: { total_amount: true },
      }),
      this.prisma.payment.aggregate({
        where: { ...where, status: 'completed' },
        _sum: { amount: true },
      }),
      this.prisma.feeAssignment.aggregate({
        where: { tenant_id: tenantId, deleted_at: null, status: { in: ['unpaid', 'partial'] } },
        _sum: { total_amount: true, paid_amount: true },
      }),
      this.prisma.payment.count({ where }),
    ]);

    return {
      totalExpected: totalExpected._sum.total_amount || 0,
      totalCollected: totalCollected._sum.amount || 0,
      totalPending: this.roundMoney(
        Number(totalPending._sum.total_amount || 0) - Number(totalPending._sum.paid_amount || 0),
      ),
      paymentCount,
      collectionRate: totalExpected._sum.total_amount
        ? this.roundMoney(
            (Number(totalCollected._sum.amount || 0) / Number(totalExpected._sum.total_amount)) * 100,
          )
        : 0,
    };
  }
}
