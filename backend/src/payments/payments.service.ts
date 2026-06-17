import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { PaymentQueryDto } from './dto/payment-query.dto';
import { MailService } from '../mail/mail.service';
import { InvoiceStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async record(dto: RecordPaymentDto, recordedByUserId: number) {
    const { invoiceId, amountPaid, paymentMethod, referenceNumber, remarks } = dto;

    // Verify Invoice exists
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        student: {
          include: { user: true },
        },
      },
    });
    if (!invoice || invoice.deletedAt) {
      throw new NotFoundException(`Invoice with ID ${invoiceId} not found.`);
    }

    if (invoice.status === InvoiceStatus.VOID) {
      throw new BadRequestException('Cannot record payment for a voided invoice.');
    }
    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Invoice is already fully paid.');
    }

    const currentPaid = Number(invoice.paidAmount);
    const invoiceTotal = Number(invoice.amount);
    const remaining = invoiceTotal - currentPaid;

    if (amountPaid > remaining) {
      throw new BadRequestException(`Payment amount ($${amountPaid}) exceeds remaining balance ($${remaining.toFixed(2)}).`);
    }

    // Process payment in a database transaction
    return this.prisma.$transaction(async (tx) => {
      // 1. Create Payment record
      const payment = await tx.payment.create({
        data: {
          invoiceId,
          amountPaid,
          paymentMethod,
          referenceNumber,
          remarks,
          recordedBy: recordedByUserId,
        },
      });

      // 2. Update Invoice
      const newPaidAmount = currentPaid + amountPaid;
      const newStatus = Math.abs(newPaidAmount - invoiceTotal) < 0.01 
        ? InvoiceStatus.PAID 
        : InvoiceStatus.PARTIALLY_PAID;

      await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          paidAmount: newPaidAmount,
          status: newStatus,
        },
      });

      // 3. Trigger notification/email receipt
      const emailBody = `<h3>Payment Receipt</h3>
      <p>Thank you! We have recorded your payment of <strong>$${amountPaid}</strong> for invoice <strong>${invoice.invoiceNumber}</strong> via <strong>${paymentMethod}</strong>.</p>
      <p>Reference: <strong>${referenceNumber || 'N/A'}</strong></p>
      <p>Invoice Total: <strong>$${invoiceTotal.toFixed(2)}</strong></p>
      <p>Total Paid: <strong>$${newPaidAmount.toFixed(2)}</strong></p>
      <p>Remaining Due: <strong>$${(invoiceTotal - newPaidAmount).toFixed(2)}</strong></p>
      <p>Status: <strong style="text-transform: uppercase;">${newStatus}</strong></p>`;
      
      await this.mailService.sendGeneralEmail(invoice.student.user.email, `Payment Receipt - ${invoice.invoiceNumber}`, emailBody);

      await tx.notification.create({
        data: {
          userId: invoice.student.userId,
          title: 'Payment Recorded',
          message: `Payment of $${amountPaid} recorded for Invoice ${invoice.invoiceNumber}. Status is now ${newStatus}.`,
        },
      });

      return payment;
    });
  }

  async findAll(query: PaymentQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      sortBy,
      sortOrder,
      invoiceId,
      recordedBy,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (invoiceId) where.invoiceId = invoiceId;
    if (recordedBy) where.recordedBy = recordedBy;

    // RBAC check
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) throw new ForbiddenException('Student profile not found.');
      where.invoice = { studentId: student.id };
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) throw new ForbiddenException('Parent profile not found.');
      const connections = await this.prisma.parentStudent.findMany({
        where: { parentId: parent.id },
      });
      const linkedStudentIds = connections.map((c) => c.studentId);
      where.invoice = { studentId: { in: linkedStudentIds } };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.paymentDate = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          invoice: {
            include: {
              student: {
                include: { user: true },
              },
            },
          },
          recordedByUser: true,
        },
      }),
      this.prisma.payment.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      invoiceNumber: item.invoice.invoiceNumber,
      studentName: `${item.invoice.student.user.firstName} ${item.invoice.student.user.lastName}`,
      amountPaid: item.amountPaid,
      paymentDate: item.paymentDate,
      paymentMethod: item.paymentMethod,
      referenceNumber: item.referenceNumber,
      remarks: item.remarks,
      recordedByName: `${item.recordedByUser.firstName} ${item.recordedByUser.lastName}`,
    }));

    return {
      items: formatted,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, currentUser: any) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: {
        invoice: {
          include: {
            student: true,
          },
        },
        recordedByUser: true,
      },
    });

    if (!payment || payment.deletedAt) {
      throw new NotFoundException(`Payment record with ID ${id} not found.`);
    }

    // RBAC Check
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (payment.invoice.studentId !== student?.id) {
        throw new ForbiddenException('Access denied: You can only view your own payment receipts.');
      }
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      const linked = await this.prisma.parentStudent.findUnique({
        where: { parentId_studentId: { parentId: parent?.id || 0, studentId: payment.invoice.studentId } },
      });
      if (!linked) {
        throw new ForbiddenException('Access denied: Payment receipt does not belong to linked children.');
      }
    }

    return payment;
  }
}
