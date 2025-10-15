import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Production-Grade Encryption Service
 * Handles secure encryption/decryption of sensitive data like tokens
 */
class EncryptionService {
  constructor() {
    // Use environment variable for encryption key or generate one
    this.algorithm = 'aes-256-gcm';
    this.keyLength = 32; // 256 bits
    this.ivLength = 16; // 128 bits
    this.tagLength = 16; // 128 bits
    
    // Get encryption key from environment or generate one
    this.masterKey = process.env.ENCRYPTION_MASTER_KEY || this.generateMasterKey();
    
    if (!process.env.ENCRYPTION_MASTER_KEY) {
      console.warn('⚠️  WARNING: No ENCRYPTION_MASTER_KEY found in environment. Using generated key.');
      console.warn('⚠️  For production, set ENCRYPTION_MASTER_KEY in your .env file');
    }
  }

  /**
   * Generate a secure master key
   */
  generateMasterKey() {
    return crypto.randomBytes(this.keyLength).toString('hex');
  }

  /**
   * Generate a unique encryption key for each token
   */
  generateKey() {
    return crypto.randomBytes(this.keyLength);
  }

  /**
   * Generate a random IV
   */
  generateIV() {
    return crypto.randomBytes(this.ivLength);
  }

  /**
   * Encrypt sensitive data (tokens, secrets, etc.)
   * @param {string} plaintext - Data to encrypt
   * @returns {Object} - Encrypted data with metadata
   */
  encrypt(plaintext) {
    try {
      if (!plaintext) {
        throw new Error('Plaintext cannot be empty');
      }

      const key = this.masterKey;
      const iv = crypto.randomBytes(16);
      
      const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
      
      let encrypted = cipher.update(plaintext, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      return {
        encryptedData: encrypted,
        iv: iv.toString('hex'),
        algorithm: 'aes-256-cbc',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt sensitive data
   * @param {Object} encryptedData - Encrypted data object
   * @returns {string} - Decrypted plaintext
   */
  decrypt(encryptedData) {
    try {
      if (!encryptedData || !encryptedData.encryptedData) {
        throw new Error('Invalid encrypted data');
      }

      const { encryptedData: encrypted, iv } = encryptedData;
      const key = this.masterKey;
      
      const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key, 'hex'), Buffer.from(iv, 'hex'));
      
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * Hash sensitive data (one-way encryption for passwords, etc.)
   * @param {string} data - Data to hash
   * @param {string} salt - Optional salt
   * @returns {Object} - Hashed data with salt
   */
  hash(data, salt = null) {
    try {
      const actualSalt = salt || crypto.randomBytes(32).toString('hex');
      const hash = crypto.pbkdf2Sync(data, actualSalt, 100000, 64, 'sha512');
      
      return {
        hash: hash.toString('hex'),
        salt: actualSalt,
        iterations: 100000,
        algorithm: 'pbkdf2-sha512'
      };
    } catch (error) {
      console.error('Hashing error:', error);
      throw new Error('Failed to hash data');
    }
  }

  /**
   * Verify hashed data
   * @param {string} data - Data to verify
   * @param {Object} hashedData - Hashed data object
   * @returns {boolean} - Whether data matches hash
   */
  verifyHash(data, hashedData) {
    try {
      const { hash, salt, iterations } = hashedData;
      const testHash = crypto.pbkdf2Sync(data, salt, iterations, 64, 'sha512');
      return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), testHash);
    } catch (error) {
      console.error('Hash verification error:', error);
      return false;
    }
  }

  /**
   * Generate secure random token
   * @param {number} length - Token length in bytes
   * @returns {string} - Random token
   */
  generateSecureToken(length = 32) {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate API key
   * @returns {string} - API key
   */
  generateApiKey() {
    const prefix = 'rv_';
    const key = crypto.randomBytes(24).toString('hex');
    return `${prefix}${key}`;
  }

  /**
   * Validate encryption metadata
   * @param {Object} encryptedData - Encrypted data to validate
   * @returns {boolean} - Whether data is valid
   */
  validateEncryptedData(encryptedData) {
    if (!encryptedData || typeof encryptedData !== 'object') {
      return false;
    }

    const requiredFields = ['encrypted', 'key', 'iv', 'tag', 'algorithm'];
    return requiredFields.every(field => encryptedData[field]);
  }
}

// Export singleton instance
export const encryptionService = new EncryptionService();
export default encryptionService;
