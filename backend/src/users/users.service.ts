import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  sanitizeUser(user: any) {
    if (!user) return null;
    const { password, ...sanitized } = user;
    return sanitized;
  }

  async create(createUserDto: CreateUserDto) {
    const { email, password, roleId, ...rest } = createUserDto;

    // Check unique email
    const existing = await this.prisma.user.findUnique({
      where: { email },
    });
    if (existing) {
      throw new ConflictException('Email is already registered.');
    }

    // Validate roleId exists
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
    });
    if (!role) {
      throw new NotFoundException(`Role with ID ${roleId} not found.`);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        roleId,
        ...rest,
      },
      include: {
        role: true,
      },
    });

    return this.sanitizeUser(user);
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        role: true,
      },
    });
    return users.map((user: any) => this.sanitizeUser(user));
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        role: true,
      },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found.`);
    }
    return this.sanitizeUser(user);
  }

  async findOneByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
      },
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    // Check user exists
    await this.findOne(id);

    if (updateUserDto.email) {
      const existing = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Email is already registered.');
      }
    }

    if (updateUserDto.roleId) {
      const role = await this.prisma.role.findUnique({
        where: { id: updateUserDto.roleId },
      });
      if (!role) {
        throw new NotFoundException(`Role with ID ${updateUserDto.roleId} not found.`);
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: updateUserDto,
      include: {
        role: true,
      },
    });

    return this.sanitizeUser(updated);
  }

  async deactivate(id: number) {
    await this.findOne(id);
    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: false },
      include: {
        role: true,
      },
    });
    return this.sanitizeUser(updated);
  }

  async activate(id: number) {
    await this.findOne(id);
    const updated = await this.prisma.user.update({
      where: { id },
      data: { isActive: true },
      include: {
        role: true,
      },
    });
    return this.sanitizeUser(updated);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.user.delete({
      where: { id },
    });
    return { id, deleted: true };
  }
}
