import { validationErrorResponse } from '../utils/response.js';

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      return validationErrorResponse(res, errors);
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

export default { validateRequest, validateUserId, validatePostData };
