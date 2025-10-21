import { buildApp } from './app.js';
import { config } from './config/index.js';
import { logInfo } from './utils/logger.js';
const start = async () => {
    const app = await buildApp();
    await app.listen({ port: config.port, host: '0.0.0.0' });
    logInfo(`Server running on port ${config.port}`);
};
start().catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
});
