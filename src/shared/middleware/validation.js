import { validationErrorResponse } from '../utils/response.js';
import Joi from 'joi';


// Flexible required fields checker for body, params, or query
export const requireFields = (fields, location = 'body') => {
  return (req, res, next) => {
    const data = req[location] || {};
    const missing = fields.filter(f => !(f in data) || data[f] === undefined || data[f] === null || data[f] === '');
    if (missing.length > 0) {
      return validationErrorResponse(res, missing.map(field => ({ field, message: `${field} is required` })));
    }
    next();
  };
};

export const validateUserId = (req, res, next) => {
  const { userId } = req.params;
  
  if (!userId) {
    return validationErrorResponse(res, [
      { field: 'userId', message: 'User ID is required' }
    ]);
  }
  
  next();
};

export const validatePostData = (req, res, next) => {
  const { topic } = req.body;
  
  if (!topic) {
    return validationErrorResponse(res, [
      { field: 'topic', message: 'Topic is required for post generation' }
    ]);
  }
  
  next();
};

// Generic validation middleware using Joi schemas
export const validateRequest = (schema, location = 'body') => {
  return (req, res, next) => {
    const data = req[location] || {};
    const { error } = schema.validate(data, { abortEarly: false });
    
    if (error) {
      const validationErrors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return validationErrorResponse(res, validationErrors);
    }
    
    next();
  };
};

export default { requireFields, validateUserId, validatePostData, validateRequest };
