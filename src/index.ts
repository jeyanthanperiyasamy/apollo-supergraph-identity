import 'dotenv/config';
import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { buildSubgraphSchema } from '@apollo/subgraph';
import cors from 'cors';
import helmet from 'helmet';
import { typeDefs } from '@/schema/typeDefs';
import { userResolvers } from '@/resolvers/userResolvers';
import { createContext } from '@/utils/context';
import logger from '@/utils/logger';

const NODE_ENV = process.env['NODE_ENV'] || 'development';
const PORT = process.env['PORT'] || 4000;
const ALLOWED_ORIGINS = process.env['ALLOWED_ORIGINS'];

async function startServer() {
  const app = express();
  
  // Create Apollo Server with Federation v2 subgraph schema
  const server = new ApolloServer({
    schema: buildSubgraphSchema([
      {
        typeDefs,
        resolvers: userResolvers
      }
    ]),
    introspection: NODE_ENV !== 'production',
    formatError: (formattedError, error) => {
      logger.error('GraphQL Error', {
        message: formattedError.message,
        path: formattedError.path,
        extensions: formattedError.extensions,
        stack: error?.stack
      });
      
      // Don't expose internal errors in production
      if (NODE_ENV === 'production' && !formattedError.extensions?.['code']) {
        return new Error('Internal server error');
      }
      
      return formattedError;
    }
  });
  
  await server.start();
  
  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: NODE_ENV === 'production' ? undefined : false
  }));
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: NODE_ENV
    });
  });
  
  // Request logging middleware
  app.use('/graphql', (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info('GraphQL Request', {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        userAgent: req.get('User-Agent'),
        ip: req.ip || req.connection.remoteAddress
      });
    });
    next();
  });
  
  // Apollo Server 4 middleware
  app.use(
    '/graphql',
    cors({
      origin: ALLOWED_ORIGINS?.split(',') || [
        'http://localhost:3000',
        'http://localhost:4000',
        'https://studio.apollographql.com'
      ],
      credentials: true
    }),
    express.json(),
    expressMiddleware(server, {
      context: createContext
    })
  );
  
  // Error handling middleware
  app.use((error: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    logger.error('Unhandled Error', {
      error: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method
    });
    
    res.status(500).json({ 
      error: NODE_ENV === 'production' 
        ? 'Internal server error' 
        : error.message 
    });
  });
  
  app.listen(PORT, () => {
    logger.info(`🚀 Apollo GraphQL Server ready`, {
      port: PORT,
      graphqlPath: '/graphql',
      environment: NODE_ENV
    });
    
    console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
    console.log(`📊 Health check at http://localhost:${PORT}/health`);
    
    if (NODE_ENV !== 'production') {
      console.log(`🎮 GraphQL Playground available at http://localhost:${PORT}/graphql`);
    }
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason, promise });
  process.exit(1);
});

// Uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  process.exit(1);
});

startServer().catch(error => {
  logger.error('Failed to start server', { error: error.message, stack: error.stack });
  process.exit(1);
});