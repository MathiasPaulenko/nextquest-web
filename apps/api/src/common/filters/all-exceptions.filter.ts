import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  code: string;
  params?: Record<string, unknown>;
  httpStatus: number;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: ErrorResponse = {
      code: 'INTERNAL_ERROR',
      httpStatus: status,
    };

    console.error('[AllExceptionsFilter]', exception);

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        errorResponse = { code: res, httpStatus: status };
      } else if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, unknown>;
        errorResponse = {
          code: (obj.code as string) || (obj.message as string) || 'UNKNOWN_ERROR',
          params: (obj.params as Record<string, unknown>) || undefined,
          httpStatus: status,
        };
      }
    }

    response.status(status).json({
      ...errorResponse,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
