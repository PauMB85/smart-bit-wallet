import type { APIGatewayProxyResult } from 'aws-lambda';

/**
 * HTTP Response builder for API Gateway Lambda Proxy Integration
 */
export class Response {
  /**
   * Default CORS headers for all responses
   */
  private static readonly DEFAULT_HEADERS = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Credentials': true,
  };

  /**
   * Build response with optional additional headers
   */
  private static buildResponse(
    statusCode: number,
    body: unknown,
    additionalHeaders?: Record<string, string | boolean>
  ): APIGatewayProxyResult {
    return {
      statusCode,
      headers: {
        ...Response.DEFAULT_HEADERS,
        ...additionalHeaders,
      },
      body: JSON.stringify(body),
    };
  }

  /**
   * Success response (200 OK)
   */
  static success(data: unknown): APIGatewayProxyResult {
    return Response.buildResponse(200, data);
  }

  /**
   * Created response (201 Created)
   */
  static created(data: unknown): APIGatewayProxyResult {
    return Response.buildResponse(201, data);
  }

  /**
   * Not found response (404 Not Found)
   */
  static notFound(message = 'Resource not found', code?: string): APIGatewayProxyResult {
    return Response.buildResponse(404, {
      error: message,
      code: code || 'NOT_FOUND',
    });
  }

  /**
   * Bad request response (400 Bad Request)
   */
  static badRequest(message: string, errors?: unknown): APIGatewayProxyResult {
    return Response.buildResponse(400, {
      error: message,
      ...(errors ? { errors } : {}),
    });
  }

  /**
   * Internal server error (500 Internal Server Error)
   */
  static error(message = 'Internal server error', details?: string): APIGatewayProxyResult {
    return Response.buildResponse(500, {
      error: message,
      ...(details && process.env.NODE_ENV !== 'production' && { details }),
    });
  }

  /**
   * Rate limit exceeded (429 Too Many Requests)
   */
  static rateLimitExceeded(retryAfter?: number): APIGatewayProxyResult {
    return Response.buildResponse(
      429,
      {
        error: 'Rate limit exceeded',
        code: 'RATE_LIMIT_EXCEEDED',
        ...(retryAfter && { retry_after: retryAfter }),
      },
      retryAfter ? { 'Retry-After': retryAfter.toString() } : undefined
    );
  }

  /**
   * Unauthorized response (401 Unauthorized)
   */
  static unauthorized(message = 'Unauthorized'): APIGatewayProxyResult {
    return Response.buildResponse(401, {
      error: message,
      code: 'UNAUTHORIZED',
    });
  }
}
