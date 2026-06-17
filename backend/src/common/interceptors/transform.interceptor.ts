import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ResponseStructure<T> {
  success: boolean;
  message: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ResponseStructure<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ResponseStructure<T>> {
    return next.handle().pipe(
      map((value) => {
        if (value && typeof value === 'object' && 'success' in value) {
          return value;
        }

        let message = 'Operation successful';
        let data = value;

        if (value && typeof value === 'object') {
          if ('message' in value) {
            message = value.message;
          }
          if ('data' in value) {
            data = value.data;
          } else if ('message' in value) {
            // If message was present but not data, copy all fields except message to data
            const { message: _, ...rest } = value;
            data = Object.keys(rest).length > 0 ? rest : null;
          }
        }

        return {
          success: true,
          message,
          data: data === undefined ? null : data,
        };
      }),
    );
  }
}
