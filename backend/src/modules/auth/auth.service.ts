import { PrismaClient, RefreshToken, User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { FastifyInstance } from 'fastify';
import { config } from '../../config/index.js';
import crypto from 'node:crypto';

export class AuthService {
  private prisma: PrismaClient;
  private app: FastifyInstance;

  constructor(app: FastifyInstance) {
    this.app = app;
    this.prisma = app.prisma;
  }

  async register(name: string, email: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw this.app.httpErrors.conflict('Email already registered');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await this.prisma.user.create({
      data: { name, email, passwordHash }
    });

    const { accessToken, refreshToken } = await this.issueTokens(user);
    return { user, accessToken, refreshToken };
  }

  async login(email: string, password: string): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw this.app.httpErrors.unauthorized('Invalid credentials');
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw this.app.httpErrors.unauthorized('Invalid credentials');
    }
    const { accessToken, refreshToken } = await this.issueTokens(user);
    return { user, accessToken, refreshToken };
  }

  async refresh(refreshTokenValue: string): Promise<{ accessToken: string; user: User }> {
    const token = await this.prisma.refreshToken.findUnique({ where: { token: refreshTokenValue } });
    if (!token || token.revoked || token.expiresAt < new Date()) {
      throw this.app.httpErrors.unauthorized('Invalid refresh token');
    }
    const user = await this.prisma.user.findUnique({ where: { id: token.userId } });
    if (!user) {
      throw this.app.httpErrors.unauthorized('Invalid refresh token');
    }
    const accessToken = this.app.jwt.sign({ id: user.id, email: user.email, name: user.name }, { expiresIn: config.accessTokenTtl });
    return { accessToken, user };
  }

  async logout(refreshTokenValue: string): Promise<RefreshToken> {
    const token = await this.prisma.refreshToken.findUnique({ where: { token: refreshTokenValue } });
    if (!token) {
      // Idempotent logout
      return Promise.resolve({
        ...({
          id: '',
          token: refreshTokenValue,
          userId: '',
          revoked: true,
          expiresAt: new Date(),
          createdAt: new Date()
        } as unknown as RefreshToken)
      });
    }
    return this.prisma.refreshToken.update({ where: { token: refreshTokenValue }, data: { revoked: true } });
  }

  private async issueTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = this.app.jwt.sign({ id: user.id, email: user.email, name: user.name }, { expiresIn: config.accessTokenTtl });
    const refreshTokenPlain = crypto.randomBytes(48).toString('hex');
    const expires = new Date();
    expires.setDate(expires.getDate() + config.refreshTokenTtlDays);
    await this.prisma.refreshToken.create({
      data: {
        token: refreshTokenPlain,
        userId: user.id,
        expiresAt: expires
      }
    });
    return { accessToken, refreshToken: refreshTokenPlain };
  }
}


