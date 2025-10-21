import bcrypt from 'bcryptjs';
import { config } from '../../config/index.js';
import crypto from 'node:crypto';
export class AuthService {
    prisma;
    app;
    constructor(app) {
        this.app = app;
        this.prisma = app.prisma;
    }
    async register(name, email, password) {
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
    async login(email, password) {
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
    async refresh(refreshTokenValue) {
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
    async logout(refreshTokenValue) {
        const token = await this.prisma.refreshToken.findUnique({ where: { token: refreshTokenValue } });
        if (!token) {
            // Idempotent logout
            return Promise.resolve({
                ...{
                    id: '',
                    token: refreshTokenValue,
                    userId: '',
                    revoked: true,
                    expiresAt: new Date(),
                    createdAt: new Date()
                }
            });
        }
        return this.prisma.refreshToken.update({ where: { token: refreshTokenValue }, data: { revoked: true } });
    }
    async issueTokens(user) {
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
