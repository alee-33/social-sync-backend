import axios from 'axios';

/**
 * Production-Grade API Client with Retry Logic and Error Handling
 * Specifically designed for social media APIs (Facebook, Instagram)
 */
class ApiClient {
  constructor(baseURL, options = {}) {
    this.baseURL = baseURL;
    this.maxRetries = options.maxRetries || 3;
    this.retryDelay = options.retryDelay || 1000;
    this.timeout = options.timeout || 30000;
    this.rateLimitDelay = options.rateLimitDelay || 60000;
    
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: this.timeout,
      headers: {
        'User-Agent': 'Revengers-SaaS/1.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    this.setupInterceptors();
  }

  setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        config.metadata = { startTime: Date.now() };
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor with retry logic
    this.client.interceptors.response.use(
      (response) => {
        response.config.metadata.endTime = Date.now();
        response.config.metadata.duration = response.config.metadata.endTime - response.config.metadata.startTime;
        return response;
      },
      async (error) => {
        const config = error.config;
        
        // Don't retry if already retried max times
        if (!config || config.__retryCount >= this.maxRetries) {
          return Promise.reject(this.formatError(error));
        }

        config.__retryCount = config.__retryCount || 0;
        config.__retryCount++;

        // Check if we should retry
        if (this.shouldRetry(error)) {
          const delay = this.calculateRetryDelay(error, config.__retryCount);
          console.log(`Retrying request (${config.__retryCount}/${this.maxRetries}) after ${delay}ms`);
          
          await this.sleep(delay);
          return this.client(config);
        }

        return Promise.reject(this.formatError(error));
      }
    );
  }

  shouldRetry(error) {
    if (!error.response) {
      // Network error - retry
      return true;
    }

    const status = error.response.status;
    const errorCode = error.response.data?.error?.code;

    // Retry on these conditions
    const retryableStatuses = [408, 429, 500, 502, 503, 504];
    const retryableErrorCodes = [
      1,    // API Unknown
      2,    // Service temporarily unavailable
      4,    // Application request limit reached
      17,   // User request limit reached
      32,   // Page request limit reached
      613,  // Calls to this api have exceeded the rate limit
      80007 // Rate limit exceeded
    ];

    return retryableStatuses.includes(status) || 
           retryableErrorCodes.includes(errorCode);
  }

  calculateRetryDelay(error, retryCount) {
    const status = error.response?.status;
    const errorCode = error.response?.data?.error?.code;

    // Rate limit - use longer delay
    if (status === 429 || errorCode === 4 || errorCode === 17 || errorCode === 32 || errorCode === 613 || errorCode === 80007) {
      return this.rateLimitDelay;
    }

    // Exponential backoff for other errors
    return Math.min(this.retryDelay * Math.pow(2, retryCount - 1), 30000);
  }

  formatError(error) {
    if (error.response) {
      // API responded with error
      const { status, data } = error.response;
      const errorData = data?.error || {};
      
      return {
        type: 'API_ERROR',
        status,
        code: errorData.code,
        message: errorData.message || error.message,
        details: errorData,
        timestamp: new Date().toISOString(),
        url: error.config?.url,
        method: error.config?.method
      };
    } else if (error.request) {
      // Network error
      return {
        type: 'NETWORK_ERROR',
        message: 'Network request failed',
        details: error.message,
        timestamp: new Date().toISOString(),
        url: error.config?.url,
        method: error.config?.method
      };
    } else {
      // Other error
      return {
        type: 'UNKNOWN_ERROR',
        message: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // HTTP Methods with enhanced error handling
  async get(url, params = {}, config = {}) {
    try {
      const response = await this.client.get(url, { params, ...config });
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  async post(url, data = {}, config = {}) {
    try {
      const response = await this.client.post(url, data, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  async put(url, data = {}, config = {}) {
    try {
      const response = await this.client.put(url, data, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  async delete(url, config = {}) {
    try {
      const response = await this.client.delete(url, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  // Upload method for media files
  async upload(url, formData, config = {}) {
    try {
      const response = await this.client.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config.headers
        },
        ...config
      });
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }
}

// Create specialized clients for different platforms
export const facebookApiClient = new ApiClient('https://graph.facebook.com/v23.0', {
  maxRetries: 3,
  retryDelay: 1000,
  rateLimitDelay: 60000,
  timeout: 30000
});

export const instagramApiClient = new ApiClient('https://graph.instagram.com/v23.0', {
  maxRetries: 3,
  retryDelay: 1000,
  rateLimitDelay: 60000,
  timeout: 30000
});

export const instagramUploadClient = new ApiClient('https://rupload.facebook.com', {
  maxRetries: 2,
  retryDelay: 2000,
  rateLimitDelay: 120000, // 2 minutes for uploads
  timeout: 300000 // 5 minutes for uploads
});

export default ApiClient;
