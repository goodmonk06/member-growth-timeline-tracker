/**
 * API handler wrapper with error handling, logging, and metrics
 */

import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { AppError, ValidationError, formatErrorResponse } from './errors';
import { logger } from './logger';
import { metrics } from './metrics';

type ApiHandler = (
  request: NextRequest,
  context?: any
) => Promise<NextResponse>;

export function withApiHandler(handler: ApiHandler): ApiHandler {
  return async (request: NextRequest, context?: any) => {
    const startTime = Date.now();
    const method = request.method;
    const url = new URL(request.url);
    const path = url.pathname;

    // Log incoming request
    logger.request(method, path);

    try {
      // Execute handler
      const response = await handler(request, context);
      const duration = Date.now() - startTime;
      const status = response.status;

      // Log response
      logger.response(method, path, status, duration);

      // Record metrics
      metrics.recordApiRequest(method, path, status, duration);

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;

      // Handle Zod validation errors
      if (error instanceof ZodError) {
        const validationError = new ValidationError(
          'Validation failed',
          error.errors
        );
        const errorResponse = formatErrorResponse(validationError);

        logger.error('Validation error', error, { method, path });
        metrics.recordApiRequest(method, path, 400, duration);

        return NextResponse.json(errorResponse, { status: 400 });
      }

      // Handle application errors
      if (error instanceof AppError) {
        const errorResponse = formatErrorResponse(error);

        logger.error('Application error', error, { method, path });
        metrics.recordApiRequest(method, path, error.statusCode, duration);

        return NextResponse.json(errorResponse, { status: error.statusCode });
      }

      // Handle unknown errors
      logger.error('Unexpected error', error, { method, path });
      metrics.recordApiRequest(method, path, 500, duration);

      const errorResponse = formatErrorResponse(
        error instanceof Error ? error : new Error('Unknown error')
      );

      return NextResponse.json(errorResponse, { status: 500 });
    }
  };
}

/**
 * Helper to create a JSON response with consistent formatting
 */
export function jsonResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json(data, { status });
}

/**
 * Helper to create a successful response
 */
export function successResponse<T>(data: T, status: number = 200): NextResponse {
  return jsonResponse(data, status);
}

/**
 * Helper to create a created response (201)
 */
export function createdResponse<T>(data: T): NextResponse {
  return jsonResponse(data, 201);
}

/**
 * Helper to create a no content response (204)
 */
export function noContentResponse(): NextResponse {
  return new NextResponse(null, { status: 204 });
}
