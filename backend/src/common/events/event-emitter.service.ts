import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter } from 'events';

@Injectable()
export class EventEmitterService extends EventEmitter {
  private readonly logger = new Logger(EventEmitterService.name);

  constructor() {
    super();
    this.registerDefaultListeners();
  }

  private registerDefaultListeners() {
    this.on('student.absent', (payload) => {
      this.logger.log(
        `[Notification Event] Student marked ABSENT: ${JSON.stringify(payload)}`,
      );
    });

    this.on('leave.submitted', (payload) => {
      this.logger.log(
        `[Notification Event] Leave request SUBMITTED: ${JSON.stringify(payload)}`,
      );
    });

    this.on('leave.approved', (payload) => {
      this.logger.log(
        `[Notification Event] Leave request APPROVED: ${JSON.stringify(payload)}`,
      );
    });

    this.on('leave.rejected', (payload) => {
      this.logger.log(
        `[Notification Event] Leave request REJECTED: ${JSON.stringify(payload)}`,
      );
    });
  }
}
