# Apollo GraphQL Server with TypeScript & Federation v2

A production-ready Apollo GraphQL Server application built with TypeScript, featuring authentication, authorization, and Apollo Federation v2 support.

## 🚀 Features

- **Apollo Server 4** with Express integration
- **Apollo Federation v2** subgraph architecture
- **TypeScript** with strict mode configuration
- **JWT Authentication** with role-based authorization
- **Input Validation** using Joi
- **Structured Logging** with Winston
- **Security Middleware** (Helmet, CORS)
- **Environment Configuration** with dotenv
- **Mock Data Source** with bcrypt password hashing
- **Error Handling** with proper GraphQL error formatting
- **Health Check** endpoint

## 📁 Project Structure

```
apollo-server/
├── src/
│   ├── datasources/         # Data access layer
│   │   └── UserDataSource.ts
│   ├── resolvers/           # GraphQL resolvers
│   │   └── userResolvers.ts
│   ├── schema/              # GraphQL schema definitions
│   │   └── typeDefs.ts
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   ├── auth.ts          # JWT & authentication utils
│   │   ├── context.ts       # GraphQL context creation
│   │   ├── logger.ts        # Winston logger setup
│   │   └── validation.ts    # Joi validation schemas
│   └── index.ts             # Server entry point
├── logs/                    # Log files (created automatically)
├── examples.graphql         # Example queries and mutations
├── .env                     # Environment variables
├── .env.example             # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone or download the project files**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   **⚠️ IMPORTANT:** Update the JWT_SECRET in `.env` for production use:
   ```env
   JWT_SECRET=your-super-secure-jwt-secret-key-at-least-32-characters
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Access the server:**
   - GraphQL Playground: http://localhost:4000/graphql
   - Health Check: http://localhost:4000/health

## 🎮 Default Users

The application comes with 3 pre-configured users for testing:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | admin123 | ADMIN |
| user@example.com | user123 | USER |
| john@example.com | john123 | USER |

## 📝 Example Usage

### 1. Register a New User

```graphql
mutation RegisterUser {
  register(input: {
    email: "newuser@example.com"
    password: "password123"
    name: "New User"
  }) {
    id
    email
    name
    role
    createdAt
  }
}
```

### 2. Login to Get Authentication Token

```graphql
mutation LoginUser {
  login(input: {
    email: "user@example.com"
    password: "user123"
  }) {
    token
    expiresIn
    user {
      id
      email
      name
      role
    }
  }
}
```

### 3. Access Protected Resources

Add the token to your request headers:
```
Authorization: Bearer <your-jwt-token>
```

Then query protected endpoints:

```graphql
# Get current user profile
query GetMyProfile {
  me {
    id
    email
    name
    role
    createdAt
  }
}

# Get all users (admin only)
query GetAllUsers {
  users {
    id
    email
    name
    role
    createdAt
  }
}
```

## 🔐 Authentication & Authorization

### JWT Token Structure

```typescript
{
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
  iat: number;
  exp: number;
}
```

### Authorization Levels

- **Public**: Register, Login
- **Authenticated**: Me query
- **Admin Only**: Users query

## 🏗️ Apollo Federation v2

This server is configured as a Federation v2 subgraph. The User entity is federated with the `@key(fields: "id")` directive, allowing other subgraphs to extend it.

### Federation Schema

```graphql
type User @key(fields: "id") {
  id: ID!
  email: String!
  name: String!
  role: UserRole!
  createdAt: String!
}
```

## 🛡️ Security Features

- **Helmet**: Security headers
- **CORS**: Configurable cross-origin requests
- **JWT**: Secure token-based authentication
- **bcrypt**: Password hashing
- **Input Validation**: Joi schema validation
- **Rate Limiting**: Ready for implementation
- **SQL Injection Protection**: Input sanitization

## 📊 Logging

Structured logging with Winston:

- **Development**: Console output with colors
- **Production**: File-based logging
- **Log Levels**: error, warn, info, debug
- **Log Rotation**: 5MB max file size, 5 files retained

## 🧪 Available Scripts

```bash
# Development with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start production server
npm start

# Type checking
npm run typecheck

# Linting (if ESLint is configured)
npm run lint
```

## 🌍 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | development | Environment mode |
| PORT | 4000 | Server port |
| JWT_SECRET | (required) | JWT signing secret |
| JWT_EXPIRES_IN | 7d | Token expiration time |
| ALLOWED_ORIGINS | localhost URLs | CORS allowed origins |
| LOG_LEVEL | debug | Logging level |

## 🔄 Federation Integration

To integrate with an Apollo Gateway:

1. **Start this subgraph server**
2. **Configure your gateway to include this subgraph:**

```javascript
const gateway = new ApolloGateway({
  subgraphs: [
    { name: 'users', url: 'http://localhost:4000/graphql' },
    // ... other subgraphs
  ],
});
```

## 🚨 Error Handling

The server includes comprehensive error handling:

- **GraphQL Errors**: Properly formatted with extensions
- **Validation Errors**: Detailed field-level validation messages
- **Authentication Errors**: Clear auth failure messages
- **Authorization Errors**: Role-based access denials
- **Server Errors**: Graceful error responses

## 📈 Production Checklist

Before deploying to production:

- [ ] Update JWT_SECRET to a secure random value
- [ ] Configure proper ALLOWED_ORIGINS
- [ ] Set NODE_ENV=production
- [ ] Configure proper logging (file-based)
- [ ] Set up database connection (replace mock data)
- [ ] Configure rate limiting
- [ ] Set up SSL/TLS certificates
- [ ] Configure monitoring and alerting
- [ ] Review and update CORS settings
- [ ] Set up backup strategies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For questions or issues:

1. Check the examples.graphql file
2. Review the error logs in the logs/ directory
3. Ensure environment variables are properly configured
4. Verify JWT tokens are properly formatted