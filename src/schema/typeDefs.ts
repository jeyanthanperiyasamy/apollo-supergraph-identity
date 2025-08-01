import { gql } from 'graphql-tag';

export const typeDefs = gql`
  extend schema
    @link(url: "https://specs.apollo.dev/federation/v2.3"
          import: ["@key", "@shareable", "@provides", "@requires", "@external", "@tag", "@override", "@inaccessible"])

  enum UserRole {
    USER
    ADMIN
  }

  type User @key(fields: "id") {
    id: ID!
    email: String!
    name: String!
    role: UserRole!
    createdAt: String!
  }

  type LoginResponse {
    token: String!
    user: User!
    expiresIn: Int!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input RegisterInput {
    email: String!
    password: String!
    name: String!
  }

  type Query {
    me: User
    users: [User!]!
  }

  type Mutation {
    login(input: LoginInput!): LoginResponse!
    register(input: RegisterInput!): User!
  }
`;