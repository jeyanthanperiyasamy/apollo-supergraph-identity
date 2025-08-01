import { GraphQLError } from 'graphql';
import { UserDataSource } from '@/datasources/UserDataSource';
import { 
  LoginInput, 
  RegisterInput, 
  LoginResponse, 
  PublicUser, 
  UserRole,
  GraphQLContext
} from '@/types';
import { 
  generateToken, 
  requireAuth, 
  requireAdmin, 
  getTokenExpirationTime 
} from '@/utils/auth';
import { 
  validateInput, 
  loginInputSchema, 
  registerInputSchema, 
  sanitizeEmail, 
  sanitizeName 
} from '@/utils/validation';
import logger from '@/utils/logger';

const userDataSource = new UserDataSource();

export const userResolvers = {
  Query: {
    me: async (_: any, __: any, context: GraphQLContext): Promise<PublicUser | null> => {
      const authContext = requireAuth(context);
      
      logger.info('User requested their profile', { userId: authContext.user.id });
      
      return authContext.user;
    },

    users: async (_: any, __: any, context: GraphQLContext): Promise<PublicUser[]> => {
      const authContext = requireAdmin(context);
      
      logger.info('Admin requested all users', { adminId: authContext.user.id });
      
      const users = await userDataSource.getAllUsers();
      return userDataSource.toPublicUsers(users);
    }
  },

  Mutation: {
    login: async (_: any, { input }: { input: LoginInput }, context: GraphQLContext): Promise<LoginResponse> => {
      try {
        validateInput(loginInputSchema, input);
        
        const email = sanitizeEmail(input.email);
        const user = await userDataSource.findByEmail(email);
        
        if (!user) {
          logger.warn('Login attempt with non-existent email', { email });
          throw new GraphQLError('Invalid email or password', {
            extensions: { code: 'UNAUTHENTICATED' }
          });
        }
        
        const isValidPassword = await userDataSource.verifyPassword(user, input.password);
        if (!isValidPassword) {
          logger.warn('Login attempt with invalid password', { userId: user.id, email });
          throw new GraphQLError('Invalid email or password', {
            extensions: { code: 'UNAUTHENTICATED' }
          });
        }
        
        const publicUser = userDataSource.toPublicUser(user);
        const token = generateToken(publicUser);
        const expiresIn = getTokenExpirationTime();
        
        logger.info('User logged in successfully', { userId: user.id, email });
        
        return {
          token,
          user: publicUser,
          expiresIn
        };
      } catch (error) {
        logger.error('Login error', { error: error.message, input: { email: input.email } });
        throw error;
      }
    },

    register: async (_: any, { input }: { input: RegisterInput }, context: GraphQLContext): Promise<PublicUser> => {
      try {
        validateInput(registerInputSchema, input);
        
        const email = sanitizeEmail(input.email);
        const name = sanitizeName(input.name);
        
        const existingUser = await userDataSource.findByEmail(email);
        if (existingUser) {
          logger.warn('Registration attempt with existing email', { email });
          throw new GraphQLError('A user with this email already exists', {
            extensions: { code: 'BAD_USER_INPUT' }
          });
        }
        
        const hashedPassword = await userDataSource.hashPassword(input.password);
        
        const newUser = await userDataSource.createUser({
          email,
          name,
          password: hashedPassword,
          role: UserRole.USER
        });
        
        const publicUser = userDataSource.toPublicUser(newUser);
        
        logger.info('New user registered successfully', { userId: newUser.id, email });
        
        return publicUser;
      } catch (error) {
        logger.error('Registration error', { error: error.message, input: { email: input.email, name: input.name } });
        throw error;
      }
    }
  },

  User: {
    __resolveReference: async (user: { __typename: string; id: string }): Promise<PublicUser | null> => {
      const foundUser = await userDataSource.findById(user.id);
      return foundUser ? userDataSource.toPublicUser(foundUser) : null;
    }
  }
};