import type { APIGatewayProxyHandler } from 'aws-lambda';
import { Response } from '../utils/response';
import { logger } from '../utils/logger';
import { phoneMappingRepository } from '../repositories/phoneMapping';

/**
 * Request body for PUT /me/address
 */
interface RegisterAddressRequest {
  phone_hash: string;
  wallet_address: string;
}

/**
 * Validate Ethereum address format (basic EIP-55 check)
 */
function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validate phone_hash format (HMAC-SHA256 should be 64 hex chars)
 */
function isValidPhoneHash(phoneHash: string): boolean {
  return /^[a-f0-9]{64}$/.test(phoneHash);
}

/**
 * PUT /me/address
 * Register or update wallet address for the authenticated user
 *
 * Request:
 * {
 *   "phone_hash": "abc123...",  // HMAC-SHA256 of phone number
 *   "wallet_address": "0x..."    // Ethereum address
 * }
 *
 * Response 200:
 * {
 *   "ok": true,
 *   "wallet_address": "0x...",
 *   "created_at": "23423424...",
 *   "updated_at": "23423424..."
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

    const body: RegisterAddressRequest = JSON.parse(event.body);

    // Validate required fields
    if (!body.phone_hash || !body.wallet_address) {
      logger.warn('Missing required fields', {
        has_phone_hash: !!body.phone_hash,
        has_wallet_address: !!body.wallet_address,
      });
      return Response.badRequest('phone_hash and wallet_address are required');
    }

    // Validate phone_hash format
    if (!isValidPhoneHash(body.phone_hash)) {
      logger.warn('Invalid phone_hash format');
      return Response.badRequest('Invalid phone_hash format (expected 64 hex characters)');
    }

    // Validate wallet address format
    if (!isValidEthereumAddress(body.wallet_address)) {
      logger.warn('Invalid wallet address format');
      return Response.badRequest('Invalid wallet_address format (expected 0x + 40 hex characters)');
    }

    // Store mapping in DynamoDB
    const record = await phoneMappingRepository.putMapping(body.phone_hash, body.wallet_address);

    // Log API request (without PII)
    const duration = Date.now() - startTime;
    logger.apiRequest('PUT', '/me/address', 200, duration);

    return Response.success({
      ok: true,
      wallet_address: record.wallet_address,
      created_at: record.created_at,
      updated_at: record.updated_at,
    });
  } catch (error) {
    logger.error('Error in registerAddress handler', error);

    const duration = Date.now() - startTime;
    logger.apiRequest('PUT', '/me/address', 500, duration);

    return Response.error(
      'Failed to register wallet address',
      error instanceof Error ? error.message : undefined
    );
  }
};
