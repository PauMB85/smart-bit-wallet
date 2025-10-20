import type { APIGatewayProxyHandler } from 'aws-lambda';
import { Response } from '../utils/response';
import { logger } from '../utils/logger';
import { phoneMappingRepository } from '../repositories/phoneMapping';

/**
 * Request body for POST /contacts/resolve-single
 */
interface ResolveSingleRequest {
  phone_hash: string;
}

/**
 * Validate phone_hash format (HMAC-SHA256 should be 64 hex chars)
 */
function isValidPhoneHash(phoneHash: string): boolean {
  return /^[a-f0-9]{64}$/.test(phoneHash);
}

/**
 * POST /contacts/resolve-single
 * Resolve a single phone_hash to wallet_address
 *
 * Request:
 * {
 *   "phone_hash": "abc123..."
 * }
 *
 * Response 200:
 * {
 *   "wallet_address": "0x..."
 * }
 *
 * Response 404:
 * {
 *   "code": "CONTACT_NOT_FOUND",
 *   "message": "No wallet address linked to this contact"
 * }
 */
export const handler: APIGatewayProxyHandler = async (event) => {
  const startTime = Date.now();

  try {
    // Parse request body
    if (!event.body) {
      logger.warn('Missing request body');
      return Response.badRequest('Request body is required');
    }

    const body: ResolveSingleRequest = JSON.parse(event.body);

    // Validate required fields
    if (!body.phone_hash) {
      logger.warn('Missing phone_hash field');
      return Response.badRequest('phone_hash is required');
    }

    // Validate phone_hash format
    if (!isValidPhoneHash(body.phone_hash)) {
      logger.warn('Invalid phone_hash format');
      return Response.badRequest('Invalid phone_hash format (expected 64 hex characters)');
    }

    // Query DynamoDB
    const mapping = await phoneMappingRepository.getMapping(body.phone_hash);

    if (!mapping) {
      logger.info('Contact not found');

      const duration = Date.now() - startTime;
      logger.apiRequest('POST', '/contacts/resolve-single', 404, duration);

      return Response.notFound('No wallet address linked to this contact', 'CONTACT_NOT_FOUND');
    }

    // Log API request (without PII)
    const duration = Date.now() - startTime;
    logger.apiRequest('POST', '/contacts/resolve-single', 200, duration);

    return Response.success({
      wallet_address: mapping.wallet_address,
    });
  } catch (error) {
    logger.error('Error in resolveSingle handler', error);

    const duration = Date.now() - startTime;
    logger.apiRequest('POST', '/contacts/resolve-single', 500, duration);

    return Response.error(
      'Failed to resolve contact',
      error instanceof Error ? error.message : undefined
    );
  }
};
