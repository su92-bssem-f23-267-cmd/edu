import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { CustomLogger } from '../logger/logger.service';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor(
    private configService: ConfigService,
    private logger: CustomLogger,
  ) {
    const host = this.configService.get<string>('mail.host');
    const port = this.configService.get<number>('mail.port');
    const user = this.configService.get<string>('mail.user');
    const pass = this.configService.get<string>('mail.password');

    if (host && port && host !== 'localhost') {
      const auth = user && pass ? { user, pass } : undefined;
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth,
      });
      this.logger.log(`Mailer initialized with host: ${host}:${port}`, 'MailService');
    } else {
      this.logger.warn('Mailer not initialized (or set to localhost): host and port not fully defined. Emails will be logged instead.', 'MailService');
    }
  }

  async sendEmailVerification(email: string, token: string) {
    const from = this.configService.get<string>('mail.from') || 'noreply@school.com';
    const link = `http://localhost:3000/api/v1/auth/verify-email?token=${token}`;
    const subject = 'Verify Your Email';
    const html = `<p>Please click <a href="${link}">here</a> to verify your email.</p><p>Token: <strong>${token}</strong></p>`;

    if (this.transporter) {
      try {
        await this.transporter.sendMail({ from, to: email, subject, html });
        this.logger.log(`Verification email sent to: ${email}`, 'MailService');
      } catch (error: any) {
        this.logger.error(`Failed to send verification email to: ${email}`, error.stack, 'MailService');
      }
    } else {
      this.logger.log(`[MOCK EMAIL] Verification email to ${email}. Link: ${link}`, 'MailService');
    }
  }

  async sendPasswordReset(email: string, token: string) {
    const from = this.configService.get<string>('mail.from') || 'noreply@school.com';
    const link = `http://localhost:3000/api/v1/auth/reset-password?token=${token}`;
    const subject = 'Reset Your Password';
    const html = `<p>Please click <a href="${link}">here</a> to reset your password.</p><p>Token: <strong>${token}</strong></p>`;

    if (this.transporter) {
      try {
        await this.transporter.sendMail({ from, to: email, subject, html });
        this.logger.log(`Password reset email sent to: ${email}`, 'MailService');
      } catch (error: any) {
        this.logger.error(`Failed to send password reset email to: ${email}`, error.stack, 'MailService');
      }
    } else {
      this.logger.log(`[MOCK EMAIL] Password reset email to ${email}. Link: ${link}`, 'MailService');
    }
  }

  async sendGeneralEmail(email: string, subject: string, html: string): Promise<void> {
    const from = this.configService.get<string>('mail.from') || 'noreply@school.com';

    if (this.transporter) {
      try {
        await this.transporter.sendMail({ from, to: email, subject, html });
        this.logger.log(`Email sent to: ${email} with subject: ${subject}`, 'MailService');
      } catch (error: any) {
        this.logger.error(`Failed to send email to: ${email}`, error.stack, 'MailService');
      }
    } else {
      this.logger.log(`[MOCK EMAIL] Email to: ${email}. Subject: ${subject}. Content: ${html}`, 'MailService');
    }
  }
}
