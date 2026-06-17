// src/admin/admin.service.ts
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminService {
  private readonly defaultPassword = '12345678';

  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Create a new user (Teacher, Student, Parent) initiated by an Admin.
   * The email becomes the login username, password is the default password
   * hashed with bcrypt, and role is validated against the Role model.
   */
  async createUser(dto: CreateAdminUserDto) {
    const { email, role } = dto;

    // Verify role exists
    const roleRecord = await this.prisma.role.findUnique({
      where: { name: role },
    });
    if (!roleRecord) {
      throw new BadRequestException(`Role '${role}' does not exist.`);
    }

    // Ensure email is unique
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new BadRequestException('Email is already registered.');
    }

    // Hash default password
    const hashed = await bcrypt.hash(this.defaultPassword, 12);

    // Create user via UsersService for consistency (uses same logic)
    const created = await this.prisma.user.create({
      data: {
        email,
        password: hashed,
        roleId: roleRecord.id,
        firstName: 'Temporary',
        lastName: 'User',
        // Additional required fields could be added here if needed
      },
      include: { role: true },
    });

    // Return sanitized user and default password info
    const { password, ...sanitized } = created;
    return { ...sanitized, temporaryPassword: this.defaultPassword };
  }
}
