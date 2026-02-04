import Joi from 'joi';

// Sign up validation schema
export const signupSchema = Joi.object({
  fullName: Joi.string().required().min(3).max(100),
  agencyName: Joi.string().required().min(2).max(100),
  email: Joi.string().email().required(),
  password: Joi.string().required().min(8).pattern(new RegExp('^(?=.*[A-Za-z])(?=.*\\d)(?=.*[@$!%*#?&])[A-Za-z\\d@$!%*#?&]')).messages({
    'string.pattern.base': 'Password must contain at least one letter, one number, and one special character'
  }),
  confirmPassword: Joi.string().required().valid(Joi.ref('password')).messages({
    'any.only': 'Passwords must match'
  }),
  address: Joi.string().required().min(5).max(200),
  phoneNumber: Joi.string().required().pattern(/^[0-9]{10,}$/).messages({
    'string.pattern.base': 'Phone number must be at least 10 digits'
  })
});

// Login validation schema
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Reset password token request schema
export const resetPasswordTokenSchema = Joi.object({
  email: Joi.string().email().required()
});

// Reset password schema
export const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().required().min(8).pattern(new RegExp('^(?=.*[A-Za-z])(?=.*\\d)(?=.*[@$!%*#?&])[A-Za-z\\d@$!%*#?&]')).messages({
    'string.pattern.base': 'Password must contain at least one letter, one number, and one special character'
  }),
  confirmPassword: Joi.string().required().valid(Joi.ref('password')).messages({
    'any.only': 'Passwords must match'
  })
});
