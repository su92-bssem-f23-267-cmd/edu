import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
    private configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;
    const user = await this.usersService.findOneByEmail(email);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials or inactive account.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role.name);

    // Save refresh token
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    const sanitizedUser = this.usersService.sanitizeUser(user);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: sanitizedUser,
    };
  }

  async logout(userId: number, token: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId, token },
    });
    return { success: true, message: 'Logged out successfully.' };
  }

  async refreshTokens(userId: number, token: string) {
    const dbToken = await this.prisma.refreshToken.findFirst({
      where: { userId, token, isRevoked: false },
      include: { user: { include: { role: true } } },
    });

    if (!dbToken || dbToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const tokens = await this.generateTokens(dbToken.userId, dbToken.user.email, dbToken.user.role.name);

    // Rotate token: delete old, save new
    await this.prisma.refreshToken.delete({ where: { id: dbToken.id } });
    await this.saveRefreshToken(dbToken.userId, tokens.refreshToken);

    return tokens;
  }

  async changePassword(userId: number, changePasswordDto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const isMatch = await bcrypt.compare(changePasswordDto.oldPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Incorrect current password.');
    }

    const rounds = this.configService.get<number>('bcryptRounds') || 12;
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, rounds);

    await this.prisma.user.update({
      where: { id: userId },
      data: { 
        password: hashedPassword,
        isFirstLogin: false,
      },
    });

    return { success: true, message: 'Password changed successfully.' };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findOneByEmail(email);
    if (!user) {
      // Prevent user enumeration by returning success regardless
      return { success: true, message: 'If the email exists, a password reset link has been sent.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour validity

    await this.prisma.passwordResetToken.create({
      data: {
        token,
        expiresAt,
        userId: user.id,
      },
    });

    await this.mailService.sendPasswordReset(user.email, token);

    return { success: true, message: 'If the email exists, a password reset link has been sent.' };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const { token, newPassword } = resetPasswordDto;

    const dbToken = await this.prisma.passwordResetToken.findFirst({
      where: { token, used: false },
    });

    if (!dbToken || dbToken.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired password reset token.');
    }

    const rounds = this.configService.get<number>('bcryptRounds') || 12;
    const hashedPassword = await bcrypt.hash(newPassword, rounds);

    await this.prisma.user.update({
      where: { id: dbToken.userId },
      data: { 
        password: hashedPassword,
        isFirstLogin: false,
      },
    });

    await this.prisma.passwordResetToken.update({
      where: { id: dbToken.id },
      data: { used: true },
    });

    return { success: true, message: 'Password has been reset successfully.' };
  }

  async verifyEmail(token: string) {
    const dbToken = await this.prisma.emailVerificationToken.findFirst({
      where: { token, used: false },
    });

    if (!dbToken || dbToken.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired email verification token.');
    }

    await this.prisma.user.update({
      where: { id: dbToken.userId },
      data: { isEmailVerified: true },
    });

    await this.prisma.emailVerificationToken.update({
      where: { id: dbToken.id },
      data: { used: true },
    });

    return { success: true, message: 'Email verified successfully.' };
  }

  async resendVerificationEmail(email: string) {
    const user = await this.usersService.findOneByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email is already verified.');
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 1); // 24 hour validity

    await this.prisma.emailVerificationToken.create({
      data: {
        token,
        expiresAt,
        userId: user.id,
      },
    });

    await this.mailService.sendEmailVerification(user.email, token);

    return { success: true, message: 'Verification email sent.' };
  }

  private async generateTokens(userId: number, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: (this.configService.get<string>('jwt.accessExpiresIn') || '15m') as any,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: (this.configService.get<string>('jwt.refreshExpiresIn') || '7d') as any,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(userId: number, token: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }
}
