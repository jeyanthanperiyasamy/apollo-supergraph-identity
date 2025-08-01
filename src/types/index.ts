import { Request, Response } from 'express';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  role: UserRole;
  createdAt: Date;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

export interface LoginResponse {
  token: string;
  user: PublicUser;
  expiresIn: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface GraphQLContext {
  req: Request;
  res: Response;
  user?: PublicUser;
  isAuthenticated: boolean;
}

export interface AuthenticatedContext extends GraphQLContext {
  user: PublicUser;
  isAuthenticated: true;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface CustomError extends Error {
  code?: string;
  statusCode?: number;
  validationErrors?: ValidationError[];
}

export type Maybe<T> = T | null | undefined;

export type Resolver<TReturn, TParent = {}, TContext = GraphQLContext, TArgs = {}> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: any
) => Promise<TReturn> | TReturn;

export interface Resolvers {
  Query: {
    me: Resolver<Maybe<PublicUser>, {}, AuthenticatedContext>;
    users: Resolver<PublicUser[], {}, AuthenticatedContext>;
  };
  Mutation: {
    login: Resolver<LoginResponse, {}, GraphQLContext, LoginInput>;
    register: Resolver<PublicUser, {}, GraphQLContext, RegisterInput>;
  };
  User: {
    __resolveReference: Resolver<Maybe<PublicUser>, { __typename: string; id: string }>;
  };
}