import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { logger } from '../utils/logger';

const AWS_REGION = process.env.AWS_REGION_CUSTOM;
if (!AWS_REGION) {
  throw new Error('AWS_REGION_CUSTOM environment variable is not set');
}

const TABLE_NAME = process.env.DYNAMODB_TABLE;
if (!TABLE_NAME) {
  throw new Error('DYNAMODB_TABLE environment variable is not set');
}

// Initialize DynamoDB client
const client = new DynamoDBClient({
  region: AWS_REGION,
});

const dynamoDb = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

/**
 * Phone to Wallet mapping stored in DynamoDB
 */
export interface PhoneMappingRecord {
  phone_hash: string;
  wallet_address: string;
  created_at: number; // Unix timestamp
  updated_at: number; // Unix timestamp
}

/**
 * Repository for phone_hash → wallet_address mappings
 */
export class PhoneMappingRepository {
  /**
   * Register or update wallet address for a phone_hash
   */
  async putMapping(phoneHash: string, walletAddress: string): Promise<PhoneMappingRecord> {
    const now = Math.floor(Date.now()); // Unix timestamp

    // Check if record exists to determine if it's create or update
    const existing = await this.getMapping(phoneHash);
    const isUpdate = !!existing;

    const record: PhoneMappingRecord = {
      phone_hash: phoneHash,
      wallet_address: walletAddress,
      created_at: isUpdate ? existing.created_at : now,
      updated_at: now,
    };

    try {
      await dynamoDb.send(
        new PutCommand({
          TableName: TABLE_NAME,
          Item: record,
        })
      );

      logger.info(isUpdate ? 'Wallet address updated' : 'Wallet address registered', {
        operation: isUpdate ? 'update' : 'create',
      });

      return record;
    } catch (error) {
      logger.error('Failed to put mapping to DynamoDB', error, {
        table: TABLE_NAME,
      });
      throw error;
    }
  }

  /**
   * Get wallet address for a phone_hash
   * Returns null if not found
   */
  async getMapping(phoneHash: string): Promise<PhoneMappingRecord | null> {
    try {
      const result = await dynamoDb.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: {
            phone_hash: phoneHash,
          },
        })
      );

      if (!result.Item) {
        logger.debug('Mapping not found', {});
        return null;
      }

      logger.debug('Mapping retrieved', {});

      return result.Item as PhoneMappingRecord;
    } catch (error) {
      logger.error('Failed to get mapping from DynamoDB', error, {
        table: TABLE_NAME,
      });
      throw error;
    }
  }

  /**
   * Check if a phone_hash has a registered wallet
   */
  async hasMapping(phoneHash: string): Promise<boolean> {
    const mapping = await this.getMapping(phoneHash);
    return mapping !== null;
  }
}

// Export singleton instance
export const phoneMappingRepository = new PhoneMappingRepository();
