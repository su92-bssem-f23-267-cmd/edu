import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { InvoiceQueryDto } from './dto/invoice-query.dto';
import { MailService } from '../mail/mail.service';
import { InvoiceStatus } from '@prisma/client';

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    return date;
  }

  private generateInvoiceNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `INV-${year}-${rand}`;
  }

  async create(dto: CreateInvoiceDto) {
    const feeStructure = await this.prisma.feeStructure.findUnique({
      where: { id: dto.feeStructureId, deletedAt: null },
    });
    if (!feeStructure) {
      throw new NotFoundException(`Fee structure with ID ${dto.feeStructureId} not found.`);
    }

    const dueDate = this.normalizeDate(dto.dueDate);

    // If studentId is provided, generate a single invoice
    if (dto.studentId) {
      const student = await this.prisma.studentProfile.findUnique({
        where: { id: dto.studentId, deletedAt: null },
        include: { user: true },
      });
      if (!student) {
        throw new NotFoundException(`Student with ID ${dto.studentId} not found.`);
      }

      const invoiceNumber = this.generateInvoiceNumber();
      const invoice = await this.prisma.invoice.create({
        data: {
          invoiceNumber,
          studentId: student.id,
          feeStructureId: feeStructure.id,
          title: `${feeStructure.name} - ${feeStructure.academicYear}`,
          amount: feeStructure.amount,
          dueDate,
          status: InvoiceStatus.UNPAID,
          paidAmount: 0.00,
        },
      });

      // Send email alert (Mock or real)
      const emailBody = `<h3>Dear Parent/Student,</h3>
      <p>A new invoice <strong>${invoiceNumber}</strong> has been generated for <strong>${feeStructure.name}</strong>.</p>
      <p>Amount: <strong>$${feeStructure.amount}</strong></p>
      <p>Due Date: <strong>${dueDate.toDateString()}</strong></p>
      <p>Please clear this balance before the due date.</p>`;
      
      await this.mailService.sendGeneralEmail(student.user.email, `Fee Invoice Issued - ${invoiceNumber}`, emailBody);

      // Trigger user notification
      await this.prisma.notification.create({
        data: {
          userId: student.userId,
          title: 'New Invoice Issued',
          message: `Invoice ${invoiceNumber} for $${feeStructure.amount} is due on ${dueDate.toLocaleDateString()}.`,
        },
      });

      return invoice;
    }

    // Bulk creation for an entire Class
    if (dto.classId) {
      const students = await this.prisma.studentProfile.findMany({
        where: { classId: dto.classId, deletedAt: null, isActive: true },
        include: { user: true },
      });

      if (students.length === 0) {
        throw new BadRequestException('No active students found in the target class.');
      }

      const results = [];
      for (const student of students) {
        const invoiceNumber = this.generateInvoiceNumber();
        const invoice = await this.prisma.invoice.create({
          data: {
            invoiceNumber,
            studentId: student.id,
            feeStructureId: feeStructure.id,
            title: `${feeStructure.name} - ${feeStructure.academicYear}`,
            amount: feeStructure.amount,
            dueDate,
            status: InvoiceStatus.UNPAID,
            paidAmount: 0.00,
          },
        });

        // Send email alert
        const emailBody = `<h3>Dear Parent/Student,</h3>
        <p>A new invoice <strong>${invoiceNumber}</strong> has been generated for <strong>${feeStructure.name}</strong>.</p>
        <p>Amount: <strong>$${feeStructure.amount}</strong></p>
        <p>Due Date: <strong>${dueDate.toDateString()}</strong></p>`;
        await this.mailService.sendGeneralEmail(student.user.email, `Fee Invoice Issued - ${invoiceNumber}`, emailBody);

        // Push notification
        await this.prisma.notification.create({
          data: {
            userId: student.userId,
            title: 'New Invoice Issued',
            message: `Invoice ${invoiceNumber} for $${feeStructure.amount} is due on ${dueDate.toLocaleDateString()}.`,
          },
        });

        results.push(invoice);
      }

      return {
        message: `Successfully generated ${results.length} invoices for Class ID ${dto.classId}.`,
        count: results.length,
      };
    }

    throw new BadRequestException('Either studentId or classId must be provided to create invoice.');
  }

  async findAll(query: InvoiceQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      studentId,
      status,
      feeStructureId,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (studentId) where.studentId = studentId;
    if (status) where.status = status;
    if (feeStructureId) where.feeStructureId = feeStructureId;

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
      ];
    }

    // RBAC Filter
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) throw new ForbiddenException('Student profile not found.');
      where.studentId = student.id;
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) throw new ForbiddenException('Parent profile not found.');
      const connections = await this.prisma.parentStudent.findMany({
        where: { parentId: parent.id },
      });
      const linkedStudentIds = connections.map((c) => c.studentId);
      where.studentId = { in: linkedStudentIds };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.dueDate = 'asc';
    }

    // Before returning, update status of unpaid invoices that are overdue
    const now = new Date();
    await this.prisma.invoice.updateMany({
      where: {
        status: { in: [InvoiceStatus.UNPAID, InvoiceStatus.PARTIALLY_PAID] },
        dueDate: { lt: now },
        deletedAt: null,
      },
      data: {
        status: InvoiceStatus.OVERDUE,
      },
    });

    const [items, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          student: {
            include: {
              user: true,
              class: true,
            },
          },
          feeStructure: true,
        },
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, currentUser: any) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: true,
            class: true,
          },
        },
        feeStructure: true,
        payments: {
          include: {
            recordedByUser: true,
          },
        },
      },
    });

    if (!invoice || invoice.deletedAt) {
      throw new NotFoundException(`Invoice with ID ${id} not found.`);
    }

    // RBAC check
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (invoice.studentId !== student?.id) {
        throw new ForbiddenException('Access denied: You can only view your own invoices.');
      }
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      const linked = await this.prisma.parentStudent.findUnique({
        where: { parentId_studentId: { parentId: parent?.id || 0, studentId: invoice.studentId } },
      });
      if (!linked) {
        throw new ForbiddenException('Access denied: Invoice does not belong to your linked children.');
      }
    }

    return invoice;
  }

  async remove(id: number) {
    const existing = await this.prisma.invoice.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Invoice with ID ${id} not found.`);
    }

    // Void the invoice
    return this.prisma.invoice.update({
      where: { id },
      data: {
        status: InvoiceStatus.VOID,
        deletedAt: new Date(),
      },
    });
  }

  async generateInvoiceHtml(id: number, currentUser: any): Promise<string> {
    const invoice = await this.findOne(id, currentUser);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          body { font-family: 'Helvetica Neue', Arial, sans-serif; margin: 40px; color: #333; }
          .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, .15); border-radius: 8px; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 20px; }
          .title { font-size: 28px; font-weight: bold; color: #3b82f6; }
          .details { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .details div { line-height: 1.5; }
          table { width: 100%; border-collapse: collapse; text-align: left; margin-bottom: 30px; }
          th { background-color: #f3f4f6; padding: 12px; font-weight: bold; border-bottom: 1px solid #e5e7eb; }
          td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
          .total { text-align: right; font-size: 18px; font-weight: bold; color: #111827; }
          .status { display: inline-block; padding: 6px 12px; font-weight: bold; border-radius: 9999px; text-transform: uppercase; font-size: 12px; }
          .status-paid { background-color: #d1fae5; color: #065f46; }
          .status-unpaid { background-color: #fee2e2; color: #991b1b; }
          .status-partially_paid { background-color: #fef3c7; color: #92400e; }
          .status-overdue { background-color: #fcd34d; color: #78350f; }
        </style>
      </head>
      <body>
        <div class="invoice-box">
          <div class="header">
            <div>
              <div class="title">INVOICE RECEIPT</div>
              <div>School/Tuition Management System</div>
            </div>
            <div style="text-align: right;">
              <div><strong>Invoice #:</strong> ${invoice.invoiceNumber}</div>
              <div><strong>Issued:</strong> ${invoice.createdAt.toLocaleDateString()}</div>
              <div><strong>Due Date:</strong> ${invoice.dueDate.toLocaleDateString()}</div>
            </div>
          </div>
          <div class="details">
            <div>
              <strong>Billed To:</strong><br>
              ${invoice.student.user.firstName} ${invoice.student.user.lastName}<br>
              Roll Number: ${invoice.student.rollNumber}<br>
              Class: ${invoice.student.class.name}
            </div>
            <div style="text-align: right;">
              <strong>Status:</strong><br>
              <span class="status status-${invoice.status.toLowerCase()}">${invoice.status}</span>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${invoice.title}</td>
                <td style="text-align: right;">$${Number(invoice.amount).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
          <div class="total">
            Total Invoiced: $${Number(invoice.amount).toFixed(2)}<br>
            Paid Amount: $${Number(invoice.paidAmount).toFixed(2)}<br>
            <span style="color: #3b82f6;">Balance Due: $${(Number(invoice.amount) - Number(invoice.paidAmount)).toFixed(2)}</span>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
