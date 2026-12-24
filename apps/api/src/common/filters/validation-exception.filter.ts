import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  Logger,
} from '@nestjs/common';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ValidationExceptionFilter.name);

  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<NodeResponse>();
    const request = ctx.getRequest<NodeRequest>();
    const status = exception.getStatus();

    const exceptionResponse = exception.getResponse() as any;

    const errorResponse = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: 'Validation failed',
      errors: exceptionResponse.message || [],
    };

    this.logger.warn(
      `Validation Error: ${request.method} ${request.url} - Errors: ${JSON.stringify(exceptionResponse.message)}`,
    );

    response.status(status).json(errorResponse);
  }
}
