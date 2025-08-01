import jwt from 'jsonwebtoken';
import { GraphQLError } from 'graphql';
import { JWTPayload, PublicUser, UserRole, GraphQLContext, AuthenticatedContext } from '@/types';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export const generateToken = (user: PublicUser): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: 'apollo-graphql-server',
    audience: 'apollo-graphql-client'
  });
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    const payload = jwt.verify(token, JWT_SECRET, {
      issuer: 'apollo-graphql-server',
      audience: 'apollo-graphql-client'
    }) as JWTPayload;
    
    return payload;
  } catch (error) {
    throw new GraphQLError('Invalid or expired token', {
      extensions: { code: 'UNAUTHENTICATED' }
    });
  }
};

export const getTokenFromHeader = (authHeader?: string): string | null => {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }
  
  return parts[1];
};

export const requireAuth = (context: GraphQLContext): AuthenticatedContext => {
  if (!context.isAuthenticated || !context.user) {
    throw new GraphQLError('You must be logged in to perform this action', {
      extensions: { code: 'UNAUTHENTICATED' }
    });
  }
  
  return context as AuthenticatedContext;
};

export const requireRole = (context: GraphQLContext, allowedRoles: UserRole[]): AuthenticatedContext => {
  const authContext = requireAuth(context);
  
  if (!allowedRoles.includes(authContext.user.role)) {
    throw new GraphQLError('You do not have permission to perform this action', {
      extensions: { code: 'FORBIDDEN' }
    });
  }
  
  return authContext;
};

export const requireAdmin = (context: GraphQLContext): AuthenticatedContext => {
  return requireRole(context, [UserRole.ADMIN]);
};

export const getTokenExpirationTime = (): number => {
  const expiresIn = JWT_EXPIRES_IN;
  const match = expiresIn.match(/^(\d+)([smhd])$/);
  
  if (!match) {
    return 7 * 24 * 60 * 60; // Default to 7 days in seconds
  }
  
  const [, amount, unit] = match;
  const num = parseInt(amount, 10);
  
  switch (unit) {
    case 's': return num;
    case 'm': return num * 60;
    case 'h': return num * 60 * 60;
    case 'd': return num * 24 * 60 * 60;
    default: return 7 * 24 * 60 * 60;
  }
};