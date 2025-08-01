import { Request, Response } from 'express';
import { UserDataSource } from '@/datasources/UserDataSource';
import { GraphQLContext, PublicUser } from '@/types';
import { getTokenFromHeader, verifyToken } from '@/utils/auth';
import logger from '@/utils/logger';

const userDataSource = new UserDataSource();

export const createContext = async ({ req, res }: { req: Request; res: Response }): Promise<GraphQLContext> => {
  const authHeader = req.headers.authorization;
  const token = getTokenFromHeader(authHeader);
  
  let user: PublicUser | undefined;
  let isAuthenticated = false;
  
  if (token) {
    try {
      const payload = verifyToken(token);
      const foundUser = await userDataSource.findById(payload.userId);
      
      if (foundUser) {
        user = userDataSource.toPublicUser(foundUser);
        isAuthenticated = true;
        
        logger.debug('User authenticated via token', { 
          userId: user.id, 
          email: user.email,
          role: user.role 
        });
      } else {
        logger.warn('Token valid but user not found', { userId: payload.userId });
      }
    } catch (error) {
      logger.debug('Token verification failed', { 
        error: error.message,
        token: token.substring(0, 10) + '...' 
      });
    }
  }
  
  return {
    req,
    res,
    user,
    isAuthenticated
  };
};