import Joi from 'joi';
import { GraphQLError } from 'graphql';
import { LoginInput, RegisterInput, ValidationError } from '@/types';

const emailSchema = Joi.string()
  .email({ tlds: { allow: false } })
  .required()
  .messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  });

const passwordSchema = Joi.string()
  .min(6)
  .max(128)
  .required()
  .messages({
    'string.min': 'Password must be at least 6 characters long',
    'string.max': 'Password cannot exceed 128 characters',
    'any.required': 'Password is required'
  });

const nameSchema = Joi.string()
  .min(2)
  .max(50)
  .required()
  .messages({
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name cannot exceed 50 characters',
    'any.required': 'Name is required'
  });

export const loginInputSchema = Joi.object<LoginInput>({
  email: emailSchema,
  password: passwordSchema
});

export const registerInputSchema = Joi.object<RegisterInput>({
  email: emailSchema,
  password: passwordSchema,
  name: nameSchema
});

export const validateInput = <T>(schema: Joi.ObjectSchema<T>, input: T): void => {
  const { error } = schema.validate(input, { 
    abortEarly: false,
    stripUnknown: true 
  });
  
  if (error) {
    const validationErrors: ValidationError[] = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    throw new GraphQLError('Validation failed', {
      extensions: { 
        code: 'BAD_USER_INPUT',
        validationErrors 
      }
    });
  }
};

export const sanitizeEmail = (email: string): string => {
  return email.trim().toLowerCase();
};

export const sanitizeName = (name: string): string => {
  return name.trim().replace(/\s+/g, ' ');
};