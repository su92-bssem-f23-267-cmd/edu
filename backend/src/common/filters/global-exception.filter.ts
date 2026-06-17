import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '@prisma/client';
import { CustomLogger } from '../../logger/logger.service';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: CustomLogger) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: string[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res: any = exception.getResponse();

      if (typeof res === 'object') {
        if (Array.isArray(res.message)) {
          errors = res.message;
          message = 'Validation failed';
        } else {
          message = res.message || exception.message;
          errors = [res.error || res.message || exception.message];
        }
      } else {
        message = res || exception.message;
        errors = [exception.message];
      }
    } else if (
      exception &&
      (exception.constructor?.name === 'PrismaClientKnownRequestError' ||
        (exception.code && typeof exception.clientVersion === 'string'))
    ) {
      // Handle Prisma Client errors
      const prismaError = exception as any;
      switch (prismaError.code) {
        case 'P2002': // Unique constraint failed
          status = HttpStatus.CONFLICT;
          const target = (prismaError.meta?.target as string[])?.join(', ') || 'fields';
          message = `Unique constraint failed on: ${target}`;
          errors = [`A record with this ${target} already exists.`];
          break;
        case 'P2025': // Record not found
          status = HttpStatus.NOT_FOUND;
          message = 'Record not found';
          errors = [prismaError.meta?.cause as string || 'The requested record does not exist.'];
          break;
        default:
          status = HttpStatus.BAD_REQUEST;
          message = 'Database operation failed';
          errors = [prismaError.message];
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      errors = [exception.message];
    } else {
      errors = [String(exception)];
    }

    // Log the exception
    this.logger.error(
      `[${status}] ${message} - Errors: ${JSON.stringify(errors)}`,
      exception instanceof Error ? exception.stack : undefined,
      'GlobalExceptionFilter',
    );

    response.status(status).json({
      success: false,
      message,
      errors,
    });
  }
}
