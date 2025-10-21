import 'dotenv/config';
export const config = {
    port: Number(process.env.PORT ?? 3000),
    jwtSecret: process.env.JWT_SECRET ?? 'dev-secret',
    accessTokenTtl: '15m',
    refreshTokenTtlDays: 30
};
