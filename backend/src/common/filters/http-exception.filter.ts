import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { status, message, error } = this.getErrorResponse(exception);

    const errorResponse = {
      statusCode: status,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    // Log error details
    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${status} ${error}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${status} ${error}: ${message}`,
      );
    }

    response.status(status).json(errorResponse);
  }

  private getErrorResponse(exception: unknown): {
    status: number;
    message: string | string[];
    error: string;
  } {
    // Handle HttpException (NestJS built-in exceptions)
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();

      if (typeof response === 'object' && response !== null) {
        const responseObj = response as any;
        return {
          status,
          message: responseObj.message || exception.message,
          error: responseObj.error || exception.name,
        };
      }

      return {
        status,
        message: exception.message,
        error: exception.name,
      };
    }

    // Handle TypeORM QueryFailedError (database errors)
    if (exception instanceof QueryFailedError) {
      return this.handleDatabaseError(exception);
    }

    // Handle generic Error
    if (exception instanceof Error) {
      return {
        status: HttpStatus.INTERNAL_SERVER_ERROR,
        message:
          process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : exception.message,
        error: 'Internal Server Error',
      };
    }

    // Handle unknown exceptions
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'An unexpected error occurred',
      error: 'Internal Server Error',
    };
  }

  private handleDatabaseError(error: QueryFailedError): {
    status: number;
    message: string;
    error: string;
  } {
    const driverError = error.driverError as any;

    // PostgreSQL error codes
    switch (driverError?.code) {
      case '23505': // unique_violation
        return {
          status: HttpStatus.CONFLICT,
          message: 'A record with this information already exists',
          error: 'Conflict',
        };

      case '23503': // foreign_key_violation
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Referenced record does not exist',
          error: 'Bad Request',
        };

      case '23502': // not_null_violation
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Required field is missing',
          error: 'Bad Request',
        };

      case '22P02': // invalid_text_representation
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Invalid data format',
          error: 'Bad Request',
        };

      case '42P01': // undefined_table
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message:
            process.env.NODE_ENV === 'production'
              ? 'Database configuration error'
              : 'Database table not found',
          error: 'Internal Server Error',
        };

      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message:
            process.env.NODE_ENV === 'production'
              ? 'Database operation failed'
              : error.message,
          error: 'Internal Server Error',
        };
    }
  }
}
