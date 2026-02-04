/**
 * Middleware Validator
 * 
 * This file shows how to use the Joi validation schemas with Express middleware.
 * 
 * Installation:
 * npm install joi-express
 * 
 * Or use this custom middleware approach (recommended):
 */

import Joi from 'joi';

/**
 * Validation middleware factory
 * @param {Joi.ObjectSchema} schema - Joi schema to validate against
 * @param {string} source - 'body', 'query', or 'params'
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    try {
      const data = req[source];

      // Validate with Joi schema
      const { error, value } = schema.validate(data, {
        abortEarly: false,
        stripUnknown: true,
        convert: true // Auto-convert types (e.g., "123" to 123)
      });

      if (error) {
        const errors = error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message.replace(/"/g, "'") // Remove extra quotes
        }));
        
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors
        });
      }

      // Attach validated data back to request
      req[source] = value;
      next();
    } catch (error) {
      console.error(`Validation error in ${source}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Error during validation'
      });
    }
  };
};

export default validate;
