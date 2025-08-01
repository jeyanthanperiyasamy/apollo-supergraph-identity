import bcrypt from 'bcryptjs';
import { User, UserRole, PublicUser } from '@/types';

export class UserDataSource {
  private users: User[] = [
    {
      id: '1',
      email: 'admin@example.com',
      name: 'Admin User',
      password: bcrypt.hashSync('admin123', 10),
      role: UserRole.ADMIN,
      createdAt: new Date('2023-01-01T00:00:00.000Z')
    },
    {
      id: '2',
      email: 'user@example.com',
      name: 'Regular User',
      password: bcrypt.hashSync('user123', 10),
      role: UserRole.USER,
      createdAt: new Date('2023-01-15T00:00:00.000Z')
    },
    {
      id: '3',
      email: 'john@example.com',
      name: 'John Doe',
      password: bcrypt.hashSync('john123', 10),
      role: UserRole.USER,
      createdAt: new Date('2023-02-01T00:00:00.000Z')
    }
  ];

  async findById(id: string): Promise<User | null> {
    const user = this.users.find(u => u.id === id);
    return user || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  async getAllUsers(): Promise<User[]> {
    return [...this.users];
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const newUser: User = {
      ...userData,
      id: (this.users.length + 1).toString(),
      createdAt: new Date()
    };
    
    this.users.push(newUser);
    return newUser;
  }

  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  async emailExists(email: string): Promise<boolean> {
    return this.users.some(u => u.email.toLowerCase() === email.toLowerCase());
  }

  toPublicUser(user: User): PublicUser {
    const { password, ...publicUser } = user;
    return publicUser;
  }

  toPublicUsers(users: User[]): PublicUser[] {
    return users.map(user => this.toPublicUser(user));
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }
}